"""
main.py
-------
Baarez Assessment – AI Agent Backend

A FastAPI service that acts as an "AI Agent Brain":
  - Receives a natural-language prompt via POST /agent/query
  - Routes it to one of two internal tools: Calculator or Memory Store
  - Returns a structured JSON response
"""

import re
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Any

from database import init_db
from tools import tool_calculate, tool_save_memory, tool_get_memory


# ─────────────────────────────────────────────
#  Lifespan: initialise DB on startup
# ─────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


# ─────────────────────────────────────────────
#  App instance
# ─────────────────────────────────────────────
app = FastAPI(
    title="Baarez AI Agent",
    description="A simple AI agent with Calculator and Memory tools.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─────────────────────────────────────────────
#  Pydantic models
# ─────────────────────────────────────────────
class QueryRequest(BaseModel):
    prompt: str


class AgentResponse(BaseModel):
    original_prompt: str
    chosen_tool: str
    tool_input: Any
    response: Any


class ErrorResponse(BaseModel):
    error: str


# ─────────────────────────────────────────────
#  Number-word → digit helpers
# ─────────────────────────────────────────────
_WORD_TO_NUM = {
    "zero": "0", "one": "1", "two": "2", "three": "3",
    "four": "4", "five": "5", "six": "6", "seven": "7",
    "eight": "8", "nine": "9", "ten": "10", "eleven": "11",
    "twelve": "12", "thirteen": "13", "fourteen": "14",
    "fifteen": "15", "sixteen": "16", "seventeen": "17",
    "eighteen": "18", "nineteen": "19", "twenty": "20",
    "thirty": "30", "forty": "40", "fifty": "50",
    "sixty": "60", "seventy": "70", "eighty": "80", "ninety": "90",
    "hundred": "100", "thousand": "1000",
}

_WORD_TO_OP = {
    "plus": "+", "add": "+", "added": "+",
    "minus": "-", "subtract": "-", "subtracted": "-",
    "times": "*", "multiplied": "*", "multiply": "*",
    "divided": "/", "divide": "/",
    "mod": "%", "modulo": "%",
    "power": "**", "exponent": "**",
}


def _words_to_math_expr(text: str) -> str:
    """Convert natural-language arithmetic phrase to math expression string."""
    tokens = text.lower().split()
    result = []
    for token in tokens:
        clean = token.rstrip("?.,!")
        if clean in _WORD_TO_NUM:
            result.append(_WORD_TO_NUM[clean])
        elif clean in _WORD_TO_OP:
            result.append(_WORD_TO_OP[clean])
        elif re.match(r'^[\d\.\+\-\*\/\%\(\)\^]+$', clean):
            result.append(clean)
    return " ".join(result)


# ─────────────────────────────────────────────
#  Router / Intent parser
# ─────────────────────────────────────────────
def route_prompt(prompt: str) -> dict:
    """
    Analyse the user prompt and determine which tool to call
    and what the extracted input for that tool is.
    """
    lower = prompt.lower().strip()

    # PRIORITY 1: "what is my" / "recall" → memory_read
    if "what is my" in lower or "recall" in lower or "tell me my" in lower:
        for phrase in ["what is my", "recall my", "tell me my", "recall"]:
            if phrase in lower:
                subject = lower.split(phrase, 1)[1].strip().rstrip("?.,! ")
                return {"tool": "memory_read", "key": subject}

    # PRIORITY 2: "remember" / "save" → memory_save
    if "remember" in lower or "save" in lower or "store" in lower:
        match = re.search(
            r'(?:remember|save|store)\s+(?:my\s+)?(.+?)\s+is\s+(.+)',
            lower,
            re.IGNORECASE,
        )
        if match:
            key = match.group(1).strip().rstrip("?.,! ")
            value_raw = match.group(2).strip().rstrip("?.,! ")
            orig_lower_idx = prompt.lower().find(match.group(2))
            value = (
                prompt[orig_lower_idx: orig_lower_idx + len(match.group(2))]
                .strip().rstrip("?.,! ")
                if orig_lower_idx != -1 else value_raw
            )
            return {"tool": "memory_save", "key": key, "value": value}
        raise ValueError("Could not parse key/value. Try: 'Remember my <key> is <value>'")

    # PRIORITY 3: "calculate" / "what is" → calculator
    if "calculate" in lower or "what is" in lower or "compute" in lower or "how much is" in lower:
        for phrase in ["calculate", "what is", "compute", "how much is"]:
            if phrase in lower:
                raw_expr = lower.split(phrase, 1)[1].strip().rstrip("?.,! ")
                break
        else:
            raw_expr = lower

        if re.match(r'^[\d\s\.\+\-\*\/\%\(\)\^]+$', raw_expr):
            expr = raw_expr
        else:
            expr = _words_to_math_expr(raw_expr)

        if not expr:
            raise ValueError("Could not extract a math expression from the prompt.")
        return {"tool": "calculator", "expression": expr}

    return {"tool": "unknown"}


# ─────────────────────────────────────────────
#  Primary endpoint
# ─────────────────────────────────────────────
@app.post("/agent/query")
def agent_query(request: QueryRequest):
    """
    Receives a natural-language prompt, determines intent,
    calls the appropriate tool, and returns a unified JSON response.
    """
    prompt = request.prompt.strip()
    if not prompt:
        raise HTTPException(status_code=400, detail="Prompt cannot be empty.")

    try:
        routing = route_prompt(prompt)
    except ValueError as exc:
        return ErrorResponse(error=str(exc))

    tool = routing.get("tool")

    if tool == "calculator":
        expression = routing["expression"]
        result = tool_calculate(expression)
        return AgentResponse(
            original_prompt=prompt,
            chosen_tool="calculator",
            tool_input=expression,
            response=result,
        )

    if tool == "memory_save":
        key, value = routing["key"], routing["value"]
        result = tool_save_memory(key, value)
        return AgentResponse(
            original_prompt=prompt,
            chosen_tool="memory_save",
            tool_input={"key": key, "value": value},
            response=result,
        )

    if tool == "memory_read":
        key = routing["key"]
        result = tool_get_memory(key)
        return AgentResponse(
            original_prompt=prompt,
            chosen_tool="memory_read",
            tool_input=key,
            response=result,
        )

    return ErrorResponse(error="I do not have a tool for that.")


# ─────────────────────────────────────────────
#  Health-check endpoint
# ─────────────────────────────────────────────
@app.get("/health")
def health():
    return {"status": "ok", "service": "Baarez AI Agent"}