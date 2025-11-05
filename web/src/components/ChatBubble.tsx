/**
 * ChatBubble component - displays individual chat messages
 */
import React from 'react';
import { Message } from '../lib/api';

interface ChatBubbleProps {
  message: Message;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div
        className={`max-w-[70%] rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-blue-500 text-white rounded-br-none'
            : 'bg-gray-100 text-gray-800 rounded-bl-none'
        }`}
      >
        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        
        {/* Show emotion indicator for user messages */}
        {isUser && message.detected_emotion && message.detected_emotion !== 'neutral' && (
          <div className="mt-2 text-xs opacity-75">
            Emotion: {message.detected_emotion}
          </div>
        )}
        
        {/* Show timestamp */}
        <div className={`text-xs mt-1 ${isUser ? 'opacity-75' : 'opacity-50'}`}>
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
      </div>
    </div>
  );
};
