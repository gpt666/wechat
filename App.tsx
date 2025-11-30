import React from 'react';
import ChatScreen from './components/ChatScreen';

const App: React.FC = () => {
  return (
    // Full screen container without max-width constraints
    <div className="w-full h-full bg-[#ededed] overflow-hidden">
      <ChatScreen />
    </div>
  );
};

export default App;