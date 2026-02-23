import React, { useState, useRef, useCallback } from 'react';
import { useChat } from '../context/ChatContext';
import { mockAgentResponse, formatAgentResponse } from '../mock/mockAgent';
import { AgentSuccessResponse } from '../types';

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

const InputBar: React.FC = () => {
  const { state, dispatch, addMessage } = useChat();
  const { isLoading } = state;
  const [inputText, setInputText]     = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef                = useRef<SpeechRecognition | null>(null);
  const inputRef                      = useRef<HTMLInputElement>(null);

  const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
  const voiceSupported = Boolean(SpeechRecognitionAPI);

  const handleSend = useCallback(async () => {
    const text = inputText.trim();
    if (!text || isLoading) return;
    setInputText('');
    addMessage('user', text);
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const agentData = await mockAgentResponse(text);
      dispatch({ type: 'SET_LOADING', payload: false });
      if ('error' in agentData) {
        addMessage('agent', formatAgentResponse(agentData), { isError: true });
      } else {
        const s = agentData as AgentSuccessResponse;
        addMessage('agent', formatAgentResponse(s), {
          toolInfo: { chosen_tool: s.chosen_tool, tool_input: s.tool_input as string },
        });
      }
    } catch {
      dispatch({ type: 'SET_LOADING', payload: false });
      addMessage('agent', '⚠️ Something went wrong. Please try again.', { isError: true });
    }
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [inputText, isLoading, addMessage, dispatch]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleVoice = useCallback(() => {
    if (!voiceSupported) { alert('Voice not supported. Try Chrome or Edge.'); return; }
    if (isRecording && recognitionRef.current) { recognitionRef.current.stop(); setIsRecording(false); return; }
    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    recognition.onstart  = () => setIsRecording(true);
    recognition.onresult = (e: SpeechRecognitionEvent) => setInputText(prev => prev ? `${prev} ${e.results[0][0].transcript}` : e.results[0][0].transcript);
    recognition.onerror  = () => setIsRecording(false);
    recognition.onend    = () => setIsRecording(false);
    recognitionRef.current = recognition;
    recognition.start();
  }, [voiceSupported, isRecording, SpeechRecognitionAPI]);

  return (
    <div className="border-t border-gray-200 bg-white px-4 py-3 shadow-md">
      <div className="flex items-center gap-2 max-w-4xl mx-auto">
        <input
          ref={inputRef}
          type="text"
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          placeholder={isLoading ? 'Agent is thinking…' : 'Type a message… (Enter to send)'}
          className="flex-1 px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed transition-all duration-150"
          autoFocus
        />
        {voiceSupported && (
          <button
            onClick={handleVoice}
            disabled={isLoading}
            title={isRecording ? 'Stop recording' : 'Start voice input'}
            className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-400
              ${isRecording ? 'bg-red-500 border-red-500 text-white mic-recording' : 'bg-gray-100 border-gray-300 text-gray-500 hover:bg-gray-200'}
              disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3z"/>
              <path d="M19 11a1 1 0 0 0-2 0 5 5 0 0 1-10 0 1 1 0 0 0-2 0 7 7 0 0 0 6 6.92V20H9a1 1 0 0 0 0 2h6a1 1 0 0 0 0-2h-2v-2.08A7 7 0 0 0 19 11z"/>
            </svg>
          </button>
        )}
        <button
          onClick={handleSend}
          disabled={!inputText.trim() || isLoading}
          className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center hover:bg-indigo-700 active:scale-95 transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100 focus:outline-none focus:ring-2 focus:ring-indigo-400 flex-shrink-0"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>
      {isRecording && (
        <p className="text-center text-xs text-red-500 mt-1 animate-pulse">
          🔴 Listening… speak now, then click mic to stop.
        </p>
      )}
    </div>
  );
};

export default InputBar;