/**
 * Premium Voice Chat - Microphone interface with waveform
 */
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { HomeIcon } from '../components/Icons';

export const VoiceChat: React.FC = () => {
  const navigate = useNavigate();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([]);
  const [category, setCategory] = useState('');
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const savedCategory = localStorage.getItem('sessionCategory') || 'friend';
    setCategory(savedCategory);

    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        if (finalTranscript) {
          setTranscript(finalTranscript);
          // Process final transcript
          processVoiceInput(finalTranscript);
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } else {
      console.warn('Speech recognition not supported');
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in your browser. Please use Chrome or Edge.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setTranscript('');
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const processVoiceInput = async (text: string) => {
    // Add user message
    const userMessage = { role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setTranscript('');

    // Send to backend
    try {
      const response = await fetch('http://localhost:8000/api/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      });
      
      const data = await response.json();
      
      // Add AI response
      const aiMessage = { role: 'assistant', content: data.response };
      setMessages(prev => [...prev, aiMessage]);
      
      // Speak response (optional)
      speakResponse(data.response);
    } catch (error) {
      console.error('Failed to process voice input:', error);
    }
  };

  const speakResponse = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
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
          >
            <HomeIcon size={24} />
          </button>
          <div>
            <h1 className="text-xl font-bold gradient-text">
              {category.charAt(0).toUpperCase() + category.slice(1)} Voice Session
            </h1>
            <p className="text-xs text-gray-400 flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              Voice Mode Active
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

      {/* Voice Interface */}
      <div className="flex-1 flex flex-col items-center justify-center relative z-10 p-8">
        <div className="w-full max-w-2xl text-center">
          
          {/* Microphone Button */}
          <div className="mb-12">
            <button
              onClick={toggleListening}
              className={`w-48 h-48 rounded-full flex items-center justify-center transition-all duration-500 ${
                isListening
                  ? 'bg-gradient-to-br from-red-500 to-pink-500 shadow-2xl shadow-red-500/50 scale-110'
                  : 'bg-gradient-to-br from-violet-500 to-sky-500 shadow-2xl shadow-violet-500/30 hover:scale-105'
              }`}
            >
              <svg
                className={`w-24 h-24 text-white ${isListening ? 'animate-pulse' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
            </button>
          </div>

          {/* Status Text */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white mb-3">
              {isListening ? 'Listening...' : 'Tap to Speak'}
            </h2>
            <p className="text-gray-400 text-lg">
              {isListening
                ? 'Speak naturally, I\'m listening...'
                : 'Press the microphone to start your voice conversation'}
            </p>
          </div>

          {/* Waveform Visualization */}
          {isListening && (
            <div className="flex items-center justify-center gap-2 mb-8">
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  className="w-1 bg-gradient-to-t from-violet-500 to-sky-500 rounded-full animate-pulse"
                  style={{
                    height: `${Math.random() * 60 + 20}px`,
                    animationDelay: `${i * 0.05}s`,
                    animationDuration: '0.8s'
                  }}
                />
              ))}
            </div>
          )}

          {/* Transcript */}
          {transcript && (
            <div className="card sheen p-6 max-w-xl mx-auto">
              <p className="text-gray-300 leading-relaxed">{transcript}</p>
            </div>
          )}

          {/* Recent Messages */}
          {messages.length > 0 && (
            <div className="mt-12 space-y-4">
              {messages.slice(-3).map((msg, idx) => (
                <div
                  key={idx}
                  className={`card p-4 ${
                    msg.role === 'user' ? 'bg-white/10' : 'bg-violet-500/10'
                  }`}
                >
                  <p className="text-white text-sm">{msg.content}</p>
                </div>
              ))}
            </div>
          )}

          {/* Info Card */}
          <div className="mt-12 card p-6 bg-white/5">
            <div className="flex items-start gap-4 text-left">
              <div className="w-10 h-10 rounded-lg bg-violet-500/20 flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-white mb-2">Voice Recognition Tips</h4>
                <ul className="text-sm text-gray-400 space-y-1">
                  <li>• Speak clearly and naturally</li>
                  <li>• Find a quiet environment</li>
                  <li>• Tap the mic again to stop</li>
                  <li>• Your voice data is not stored</li>
                </ul>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
