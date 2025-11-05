/**
 * Professional Chat Interface
 */
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { chatAPI } from '../lib/api';
import { HomeIcon, CopyIcon, RefreshIcon } from '../components/Icons';

interface Message {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export const ProfessionalChat: React.FC = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [category, setCategory] = useState('');
  const [mode, setMode] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Get session settings
    const savedCategory = localStorage.getItem('sessionCategory') || 'friend';
    const savedMode = localStorage.getItem('sessionMode') || 'chat';
    setCategory(savedCategory);
    setMode(savedMode);

    // Load chat history
    loadHistory();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadHistory = async () => {
    try {
      const history = await chatAPI.getHistory();
      setMessages(history);
    } catch (error) {
      console.error('Failed to load history:', error);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage = inputText;
    setInputText('');
    setIsLoading(true);

    // Add user message
    setMessages(prev => [...prev, {
      id: Date.now(),
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString()
    }]);

    try {
      const response = await chatAPI.sendMessage(userMessage);
      
      // Add AI response
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        content: response.ai_message.content,
        timestamp: new Date().toISOString()
      }]);
    } catch (error: any) {
      console.error('Send failed:', error);
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        content: 'I apologize, but I encountered an error. Please try again.',
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const copyMessage = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="h-screen flex flex-col bg-[#0b1020] relative overflow-hidden">
      {/* Radial Glows */}
      <div className="radial-glow w-96 h-96 bg-violet-600 top-0 right-1/4" />
      <div className="radial-glow w-80 h-80 bg-sky-600 bottom-1/4 left-0" />
      
      {/* Header */}
      <header className="relative z-10 bg-white/5 backdrop-blur-xl border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="text-gray-400 hover:text-white transition-colors"
            title="Back to Home"
          >
            <HomeIcon size={24} />
          </button>
          <div>
            <h1 className="text-xl font-bold gradient-text">
              {category.charAt(0).toUpperCase() + category.slice(1)} Session
            </h1>
            <p className="text-xs text-gray-400 flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              {mode} Mode Active
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/welcome')}
            className="btn-ghost text-sm"
          >
            New Session
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="btn-ghost text-sm"
          >
            Dashboard
          </button>
        </div>
      </header>

      {/* Chat Container */}
      <div className="flex-1 overflow-hidden flex items-center justify-center p-6 relative z-10">
        <div className="w-full max-w-3xl h-full card flex flex-col overflow-hidden">
          
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center max-w-lg">
                  <div className="w-20 h-20 bg-gradient-to-br from-violet-500 to-sky-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl">
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3">
                    Welcome to Your {category.charAt(0).toUpperCase() + category.slice(1)} Session
                  </h3>
                  <p className="text-gray-400 text-base">
                    I'm here to listen, support, and help you. Feel free to share anything on your mind.
                  </p>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'} group`}
                >
                  {/* AI Avatar */}
                  {msg.role === 'assistant' && (
                    <div className="avatar avatar-ai flex-shrink-0">AI</div>
                  )}
                  
                  {/* Message Bubble */}
                  <div className={`chat-bubble ${msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'} relative`}>
                    <p className="text-base leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    <span className="text-xs opacity-70 mt-2 block">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    
                    {/* Message Actions (AI only) */}
                    {msg.role === 'assistant' && (
                      <div className="absolute -right-12 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-2">
                        <button
                          onClick={() => copyMessage(msg.content)}
                          className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
                          title="Copy message"
                        >
                          <CopyIcon size={16} className="text-gray-400" />
                        </button>
                        <button
                          onClick={handleSend}
                          className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
                          title="Regenerate"
                        >
                          <RefreshIcon size={16} className="text-gray-400" />
                        </button>
                      </div>
                    )}
                  </div>
                  
                  {/* User Avatar */}
                  {msg.role === 'user' && (
                    <div className="avatar avatar-user flex-shrink-0">U</div>
                  )}
                </div>
              ))
            )}
            
            {/* Loading Dots */}
            {isLoading && (
              <div className="flex gap-3">
                <div className="avatar avatar-ai flex-shrink-0">AI</div>
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl px-5 py-4">
                  <div className="flex gap-2">
                    <div className="loader-dot" />
                    <div className="loader-dot" />
                    <div className="loader-dot" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t border-white/10 p-6 bg-white/5 backdrop-blur-xl">
            <div className="flex items-end gap-4">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                placeholder="Share your thoughts..."
                rows={1}
                className="flex-1 resize-none rounded-xl border border-white/20 px-5 py-4 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 bg-white/10 text-base backdrop-blur-lg"
                disabled={isLoading}
              />
              <button
                onClick={handleSend}
                disabled={!inputText.trim() || isLoading}
                className="btn px-8 py-4 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <span>Send</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
