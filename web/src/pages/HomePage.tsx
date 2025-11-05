/**
 * HomePage - Landing page with hero section
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
          <div className="text-2xl font-bold text-white">MindTrack</div>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-white hover:text-slate-300 transition text-sm"
          >
            Skip to Dashboard →
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="max-w-4xl mx-auto text-center">
          {/* Main Heading */}
          <h1 className="text-6xl md:text-7xl font-bold text-white mb-6">
            Your Personal
            <span className="block mt-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Wellness Companion
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-xl md:text-2xl text-slate-300 mb-12 max-w-2xl mx-auto">
            Get support, guidance, and companionship from AI-powered conversations
            tailored to your needs
          </p>

          {/* CTA Button */}
          <button
            onClick={() => navigate('/welcome')}
            className="bg-white text-slate-900 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-slate-100 transition-all transform hover:scale-105 shadow-2xl"
          >
            Start Your Journey
          </button>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
              <div className="text-4xl mb-4">💬</div>
              <h3 className="text-white font-semibold text-lg mb-2">Multiple Companions</h3>
              <p className="text-slate-300 text-sm">
                Friend, Mentor, Therapist, Coach, Doctor, Nutritionist & more
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
              <div className="text-4xl mb-4">🔒</div>
              <h3 className="text-white font-semibold text-lg mb-2">Private & Secure</h3>
              <p className="text-slate-300 text-sm">
                Your conversations are private and never shared with anyone
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-white font-semibold text-lg mb-2">Instant Support</h3>
              <p className="text-slate-300 text-sm">
                Get immediate responses powered by advanced AI technology
              </p>
            </div>
          </div>

          {/* Trust Badge */}
          <div className="mt-16 text-slate-400 text-sm">
            Trusted by thousands • HIPAA Compliant • Available 24/7
          </div>
        </div>
      </div>
    </div>
  );
};
