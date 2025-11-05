/**
 * Premium Welcome - Persona Selection
 * 8 personas with glass cards, hover glow, active state
 */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  UsersIcon, 
  BrainIcon, 
  HeartIcon, 
  TrendingUpIcon, 
  BeakerIcon, 
  SparklesIcon, 
  BookIcon, 
  AcademicCapIcon,
  ChatIcon
} from '../components/Icons';

type Category = 'friend' | 'mentor' | 'therapist' | 'coach' | 'doctor' | 'nutritionist' | 'counselor' | 'teacher';
type Mode = 'chat' | 'voice';

interface PersonaOption {
  id: Category;
  name: string;
  description: string;
  tone: string;
  icon: React.FC<{className?: string; size?: number}>;
  gradient: string;
  accentColor: string;
}

const personas: PersonaOption[] = [
  {
    id: 'friend',
    name: 'Friend',
    description: 'Casual conversation and emotional support',
    tone: 'Warm, relatable, conversational',
    icon: UsersIcon,
    gradient: 'from-sky-500 to-cyan-500',
    accentColor: 'bg-sky-500'
  },
  {
    id: 'mentor',
    name: 'Mentor',
    description: 'Career guidance and personal growth',
    tone: 'Wise, encouraging, insightful',
    icon: TrendingUpIcon,
    gradient: 'from-violet-500 to-purple-500',
    accentColor: 'bg-violet-500'
  },
  {
    id: 'therapist',
    name: 'Therapist',
    description: 'Mental health support and wellness',
    tone: 'Empathetic, professional, gentle',
    icon: BrainIcon,
    gradient: 'from-emerald-500 to-teal-500',
    accentColor: 'bg-emerald-500'
  },
  {
    id: 'coach',
    name: 'Coach',
    description: 'Goal setting and motivation',
    tone: 'Direct, energizing, action-focused',
    icon: SparklesIcon,
    gradient: 'from-amber-500 to-orange-500',
    accentColor: 'bg-amber-500'
  },
  {
    id: 'doctor',
    name: 'Family Doctor',
    description: 'Health advice and medical guidance',
    tone: 'Caring, knowledgeable, reassuring',
    icon: HeartIcon,
    gradient: 'from-rose-500 to-pink-500',
    accentColor: 'bg-rose-500'
  },
  {
    id: 'nutritionist',
    name: 'Nutritionist',
    description: 'Diet plans and wellness nutrition',
    tone: 'Supportive, educational, holistic',
    icon: BeakerIcon,
    gradient: 'from-lime-500 to-green-500',
    accentColor: 'bg-lime-500'
  },
  {
    id: 'counselor',
    name: 'Counselor',
    description: 'Relationship and conflict guidance',
    tone: 'Patient, understanding, solution-oriented',
    icon: BookIcon,
    gradient: 'from-indigo-500 to-blue-500',
    accentColor: 'bg-indigo-500'
  },
  {
    id: 'teacher',
    name: 'Teacher',
    description: 'Learning support and education',
    tone: 'Clear, patient, structured',
    icon: AcademicCapIcon,
    gradient: 'from-fuchsia-500 to-purple-500',
    accentColor: 'bg-fuchsia-500'
  }
];

export const Welcome: React.FC = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [step, setStep] = useState<'category' | 'mode'>('category');

  const handleCategorySelect = (category: Category) => {
    setSelectedCategory(category);
    setStep('mode');
  };

  const handleModeSelect = async (mode: Mode) => {
    // Store selections in localStorage
    localStorage.setItem('sessionCategory', selectedCategory || '');
    localStorage.setItem('sessionMode', mode);
    
    // Clear chat history for new session
    try {
      await fetch('http://localhost:8000/api/chat/history', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });
      console.log('Chat history cleared for new session');
    } catch (error) {
      console.error('Failed to clear chat history:', error);
    }
    
    // Navigate to appropriate chat mode
    if (mode === 'voice') {
      navigate('/voice');
    } else {
      navigate('/chat');
    }
  };

  const selectedPersona = personas.find(p => p.id === selectedCategory);

  return (
    <div className="min-h-screen bg-[#0b1020] relative overflow-hidden page-enter">
      {/* Radial Background Glows */}
      <div className="radial-glow w-96 h-96 bg-violet-600 top-0 left-1/4" />
      <div className="radial-glow w-80 h-80 bg-sky-600 bottom-1/4 right-1/4" />
      <div className="radial-glow w-64 h-64 bg-emerald-600 top-1/3 right-1/3" />
      
      {/* Header */}
      <header className="relative z-10 border-b border-white/10 bg-white/5 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold gradient-text">MindTrack</h1>
            <p className="text-sm text-gray-400 mt-0.5">Premium Wellness Platform</p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            Home
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 py-16">
        {step === 'category' && (
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold gradient-text mb-4">
              Choose Your Wellness Companion
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Select the persona that resonates with your current needs
            </p>
          </div>
        )}

        {step === 'mode' && (
          <div className="text-center mb-16">
            <button
              onClick={() => setStep('category')}
              className="text-gray-400 hover:text-white mb-6 inline-flex items-center gap-2 transition"
            >
              ← Back to personas
            </button>
            <h2 className="text-5xl font-bold gradient-text mb-4">
              {selectedPersona?.name} Session
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-2">
              How would you like to interact?
            </p>
            <p className="text-sm text-gray-500 italic">
              Tone: {selectedPersona?.tone}
            </p>
          </div>
        )}

        {/* Persona Selection Grid */}
        {step === 'category' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {personas.map((persona) => {
              const Icon = persona.icon;
              const isSelected = selectedCategory === persona.id;
              
              return (
                <button
                  key={persona.id}
                  onClick={() => handleCategorySelect(persona.id)}
                  className={`card sheen text-left group relative ${isSelected ? 'glow-accent' : ''}`}
                >
                  {/* Accent bar */}
                  <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${persona.gradient} rounded-t-2xl`} />
                  
                  {/* Icon */}
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${persona.gradient} flex items-center justify-center mb-4 mt-6 mx-auto group-hover:scale-110 transition-transform`}>
                    <Icon className="text-white" size={28} />
                  </div>
                  
                  {/* Content */}
                  <div className="px-6 pb-6">
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:gradient-text transition">
                      {persona.name}
                    </h3>
                    <p className="text-gray-400 text-sm leading-relaxed mb-3">
                      {persona.description}
                    </p>
                    <p className="text-xs text-gray-500 italic">
                      {persona.tone}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Mode Selection */}
        {step === 'mode' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <button
              onClick={() => handleModeSelect('chat')}
              className="card sheen group p-10"
            >
              <div className="text-center">
                <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${selectedPersona?.gradient} flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform shadow-2xl`}>
                  <ChatIcon className="text-white" size={36} />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Text Chat</h3>
                <p className="text-gray-400 leading-relaxed">
                  Type your messages and receive thoughtful written responses
                </p>
              </div>
            </button>

            <button
              onClick={() => handleModeSelect('voice')}
              className="card group p-10 hover:scale-105 transition-all duration-300"
            >
              <div className="text-center">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center mx-auto mb-6 shadow-2xl group-hover:scale-110 transition-transform">
                  <svg className="w-9 h-9 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Voice Chat</h3>
                <p className="text-gray-400">
                  Speak naturally with your AI companion
                </p>
              </div>
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
