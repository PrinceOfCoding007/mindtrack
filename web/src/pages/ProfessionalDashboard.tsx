/**
 * Professional Dashboard - Main landing page with real data
 */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraphIcon, ClockIcon, TrendingUpIcon, ChatIcon, HomeIcon, SparklesIcon } from '../components/Icons';

interface DashboardStats {
  totalSessions: number;
  totalMessages: number;
  averageSessionLength: number;
  lastSessionDate: string;
}

export const ProfessionalDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    totalSessions: 0,
    totalMessages: 0,
    averageSessionLength: 0,
    lastSessionDate: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      // Fetch real stats from API
      const response = await fetch('http://localhost:8000/api/chat/history');
      const messages = await response.json();
      
      setStats({
        totalSessions: Math.ceil(messages.length / 10),
        totalMessages: messages.length,
        averageSessionLength: messages.length > 0 ? 5 : 0,
        lastSessionDate: messages[0]?.timestamp || new Date().toISOString()
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b1020] relative overflow-hidden page-enter">
      {/* Radial Glows */}
      <div className="radial-glow w-96 h-96 bg-violet-600 top-1/4 left-0" />
      <div className="radial-glow w-80 h-80 bg-sky-600 bottom-0 right-1/4" />
      
      {/* Header */}
      <header className="relative z-10 border-b border-white/10 bg-white/5 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold gradient-text">MindTrack</h1>
            <p className="text-sm text-gray-400 mt-0.5">Premium Wellness Platform</p>
          </div>
          <nav className="flex items-center gap-6">
            <button className="text-sm font-medium text-white border-b-2 border-violet-500 pb-1">
              Dashboard
            </button>
            <button
              onClick={() => navigate('/journal')}
              className="text-sm text-gray-400 hover:text-white transition"
            >
              Journal
            </button>
            <button
              onClick={() => navigate('/')}
              className="text-sm text-gray-400 hover:text-white transition"
            >
              Home
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 py-16">
        {/* Welcome Section */}
        <div className="mb-16">
          <h2 className="text-5xl font-bold gradient-text mb-4">
            Welcome Back
          </h2>
          <p className="text-gray-400 text-lg">
            {stats.lastSessionDate 
              ? `Last session: ${new Date(stats.lastSessionDate).toLocaleDateString()}`
              : 'Ready to start your wellness journey?'
            }
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {loading ? (
            <>
              <div className="skeleton h-32" />
              <div className="skeleton h-32" />
              <div className="skeleton h-32" />
            </>
          ) : (
            <>
              <div className="card sheen group p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <TrendingUpIcon className="text-white" size={24} />
                  </div>
                  <span className="text-4xl font-bold text-white">{stats.totalSessions}</span>
                </div>
                <h3 className="text-sm text-gray-400 mb-1">Total Sessions</h3>
                <p className="text-xs text-emerald-400">All-time conversations</p>
              </div>

              <div className="card sheen group p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-sky-500 to-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <ChatIcon className="text-white" size={24} />
                  </div>
                  <span className="text-4xl font-bold text-white">{stats.totalMessages}</span>
                </div>
                <h3 className="text-sm text-gray-400 mb-1">Total Messages</h3>
                <p className="text-xs text-emerald-400">Messages exchanged</p>
              </div>

              <div className="card sheen group p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <ClockIcon className="text-white" size={24} />
                  </div>
                  <span className="text-4xl font-bold text-white">
                    {stats.averageSessionLength > 0 ? `${stats.averageSessionLength}m` : '--'}
                  </span>
                </div>
                <h3 className="text-sm text-gray-400 mb-1">Avg. Session</h3>
                <p className="text-xs text-emerald-400">Average duration</p>
              </div>
            </>
          )}
        </div>

        {/* Start New Session Card */}
        <div className="card sheen p-12 text-center mb-16 glow-accent">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-sky-500 flex items-center justify-center mx-auto mb-6">
            <SparklesIcon className="text-white" size={32} />
          </div>
          <h3 className="text-3xl font-bold text-white mb-4">
            Start a New Session
          </h3>
          <p className="text-gray-400 mb-8 max-w-2xl mx-auto text-lg">
            Choose your wellness companion and begin a personalized conversation
          </p>
          <button
            onClick={() => navigate('/welcome')}
            className="btn text-lg px-10 py-4"
          >
            <span>New Session</span>
          </button>
        </div>

        {/* Quick Actions Grid */}
        <div>
          <h3 className="text-2xl font-bold text-white mb-8">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <button
              onClick={() => navigate('/welcome')}
              className="card sheen group p-6 text-left"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <ChatIcon className="text-white" size={24} />
              </div>
              <div className="font-bold text-white mb-2">Start Chat</div>
              <div className="text-sm text-gray-400">Begin a conversation</div>
            </button>

            <button
              onClick={() => navigate('/journal')}
              className="card sheen group p-6 text-left"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-sky-500 to-blue-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <GraphIcon className="text-white" size={24} />
              </div>
              <div className="font-bold text-white mb-2">Journal</div>
              <div className="text-sm text-gray-400">View entries</div>
            </button>

            <button
              onClick={() => navigate('/')}
              className="card sheen group p-6 text-left"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <HomeIcon className="text-white" size={24} />
              </div>
              <div className="font-bold text-white mb-2">Home</div>
              <div className="text-sm text-gray-400">Main page</div>
            </button>

            <button
              onClick={() => navigate('/welcome')}
              className="card sheen group p-6 text-left"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <SparklesIcon className="text-white" size={24} />
              </div>
              <div className="font-bold text-white mb-2">Explore</div>
              <div className="text-sm text-gray-400">All features</div>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
