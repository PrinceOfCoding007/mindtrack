/**
 * Dashboard - Beautiful wellbeing analytics and insights
 */
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

interface MoodData {
  date: string;
  mood: string;
  intensity: number;
}

interface WellbeingStats {
  todayMood: string;
  weeklyAverage: number;
  totalReflections: number;
  streak: number;
  moodDistribution: { [key: string]: number };
  weeklyData: MoodData[];
}

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<WellbeingStats>({
    todayMood: 'calm',
    weeklyAverage: 7.5,
    totalReflections: 12,
    streak: 3,
    moodDistribution: {
      happy: 35,
      calm: 40,
      sad: 10,
      anxious: 8,
      stressed: 7,
    },
    weeklyData: [],
  });

  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('week');

  // Mock data for demonstration
  useEffect(() => {
    const mockWeeklyData: MoodData[] = [
      { date: 'Mon', mood: 'calm', intensity: 8 },
      { date: 'Tue', mood: 'happy', intensity: 9 },
      { date: 'Wed', mood: 'stressed', intensity: 5 },
      { date: 'Thu', mood: 'calm', intensity: 7 },
      { date: 'Fri', mood: 'happy', intensity: 9 },
      { date: 'Sat', mood: 'calm', intensity: 8 },
      { date: 'Sun', mood: 'happy', intensity: 9 },
    ];
    setStats(prev => ({ ...prev, weeklyData: mockWeeklyData }));
  }, []);

  const getMoodColor = (mood: string) => {
    const colors: { [key: string]: string } = {
      happy: 'bg-yellow-400',
      calm: 'bg-blue-400',
      sad: 'bg-gray-400',
      anxious: 'bg-purple-400',
      stressed: 'bg-red-400',
    };
    return colors[mood] || 'bg-gray-400';
  };

  const getMoodEmoji = (mood: string) => {
    const emojis: { [key: string]: string } = {
      happy: '😊',
      calm: '😌',
      sad: '😢',
      anxious: '😰',
      stressed: '😫',
    };
    return emojis[mood] || '😐';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                🧘 MindTrack
              </h1>
              <p className="text-sm text-gray-600">Your Wellness Journey</p>
            </div>
            <nav className="flex gap-4">
              <Link to="/dashboard" className="px-4 py-2 text-purple-600 font-medium border-b-2 border-purple-600">
                Dashboard
              </Link>
              <Link to="/chat" className="px-4 py-2 text-gray-600 hover:text-purple-600 transition">
                Chat
              </Link>
              <Link to="/journal" className="px-4 py-2 text-gray-600 hover:text-purple-600 transition">
                Journal
              </Link>
              <Link to="/settings" className="px-4 py-2 text-gray-600 hover:text-purple-600 transition">
                Settings
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'}! 👋
          </h2>
          <p className="text-gray-600">Here's how you're doing today</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Today's Mood */}
          <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <span className="text-gray-600 text-sm font-medium">Today's Mood</span>
              <span className="text-3xl">{getMoodEmoji(stats.todayMood)}</span>
            </div>
            <div className="text-2xl font-bold text-gray-800 capitalize">{stats.todayMood}</div>
            <div className="mt-2 text-sm text-gray-500">Feeling good today!</div>
          </div>

          {/* Weekly Average */}
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl shadow-lg p-6 text-white hover:shadow-xl transition transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <span className="text-white/90 text-sm font-medium">Weekly Average</span>
              <span className="text-3xl">📊</span>
            </div>
            <div className="text-3xl font-bold">{stats.weeklyAverage}/10</div>
            <div className="mt-2 text-sm text-white/80">+12% from last week</div>
          </div>

          {/* Total Reflections */}
          <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl shadow-lg p-6 text-white hover:shadow-xl transition transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <span className="text-white/90 text-sm font-medium">Reflections</span>
              <span className="text-3xl">✨</span>
            </div>
            <div className="text-3xl font-bold">{stats.totalReflections}</div>
            <div className="mt-2 text-sm text-white/80">This month</div>
          </div>

          {/* Streak */}
          <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl shadow-lg p-6 text-white hover:shadow-xl transition transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <span className="text-white/90 text-sm font-medium">Current Streak</span>
              <span className="text-3xl">🔥</span>
            </div>
            <div className="text-3xl font-bold">{stats.streak} Days</div>
            <div className="mt-2 text-sm text-white/80">Keep it up!</div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Mood Chart */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-800">Mood Trends</h3>
              <div className="flex gap-2">
                {(['week', 'month', 'year'] as const).map((range) => (
                  <button
                    key={range}
                    onClick={() => setTimeRange(range)}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition ${
                      timeRange === range
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {range.charAt(0).toUpperCase() + range.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Bar Chart */}
            <div className="flex items-end justify-between h-64 gap-2">
              {stats.weeklyData.map((day, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div className="relative w-full flex-1 flex items-end">
                    <div
                      className={`w-full ${getMoodColor(day.mood)} rounded-t-lg transition-all duration-500 hover:opacity-80 cursor-pointer group`}
                      style={{ height: `${day.intensity * 10}%` }}
                    >
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition bg-gray-800 text-white text-xs px-2 py-1 rounded">
                        {day.intensity}/10
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-gray-600 font-medium">{day.date}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Mood Distribution */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-6">Mood Distribution</h3>
            <div className="space-y-4">
              {Object.entries(stats.moodDistribution).map(([mood, percentage]) => (
                <div key={mood}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{getMoodEmoji(mood)}</span>
                      <span className="text-sm font-medium text-gray-700 capitalize">{mood}</span>
                    </div>
                    <span className="text-sm font-bold text-gray-600">{percentage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full ${getMoodColor(mood)} rounded-full transition-all duration-500`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/chat"
              className="p-6 rounded-xl bg-gradient-to-br from-purple-100 to-pink-100 hover:from-purple-200 hover:to-pink-200 transition group"
            >
              <div className="text-3xl mb-2">💬</div>
              <div className="font-semibold text-gray-800 mb-1">Start Chat</div>
              <div className="text-sm text-gray-600">Talk to your AI companion</div>
            </Link>
            
            <Link
              to="/chat"
              className="p-6 rounded-xl bg-gradient-to-br from-blue-100 to-cyan-100 hover:from-blue-200 hover:to-cyan-200 transition group"
            >
              <div className="text-3xl mb-2">🧘</div>
              <div className="font-semibold text-gray-800 mb-1">Mindful Moment</div>
              <div className="text-sm text-gray-600">Take a reflection break</div>
            </Link>
            
            <Link
              to="/journal"
              className="p-6 rounded-xl bg-gradient-to-br from-green-100 to-emerald-100 hover:from-green-200 hover:to-emerald-200 transition group"
            >
              <div className="text-3xl mb-2">📔</div>
              <div className="font-semibold text-gray-800 mb-1">View Journal</div>
              <div className="text-sm text-gray-600">Read past reflections</div>
            </Link>
          </div>
        </div>

        {/* Insights */}
        <div className="mt-8 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl shadow-lg p-8 text-white">
          <div className="flex items-start gap-4">
            <div className="text-4xl">💡</div>
            <div>
              <h3 className="text-xl font-bold mb-2">Today's Insight</h3>
              <p className="text-white/90 mb-4">
                You've been maintaining a great balance this week! Your mood has been consistently positive. 
                Keep up the mindful practices that are working for you.
              </p>
              <button className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg font-medium transition backdrop-blur-sm">
                Learn More
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
