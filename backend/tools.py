"""
tools.py
--------
Standalone "tool" functions used by the AI agent.

Tool 1 – Memory Store (CRUD on SQLite)
    tool_save_memory(key, value)  → saves / updates a key-value pair
    tool_get_memory(key)          → retrieves a value by key

Tool 2 – Calculator (safe AST evaluator)
    tool_calculate(expression)    → evaluates a math expression string

SECURITY NOTE:
    We avoid Python's built-in eval() because it can execute arbitrary code.
    Instead we use the ast module with a strict whitelist of allowed nodes.
"""

import ast
import operator
from database import get_connection


# ─────────────────────────────────────────────
#  Tool 1: Memory Store
# ─────────────────────────────────────────────

def tool_save_memory(key: str, value: str) -> dict:
    """
    Save or update a key-value pair in the memory table (upsert).

    Example:
        tool_save_memory("cat's name", "Fluffy")
        → {"key": "cat's name", "value": "Fluffy", "status": "saved"}
    """
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO memory (key, value)
            VALUES (?, ?)
            ON CONFLICT(key) DO UPDATE SET value = excluded.value;
            """,
            (key, value),
        )
        conn.commit()
    return {"key": key, "value": value, "status": "saved"}


def tool_get_memory(key: str) -> dict:
    """
    Retrieve a value from the memory table by its key.

    Example:
        tool_get_memory("cat's name")
        → {"key": "cat's name", "value": "Fluffy"}
    """
    with get_connection() as conn:
        row = conn.execute(
            "SELECT value FROM memory WHERE key = ?;",
            (key,),
        ).fetchone()

    if row is None:
        return {"key": key, "value": None, "error": f"No memory found for key: '{key}'"}

    return {"key": key, "value": row["value"]}


# ─────────────────────────────────────────────
#  Tool 2: Calculator (safe AST evaluator)
# ─────────────────────────────────────────────

_SAFE_OPERATORS = {
    ast.Add:      operator.add,
    ast.Sub:      operator.sub,
    ast.Mult:     operator.mul,
    ast.Div:      operator.truediv,
    ast.FloorDiv: operator.floordiv,
    ast.Mod:      operator.mod,
    ast.Pow:      operator.pow,
    ast.USub:     operator.neg,
    ast.UAdd:     operator.pos,
}


def _safe_eval(node: ast.AST) -> float:
    """
    Recursively evaluate a parsed AST node.
    Only numeric literals and whitelisted arithmetic operators are allowed.
    """
    if isinstance(node, ast.Expression):
        return _safe_eval(node.body)

    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
        return node.value

    if isinstance(node, ast.BinOp):
        op_func = _SAFE_OPERATORS.get(type(node.op))
        if op_func is None:
            raise ValueError(f"Unsupported operator: {type(node.op).__name__}")
        left  = _safe_eval(node.left)
        right = _safe_eval(node.right)
        if isinstance(node.op, (ast.Div, ast.FloorDiv, ast.Mod)) and right == 0:
            raise ValueError("Division by zero is not allowed.")
        return op_func(left, right)

    if isinstance(node, ast.UnaryOp):
        op_func = _SAFE_OPERATORS.get(type(node.op))
        if op_func is None:
            raise ValueError(f"Unsupported unary operator: {type(node.op).__name__}")
        return op_func(_safe_eval(node.operand))

    raise ValueError(f"Unsafe or unsupported expression node: {type(node).__name__}")


def tool_calculate(expression: str) -> dict:
    """
    Safely evaluate a mathematical expression string.

    Security: Uses AST parsing with strict whitelist instead of eval().

    Example:
        tool_calculate("10 + 5")       → {"result": 15}
        tool_calculate("5 * (10 + 2)") → {"result": 60}
    """
    try:
        tree = ast.parse(expression.strip(), mode="eval")
    except SyntaxError as exc:
        raise ValueError(f"Invalid math expression: '{expression}'. Details: {exc}") from exc

    result = _safe_eval(tree)
    result = int(result) if isinstance(result, float) and result.is_integer() else result
    return {"result": result}