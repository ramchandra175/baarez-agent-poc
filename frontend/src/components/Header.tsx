import React from 'react';
import { useChat } from '../context/ChatContext';

const Header: React.FC = () => {
  const { state, dispatch } = useChat();
  const { isLoading } = state;

  const handleClear = () => {
    if (window.confirm('Clear all messages?')) dispatch({ type: 'CLEAR_CHAT' });
  };

  return (
    <header className="bg-indigo-600 text-white px-4 py-3 flex items-center justify-between shadow-md flex-shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-white rounded-full flex items-center justify-center shadow">
          <span className="text-indigo-600 font-bold text-sm">AI</span>
        </div>
        <div>
          <h1 className="font-semibold text-base leading-tight">Baarez AI Agent</h1>
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${isLoading ? 'bg-yellow-300 animate-pulse' : 'bg-green-400'}`} />
            <span className="text-xs text-indigo-200">{isLoading ? 'Thinking…' : 'Online'}</span>
          </div>
        </div>
      </div>
      <button
        onClick={handleClear}
        className="text-xs text-indigo-200 hover:text-white border border-indigo-400 hover:border-white rounded-lg px-3 py-1.5 transition-all duration-150"
      >
        Clear Chat
      </button>
    </header>
  );
};

export default Header;