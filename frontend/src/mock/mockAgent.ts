/**
 * mockAgent.ts
 * Simulates the FastAPI backend with 1s delay + stateful memory.
 */

import { AgentResponse } from '../types';

// Stateful "database" – persists across calls during the session
let memory: Record<string, string> = {};

const WORD_TO_NUM: Record<string, string> = {
  zero:'0', one:'1', two:'2', three:'3', four:'4', five:'5',
  six:'6', seven:'7', eight:'8', nine:'9', ten:'10', eleven:'11',
  twelve:'12', thirteen:'13', fourteen:'14', fifteen:'15',
  sixteen:'16', seventeen:'17', eighteen:'18', nineteen:'19',
  twenty:'20', thirty:'30', forty:'40', fifty:'50',
  sixty:'60', seventy:'70', eighty:'80', ninety:'90', hundred:'100',
};

const WORD_TO_OP: Record<string, string> = {
  plus:'+', add:'+', added:'+',
  minus:'-', subtract:'-', less:'-',
  times:'*', multiplied:'*', multiply:'*',
  divided:'/', divide:'/', over:'/',
  mod:'%', modulo:'%', power:'**', exponent:'**',
};

function wordsToMathExpr(text: string): string {
  const tokens = text.toLowerCase().split(/\s+/);
  const result: string[] = [];
  for (const token of tokens) {
    const clean = token.replace(/[?.,!]+$/, '');
    if (WORD_TO_NUM[clean])                        result.push(WORD_TO_NUM[clean]);
    else if (WORD_TO_OP[clean])                    result.push(WORD_TO_OP[clean]);
    else if (/^[\d.()+\-*/^%]+$/.test(clean))     result.push(clean);
  }
  return result.join(' ');
}

function safeCalculate(expression: string): number {
  const sanitized = expression.replace(/\s/g, '');
  if (!/^[\d+\-*/().%^]+$/.test(sanitized))
    throw new Error(`Invalid expression: "${expression}"`);
  const normalized = sanitized.replace(/\^/g, '**');
  // eslint-disable-next-line no-new-func
  const result = new Function(`"use strict"; return (${normalized})`)() as number;
  if (typeof result !== 'number' || !isFinite(result))
    throw new Error('Calculation returned an invalid result.');
  return result;
}

export function formatAgentResponse(data: AgentResponse): string {
  if ('error' in data) return `⚠️ ${data.error}`;
  const { chosen_tool, response } = data;
  switch (chosen_tool) {
    case 'calculator': {
      const r = response as { result: number };
      return `🧮 Result: **${r.result}**`;
    }
    case 'memory_save': {
      const r = response as { key: string; value: string };
      return `💾 Saved! I'll remember that **${r.key}** is **${r.value}**.`;
    }
    case 'memory_read': {
      const r = response as { key: string; value: string | null };
      if (!r.value) return `🤔 I don't have anything stored for **${r.key}** yet.`;
      return `🧠 From memory — **${r.key}**: **${r.value}**`;
    }
    default: return JSON.stringify(response, null, 2);
  }
}

export async function mockAgentResponse(prompt: string): Promise<AgentResponse> {
  // Simulate 1-second network delay
  await new Promise<void>(resolve => setTimeout(resolve, 1000));

  const lower = prompt.toLowerCase().trim();

  // PRIORITY 1: memory_read
  if (lower.includes('what is my') || lower.includes('recall') || lower.includes('tell me my')) {
    for (const t of ['what is my', 'recall my', 'tell me my', 'recall']) {
      if (lower.includes(t)) {
        const key = lower.split(t)[1].trim().replace(/[?.,!]+$/, '').trim();
        return { chosen_tool: 'memory_read', tool_input: key, response: { key, value: memory[key] ?? null } };
      }
    }
  }

  // PRIORITY 2: memory_save
  if (lower.includes('remember') || lower.includes('save') || lower.includes('store')) {
    const match = lower.match(/(?:remember|save|store)\s+(?:my\s+)?(.+?)\s+is\s+(.+)/i);
    if (match) {
      const key = match[1].trim().replace(/[?.,!]+$/, '');
      const valueRawIndex = prompt.toLowerCase().indexOf(match[2]);
      const value = valueRawIndex !== -1
        ? prompt.substring(valueRawIndex, valueRawIndex + match[2].length).trim().replace(/[?.,!]+$/, '')
        : match[2].trim();
      memory[key] = value;
      return { chosen_tool: 'memory_save', tool_input: { key, value }, response: { key, value, status: 'saved' } };
    }
    return { error: "Could not parse key/value. Try: 'Remember my <key> is <value>'" };
  }

  // PRIORITY 3: calculator
  if (lower.includes('calculate') || lower.includes('what is') || lower.includes('compute') || lower.includes('how much is')) {
    let rawExpr = lower;
    for (const t of ['calculate', 'what is', 'compute', 'how much is']) {
      if (lower.includes(t)) { rawExpr = lower.split(t)[1].trim().replace(/[?.,!]+$/, ''); break; }
    }
    const expression = /^[\d\s.+\-*/()%^]+$/.test(rawExpr) ? rawExpr : wordsToMathExpr(rawExpr);
    if (!expression.trim()) return { error: 'Could not extract a math expression.' };
    try {
      const result = safeCalculate(expression);
      return { chosen_tool: 'calculator', tool_input: expression.trim(), response: { result: Number.isInteger(result) ? result : parseFloat(result.toFixed(6)) } };
    } catch (err: unknown) {
      return { error: `Calculation failed: ${err instanceof Error ? err.message : String(err)}` };
    }
  }

  return { error: 'I do not have a tool for that.' };
}