/**
 * Chat page - main chat interface with AI companion
 */
import React, { useState, useEffect, useRef } from 'react';
import { chatAPI } from '../lib/api';
import { useChatStore } from '../store/chatStore';
import { ChatBubble } from '../components/ChatBubble';
import { ReflectionOverlay } from '../components/ReflectionOverlay';
import { AudioRecorder } from '../lib/audio';

export const Chat: React.FC = () => {
  const {
    messages,
    isLoading,
    isReflectionMode,
    currentReflection,
    setMessages,
    addMessage,
    setLoading,
    setReflectionMode,
    setError,
  } = useChatStore();

  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const audioRecorderRef = useRef<AudioRecorder>(new AudioRecorder());
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load chat history on mount
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const history = await chatAPI.getHistory();
        setMessages(history);
      } catch (error) {
        console.error('Failed to load chat history:', error);
      }
    };
    loadHistory();
  }, [setMessages]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    setLoading(true);
    setError(null);

    try {
      const response = await chatAPI.sendMessage(inputText);
      
      addMessage(response.user_message);
      addMessage(response.ai_message);

      // Trigger reflection mode if needed
      if (response.should_trigger_reflection && response.reflection_content) {
        setReflectionMode(true, response.reflection_content);
      }

      setInputText('');
    } catch (error: any) {
      setError(error.message || 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceInput = async () => {
    try {
      if (isRecording) {
        // Stop recording and send
        const audioBase64 = await audioRecorderRef.current.stopRecording();
        setIsRecording(false);
        setLoading(true);

        const response = await chatAPI.sendMessage('', audioBase64);
        
        addMessage(response.user_message);
        addMessage(response.ai_message);

        if (response.should_trigger_reflection && response.reflection_content) {
          setReflectionMode(true, response.reflection_content);
        }

        setLoading(false);
      } else {
        // Start recording
        await audioRecorderRef.current.startRecording();
        setIsRecording(true);
      }
    } catch (error: any) {
      setError(error.message || 'Voice input failed');
      setIsRecording(false);
      setLoading(false);
    }
  };

  const handleMindfulMoment = async () => {
    setLoading(true);
    try {
      const response = await chatAPI.triggerReflection();
      
      if (response.ai_message) {
        addMessage(response.ai_message);
      }

      if (response.reflection_content) {
        setReflectionMode(true, response.reflection_content);
      }
    } catch (error: any) {
      setError(error.message || 'Failed to trigger reflection');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleManualReflection = async () => {
    setLoading(true);
    try {
      const response = await chatAPI.triggerReflection();
      
      if (response.ai_message) {
        addMessage(response.ai_message);
      }

      if (response.reflection_content) {
        setReflectionMode(true, response.reflection_content);
      }
    } catch (error: any) {
      setError(error.message || 'Failed to trigger reflection');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex flex-col">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                💬 Chat
              </h1>
              <p className="text-sm text-gray-600">Talk to your AI wellness companion</p>
            </div>
            <nav className="flex gap-4">
              <a href="/dashboard" className="px-4 py-2 text-gray-600 hover:text-purple-600 transition">Dashboard</a>
              <a href="/chat" className="px-4 py-2 text-purple-600 font-medium border-b-2 border-purple-600">Chat</a>
              <a href="/journal" className="px-4 py-2 text-gray-600 hover:text-purple-600 transition">Journal</a>
              <a href="/settings" className="px-4 py-2 text-gray-600 hover:text-purple-600 transition">Settings</a>
            </nav>
          </div>
        </div>
      </header>

      {/* Reflection Overlay */}
      {isReflectionMode && currentReflection && (
        <ReflectionOverlay
          reflection={currentReflection}
          onClose={() => setReflectionMode(false, null)}
        />
      )}

      {/* Main Chat Interface */}
      <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full p-4">
        <button
          onClick={handleMindfulMoment}
          disabled={isLoading}
          className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg disabled:opacity-50 transition-colors"
        >
          🧘 Mindful Moment
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto mb-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center p-8 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg">
              <div className="text-6xl mb-4 animate-bounce-slow">🤖</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Hi there! I'm here to listen</h3>
              <p className="text-gray-600 mb-6">Share your thoughts, feelings, or ask me anything</p>
              <div className="flex flex-wrap gap-2 justify-center">
                <button
                  onClick={() => setInputText("I'm feeling stressed today")}
                  className="px-4 py-2 bg-purple-100 hover:bg-purple-200 rounded-full text-sm text-purple-700 transition"
                >
                  💭 I'm feeling stressed
                </button>
                <button
                  onClick={() => setInputText("I need some motivation")}
                  className="px-4 py-2 bg-pink-100 hover:bg-pink-200 rounded-full text-sm text-pink-700 transition"
                >
                  ✨ Need motivation
                </button>
                <button
                  onClick={() => setInputText("Tell me something inspiring")}
                  className="px-4 py-2 bg-blue-100 hover:bg-blue-200 rounded-full text-sm text-blue-700 transition"
                >
                  🌟 Inspire me
                </button>
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg, index) => (
            <ChatBubble key={index} message={msg} />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl p-4 border border-purple-100">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Share your thoughts..."
              className="w-full px-6 py-4 border-2 border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition bg-white"
              disabled={isLoading}
            />
            {isLoading && (
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                <div className="w-5 h-5 border-2 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
              </div>
            )}
          </div>
          <button
            onClick={handleVoiceInput}
            className={`px-5 py-4 rounded-xl font-medium transition-all transform hover:scale-105 ${
              isRecording 
                ? 'bg-red-500 text-white shadow-lg animate-pulse' 
                : 'bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-600 hover:from-blue-200 hover:to-cyan-200'
            }`}
            disabled={isLoading}
          >
            {isRecording ? '⏹️' : '🎤'}
          </button>
          <button
            onClick={handleSendMessage}
            disabled={isLoading || !inputText.trim()}
            className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-medium hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 shadow-lg"
          >
            {isLoading ? '✨ Thinking...' : '📤 Send'}
          </button>
          <button
            onClick={handleManualReflection}
            className="px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium hover:from-indigo-700 hover:to-purple-700 transition-all transform hover:scale-105 shadow-lg"
            disabled={isLoading}
          >
            🧘 Reflect
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            <span>AI Companion Online</span>
          </div>
          <span>Press Enter to send</span>
        </div>
      </div>
    </div>
  );
};
