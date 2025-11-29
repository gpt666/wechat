import React, { useState, useEffect, useRef } from 'react';
import { Message, MessageType, Sender, User } from '../types';
import MessageBubble from './MessageBubble';
import { BackIcon, MenuIcon, VoiceIcon, EmojiIcon, PlusIcon } from './Icons';
import { generateReply } from '../services/geminiService';

const currentUser: User = {
  id: 'me',
  name: '我',
  // Watermelon avatar
  avatarUrl: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200&q=80', 
};

const otherUser: User = {
  id: 'other',
  name: '韩天宇',
  // Cartoon/Pop-art Mouth avatar
  avatarUrl: 'https://images.unsplash.com/photo-1535295972055-1c762f4483e5?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200&q=80',
};

const initialMessages: Message[] = [
  {
    id: '1',
    type: MessageType.TEXT,
    content: '果子，快聊聊！',
    sender: Sender.OTHER,
    timestamp: new Date(),
  }
];

const ChatScreen: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      type: MessageType.TEXT,
      content: inputText,
      sender: Sender.ME,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, newMessage]);
    const currentInput = inputText;
    setInputText('');
    setIsTyping(true);

    // AI Reply
    const history = messages
      .filter(m => m.type === MessageType.TEXT)
      .slice(-10) // Keep a bit more history for context
      .map(m => m.content || '');
      
    const reply = await generateReply(history, currentInput);

    setIsTyping(false);
    
    if (reply) {
      const replyMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: MessageType.TEXT,
        content: reply,
        sender: Sender.OTHER,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, replyMessage]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#ededed]">
      {/* Header */}
      <header className="flex items-center justify-between h-[54px] px-3 bg-[#ededed] sticky top-0 z-20 border-b border-[#dcdcdc] shadow-sm">
        <div className="flex items-center w-20 cursor-pointer text-black hover:opacity-70 transition-opacity">
          <BackIcon />
          <span className="text-[16px] ml-0.5 font-normal">微信</span> 
        </div>
        <div className="font-medium text-[17px] tracking-wide text-[#111]">{otherUser.name}</div>
        <div className="w-20 flex justify-end cursor-pointer text-black hover:opacity-70 transition-opacity">
          <MenuIcon />
        </div>
      </header>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto px-0 pt-3 pb-4 no-scrollbar" style={{WebkitOverflowScrolling: 'touch'}}>
        {messages.map((msg) => (
          <MessageBubble 
            key={msg.id} 
            message={msg} 
            sender={msg.sender === Sender.ME ? currentUser : otherUser} 
            showAvatar={msg.type !== MessageType.SYSTEM}
          />
        ))}
        
        {isTyping && (
           <div className="flex w-full mb-4 justify-start animate-fade-in">
             <div className="flex-shrink-0 ml-3">
              <img src={otherUser.avatarUrl} className="w-10 h-10 rounded-[4px] bg-gray-300 object-cover" alt="avatar" />
             </div>
             <div className="bg-white text-black ml-2.5 px-4 py-3 rounded-[4px] flex items-center gap-1 relative shadow-[0_1px_1px_rgba(0,0,0,0.05)]">
                <div className="absolute top-3 w-2 h-2 rotate-45 bg-white -left-1"></div>
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-200"></div>
             </div>
           </div>
        )}
        <div ref={messagesEndRef} className="h-2" />
      </div>

      {/* Input Area (Footer) */}
      <footer className="bg-[#f7f7f7] border-t border-[#dcdcdc] px-2 py-2 pb-safe">
        <div className="flex items-center gap-2 min-h-[40px]">
          <button className="p-1 text-[#181818]">
             <VoiceIcon />
          </button>
          
          <div className="flex-1 min-h-[40px] bg-white rounded-[6px] flex items-center px-3 py-1.5">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full bg-transparent outline-none text-[17px] text-black caret-[#07c160]"
              placeholder="" 
            />
          </div>

          <button className="p-1 text-[#181818]">
            <EmojiIcon />
          </button>
          
          {inputText.length > 0 ? (
            <button 
              onClick={handleSend}
              className="bg-[#07c160] hover:bg-[#06ad56] text-white px-3 py-1.5 rounded-[4px] text-sm font-medium transition-colors"
            >
              发送
            </button>
          ) : (
            <button className="p-1 text-[#181818]">
              <PlusIcon />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};

export default ChatScreen;