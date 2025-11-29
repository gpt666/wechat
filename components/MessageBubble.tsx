import React from 'react';
import { Message, MessageType, Sender, User } from '../types';
import { VideoCallIcon } from './Icons';

interface MessageBubbleProps {
  message: Message;
  sender: User;
  showAvatar: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, sender, showAvatar }) => {
  const isMe = message.sender === Sender.ME;

  // System message handling (timestamps, "Patted" messages)
  if (message.type === MessageType.SYSTEM) {
    return (
      <div className="flex justify-center my-4">
        <span className="text-[12px] text-[#b2b2b2] bg-transparent px-2 py-0.5 rounded">
          {message.content}
        </span>
      </div>
    );
  }

  // WeChat Style Constants
  // WeChat Green: #95ec69
  // WeChat Bubble Radius: roughly 4px to 6px (quite square)
  
  const bubbleBaseClass = "relative px-3 py-2.5 rounded-[4px] max-w-[70%] text-[16px] leading-[1.4] break-words shadow-[0_0.5px_1px_rgba(0,0,0,0.05)]";
  const myBubbleClass = "bg-[#95ec69] text-black mr-2.5";
  const otherBubbleClass = "bg-white text-black ml-2.5 border border-transparent"; // Added border placeholder for alignment if needed

  return (
    <div className={`flex w-full mb-4 ${isMe ? 'justify-end' : 'justify-start'}`}>
      {/* Avatar Left (for others) */}
      {!isMe && (
        <div className="flex-shrink-0 ml-3 self-start">
          <img 
            src={sender.avatarUrl} 
            alt={sender.name} 
            className="w-[42px] h-[42px] rounded-[4px] bg-gray-300 object-cover"
          />
        </div>
      )}

      {/* Bubble Container */}
      <div className={`${bubbleBaseClass} ${isMe ? myBubbleClass : otherBubbleClass} ${message.type === MessageType.IMAGE ? '!p-0 !bg-transparent !shadow-none' : ''}`}>
        
        {/* Triangle Arrow */}
        {message.type !== MessageType.IMAGE && (
          <div 
            className={`absolute top-[14px] w-2.5 h-2.5 rotate-45 ${isMe ? 'bg-[#95ec69] -right-1.5' : 'bg-white -left-1.5'}`}
          />
        )}

        {/* Content Rendering */}
        <div className="relative z-10">
          {message.type === MessageType.TEXT && (
            <span className="whitespace-pre-wrap">{message.content}</span>
          )}

          {message.type === MessageType.IMAGE && (
             <img 
               src={message.imageUrl} 
               alt="Shared" 
               className="rounded-[4px] max-w-full h-auto border border-gray-200"
               style={{ maxHeight: '200px' }}
             />
          )}

          {message.type === MessageType.VIDEO_CALL && (
            <div className="flex items-center space-x-2.5 min-w-[120px]">
              <div className={`p-1 rounded-full ${isMe ? '' : 'text-[#ffaa33]'}`}>
                <VideoCallIcon />
              </div>
              <span className="text-[15px]">{message.content}</span>
            </div>
          )}
        </div>
      </div>

      {/* Avatar Right (for me) */}
      {isMe && (
        <div className="flex-shrink-0 mr-3 self-start">
          <img 
            src={sender.avatarUrl} 
            alt={sender.name} 
            className="w-[42px] h-[42px] rounded-[4px] bg-gray-300 object-cover"
          />
        </div>
      )}
    </div>
  );
};

export default MessageBubble;