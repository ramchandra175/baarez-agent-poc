import React from 'react';
import { ChatProvider } from './context/ChatContext';
import Header from './components/Header';
import ChatWindow from './components/ChatWindow';
import InputBar from './components/InputBar';

function App() {
  return (
    <ChatProvider>
      <div className="flex flex-col h-screen bg-gray-50 overflow-hidden">
        <Header />
        <ChatWindow />
        <InputBar />
      </div>
    </ChatProvider>
  );
}

export default App;