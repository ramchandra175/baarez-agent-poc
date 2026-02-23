import React, { useEffect, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';

const ChatWindow: React.FC = () => {
  const { state } = useChat();
  const { messages, isLoading } = state;
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new message (bonus requirement)
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 chat-scrollbar space-y-1">
      {messages.length === 0 && !isLoading && (
        <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 select-none">
          <div className="text-5xl mb-3">🤖</div>
          <p className="text-lg font-medium text-gray-500">Baarez AI Agent</p>
          <p className="text-sm mt-1">Ask me to calculate, remember, or recall something!</p>
          <div className="mt-4 space-y-1 text-xs text-gray-400">
            <p>💡 <em>"What is 10 plus 5?"</em></p>
            <p>💡 <em>"Remember my cat's name is Fluffy"</em></p>
            <p>💡 <em>"What is my cat's name?"</em></p>
          </div>
        </div>
      )}
      {messages.map(msg => <MessageBubble key={msg.id} message={msg} />)}
      {isLoading && <TypingIndicator />}
      <div ref={bottomRef} />
    </div>
  );
};

export default ChatWindow;