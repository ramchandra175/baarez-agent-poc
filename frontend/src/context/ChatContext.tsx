/**
 * ChatContext.tsx
 * Global state via useReducer + useContext (bonus requirement).
 */

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { ChatState, ChatAction, Message } from '../types';

const initialState: ChatState = { messages: [], isLoading: false };

function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'ADD_MESSAGE': return { ...state, messages: [...state.messages, action.payload] };
    case 'SET_LOADING': return { ...state, isLoading: action.payload };
    case 'CLEAR_CHAT':  return { ...initialState };
    default:            return state;
  }
}

interface ChatContextValue {
  state: ChatState;
  dispatch: React.Dispatch<ChatAction>;
  addMessage: (role: Message['role'], text: string, options?: Partial<Message>) => void;
}

const ChatContext = createContext<ChatContextValue | undefined>(undefined);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(chatReducer, initialState);

  function addMessage(role: Message['role'], text: string, options?: Partial<Message>) {
    const message: Message = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      role,
      text,
      timestamp: new Date(),
      ...options,
    };
    dispatch({ type: 'ADD_MESSAGE', payload: message });
  }

  return (
    <ChatContext.Provider value={{ state, dispatch, addMessage }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat(): ChatContextValue {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used inside <ChatProvider>');
  return ctx;
}