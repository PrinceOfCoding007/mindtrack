/**
 * Premium Journal - Glass cards, timeline view
 */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookIcon, HomeIcon, ClockIcon, HeartIcon } from '../components/Icons';
import { journalAPI, JournalEntry } from '../lib/api';

export const Journal: React.FC = () => {
  const navigate = useNavigate();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'reflections'>('all');

  useEffect(() => {
    loadEntries();
  }, [filter]);

  const loadEntries = async () => {
    setIsLoading(true);
    try {
      const data = await journalAPI.getEntries(20, 0, filter === 'reflections');
      setEntries(data);
    } catch (error) {
      console.error('Failed to load journal entries:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this journal entry?')) return;

    try {
      await journalAPI.deleteEntry(id);
      setEntries(entries.filter((e) => e.id !== id));
    } catch (error) {
      console.error('Failed to delete entry:', error);
      alert('Failed to delete entry');
    }
  };

  return (
    <div className="min-h-screen bg-[#0b1020] relative overflow-hidden page-enter">
      {/* Radial Glows */}
      <div className="radial-glow w-96 h-96 bg-violet-600 top-1/4 right-0" />
      <div className="radial-glow w-80 h-80 bg-sky-600 bottom-1/4 left-1/4" />
      
      {/* Header */}
      <header className="relative z-10 border-b border-white/10 bg-white/5 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <HomeIcon size={24} />
            </button>
            <div>
              <h1 className="text-2xl font-bold gradient-text">Journal</h1>
              <p className="text-sm text-gray-400 mt-0.5">Your reflections and mindful moments</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/welcome')}
            className="btn-ghost text-sm"
          >
            New Session
          </button>
        </div>
      </header>

      <div className="relative z-10 max-w-5xl mx-auto p-8">
        {/* Filter Tabs */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setFilter('all')}
            className={`px-6 py-3 rounded-xl font-medium transition ${
              filter === 'all'
                ? 'bg-gradient-to-r from-violet-500 to-sky-500 text-white shadow-lg'
                : 'bg-white/10 text-gray-400 hover:bg-white/20'
            }`}
          >
            All Entries
          </button>
          <button
            onClick={() => setFilter('reflections')}
            className={`px-6 py-3 rounded-xl font-medium transition flex items-center gap-2 ${
              filter === 'reflections'
                ? 'bg-gradient-to-r from-violet-500 to-sky-500 text-white shadow-lg'
                : 'bg-white/10 text-gray-400 hover:bg-white/20'
            }`}
          >
            <HeartIcon size={18} />
            Reflections Only
          </button>
        </div>

        {/* Entries */}
        {isLoading ? (
          <div className="space-y-4">
            <div className="skeleton h-48" />
            <div className="skeleton h-48" />
            <div className="skeleton h-48" />
          </div>
        ) : entries.length === 0 ? (
          <div className="card sheen text-center py-16">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-violet-500 to-sky-500 flex items-center justify-center mx-auto mb-6">
              <BookIcon size={36} className="text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">No Journal Entries Yet</h3>
            <p className="text-gray-400 max-w-md mx-auto">
              Save reflections from your chat to start building your wellness journal.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="card sheen group relative overflow-hidden"
              >
                {/* Accent Bar */}
                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${
                  entry.is_reflection 
                    ? 'from-violet-500 to-purple-500' 
                    : 'from-sky-500 to-blue-500'
                }`} />
                
                <div className="p-6 pt-8">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      {entry.title && (
                        <h3 className="text-xl font-bold text-white mb-2">
                          {entry.title}
                        </h3>
                      )}
                      <div className="flex items-center gap-3 mb-3">
                        {entry.is_reflection && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs bg-violet-500/20 text-violet-300 rounded-full border border-violet-500/30">
                            <HeartIcon size={12} />
                            Reflection
                          </span>
                        )}
                        <span className="flex items-center gap-1.5 text-sm text-gray-400">
                          <ClockIcon size={14} />
                          {new Date(entry.created_at).toLocaleDateString([], {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(entry.id)}
                      className="w-10 h-10 rounded-lg bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition flex items-center justify-center"
                      title="Delete entry"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>

                  <p className="text-gray-300 whitespace-pre-wrap leading-relaxed mb-4">
                    {entry.content}
                  </p>

                  {(entry.emotion || entry.tags) && (
                    <div className="flex items-center gap-4 text-sm border-t border-white/10 pt-4">
                      {entry.emotion && (
                        <span className="text-gray-400">
                          <span className="text-gray-500">Emotion:</span> {entry.emotion}
                        </span>
                      )}
                      {entry.tags && (
                        <span className="text-gray-400">
                          <span className="text-gray-500">Tags:</span> {entry.tags}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
