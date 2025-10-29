import { useState } from 'react';
import ChatList from './components/ChatList';
import ChatView from './components/ChatView';

export default function App() {
  const [selectedChat, setSelectedChat] = useState(null);

  return (
    <div className="h-screen w-full max-w-md mx-auto bg-white">
      {selectedChat ? (
        <ChatView 
          chat={selectedChat} 
          onBack={() => setSelectedChat(null)} 
        />
      ) : (
        <ChatList onSelectChat={setSelectedChat} />
      )}
    </div>
  );
}
