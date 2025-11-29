import React from 'react';
import ChatScreen from './components/ChatScreen';

const App: React.FC = () => {
  return (
    // Max-width container to simulate mobile size on desktop if needed, 
    // otherwise takes full screen on mobile.
    <div className="w-full h-full max-w-md mx-auto shadow-2xl overflow-hidden bg-gray-50">
      <ChatScreen />
    </div>
  );
};

export default App;