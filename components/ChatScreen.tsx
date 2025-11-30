import React, { useState, useEffect, useRef } from 'react';
import { Message, MessageType, Sender, User } from '../types';
import MessageBubble from './MessageBubble';
import { BackIcon, MenuIcon, VoiceIcon, EmojiIcon, PlusIcon, CameraFilledIcon, HangupIcon } from './Icons';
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
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [isCalling, setIsCalling] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, showPlusMenu]);

  // Video Call Logic
  useEffect(() => {
    let timer: number;
    if (isCalling) {
      // Access Camera
      navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch(err => console.error("Error accessing camera:", err));

      // Auto hangup after 3 seconds
      timer = window.setTimeout(() => {
        handleEndCall(false); // false means 'rejected' by other
      }, 3000);
    } else {
      // Stop Camera tracks
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
    }

    return () => {
      clearTimeout(timer);
      if (videoRef.current && videoRef.current.srcObject) {
         const stream = videoRef.current.srcObject as MediaStream;
         stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isCalling]);

  const handleEndCall = (isManualHangup: boolean) => {
    setIsCalling(false);
    
    // 1. Add Call End Message
    const callEndMessage: Message = {
      id: Date.now().toString(),
      type: MessageType.VIDEO_CALL,
      content: isManualHangup ? '已取消' : '对方已拒绝',
      sender: Sender.ME,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, callEndMessage]);

    // 2. Specific Reply from Han Tianyu if rejected automatically
    if (!isManualHangup) {
      setTimeout(() => {
        const replyMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: MessageType.TEXT,
          content: '哎呀 不好意思接果子视频',
          sender: Sender.OTHER,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, replyMessage]);
      }, 500); // Small delay for realism
    }
  };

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
    setShowPlusMenu(false); // Close menu if open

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
    <div className="flex flex-col h-full bg-[#ededed] relative">
      {/* Video Call Overlay */}
      {isCalling && (
        <div className="absolute inset-0 z-50 bg-[#262626] flex flex-col items-center pt-24 pb-12 text-white overflow-hidden">
          {/* Background is actually the camera feed in WeChat full screen, often with a blur or just the feed */}
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted 
            className="absolute inset-0 w-full h-full object-cover opacity-50"
          />
          <div className="z-10 flex flex-col items-center">
            <img 
              src={otherUser.avatarUrl} 
              alt="Han Tianyu" 
              className="w-24 h-24 rounded-[12px] mb-4 shadow-lg bg-gray-600"
            />
            <h2 className="text-2xl font-normal mb-2">{otherUser.name}</h2>
            <p className="text-base text-gray-300">等待对方接受邀请...</p>
          </div>

          <div className="mt-auto z-10 w-full flex justify-around px-12">
            <button 
              onClick={() => handleEndCall(true)}
              className="flex flex-col items-center gap-2"
            >
              <div className="w-16 h-16 bg-[#ff4a4a] rounded-full flex items-center justify-center shadow-lg">
                <HangupIcon />
              </div>
              <span className="text-sm text-gray-300">取消</span>
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="flex items-center justify-between h-[54px] px-3 bg-[#ededed] sticky top-0 z-20 border-b border-[#dcdcdc] shadow-sm flex-shrink-0">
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
      <div 
        className="flex-1 overflow-y-auto px-0 pt-3 pb-4 no-scrollbar bg-[#ededed]" 
        style={{WebkitOverflowScrolling: 'touch'}}
        onClick={() => setShowPlusMenu(false)}
      >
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
      <footer className="bg-[#f7f7f7] border-t border-[#dcdcdc] pb-safe flex-shrink-0 z-20">
        <div className="flex items-center gap-2 min-h-[56px] px-2 py-2">
          <button className="p-1 text-[#181818]">
             <VoiceIcon />
          </button>
          
          <div className="flex-1 min-h-[40px] bg-white rounded-[6px] flex items-center px-3 py-1.5">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => setShowPlusMenu(false)}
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
            <button 
              className="p-1 text-[#181818]" 
              onClick={() => setShowPlusMenu(!showPlusMenu)}
            >
              <PlusIcon />
            </button>
          )}
        </div>

        {/* Plus Menu Panel */}
        {showPlusMenu && (
          <div className="h-[180px] bg-[#f7f7f7] border-t border-[#dcdcdc] p-6 animate-slide-up">
            <div className="flex flex-col items-center gap-2 w-[64px]">
               <button 
                 onClick={() => setIsCalling(true)}
                 className="w-[60px] h-[60px] bg-white rounded-[12px] flex items-center justify-center border border-[#dcdcdc] active:bg-gray-100"
               >
                 <CameraFilledIcon />
               </button>
               <span className="text-[12px] text-[#555]">视频通话</span>
            </div>
          </div>
        )}
      </footer>
    </div>
  );
};

export default ChatScreen;