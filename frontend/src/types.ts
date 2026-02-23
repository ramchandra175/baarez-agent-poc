// Shared TypeScript interfaces & types

export type MessageRole = 'user' | 'agent';

export interface Message {
  id: string;
  role: MessageRole;
  text: string;
  timestamp: Date;
  isError?: boolean;
  toolInfo?: {
    chosen_tool: string;
    tool_input: string | Record<string, string>;
  };
}

export interface CalculatorResponse  { result: number; }
export interface MemorySaveResponse  { key: string; value: string; status: string; }
export interface MemoryReadResponse  { key: string; value: string | null; }

export interface AgentSuccessResponse {
  original_prompt?: string;
  chosen_tool: string;
  tool_input: string | Record<string, string>;
  response: CalculatorResponse | MemorySaveResponse | MemoryReadResponse;
}

export interface AgentErrorResponse { error: string; }
export type AgentResponse = AgentSuccessResponse | AgentErrorResponse;

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
}

export type ChatAction =
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'CLEAR_CHAT' };