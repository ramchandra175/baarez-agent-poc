import React from 'react';

const TypingIndicator: React.FC = () => (
  <div className="flex items-end mb-3 justify-start msg-agent">
    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center mr-2 shadow-sm">
      <span className="text-white text-xs font-bold">AI</span>
    </div>
    <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm flex items-center gap-1">
      <span className="w-2 h-2 bg-indigo-400 rounded-full typing-dot" />
      <span className="w-2 h-2 bg-indigo-400 rounded-full typing-dot" />
      <span className="w-2 h-2 bg-indigo-400 rounded-full typing-dot" />
      <span className="ml-2 text-sm text-gray-400 italic">Agent is typing…</span>
    </div>
  </div>
);

export default TypingIndicator;