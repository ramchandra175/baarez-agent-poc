import React from 'react';
import { Message } from '../types';

interface Props {
  message: Message;
}

function parseBold(text: string): React.ReactNode[] {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  );
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const MessageBubble: React.FC<Props> = ({ message }) => {
  const isUser  = message.role === 'user';
  const isError = message.isError;

  return (
    <div className={`flex w-full mb-3 ${isUser ? 'justify-end msg-user' : 'justify-start msg-agent'}`}>
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center mr-2 mt-1 shadow-sm">
          <span className="text-white text-xs font-bold">AI</span>
        </div>
      )}
      <div className={`flex flex-col max-w-[75%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`px-4 py-2.5 rounded-2xl shadow-sm text-sm leading-relaxed
          ${isUser  ? 'bg-indigo-600 text-white rounded-br-sm'
          : isError ? 'bg-red-50 text-red-700 border border-red-200 rounded-bl-sm'
                    : 'bg-white text-gray-800 border border-gray-200 rounded-bl-sm'}`}>
          {parseBold(message.text)}
        </div>
        {!isUser && !isError && message.toolInfo && (
          <span className="mt-1 px-2 py-0.5 text-xs bg-indigo-50 text-indigo-500 border border-indigo-100 rounded-full">
            🔧 {message.toolInfo.chosen_tool}
          </span>
        )}
        <span className="mt-1 text-xs text-gray-400">{formatTime(message.timestamp)}</span>
      </div>
      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center ml-2 mt-1 shadow-sm">
          <span className="text-gray-600 text-xs font-bold">You</span>
        </div>
      )}
    </div>
  );
};

export default MessageBubble;