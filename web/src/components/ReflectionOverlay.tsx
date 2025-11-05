/**
 * ReflectionOverlay - full-screen overlay for mindful reflection mode
 * Shows quote/poem/advice with piano music, breathing animation, and action buttons
 */
import React, { useEffect, useState, useRef } from 'react';
import { ReflectionContent, journalAPI } from '../lib/api';
import { AudioPlayer } from '../lib/audio';
import { BreathingCircle } from './BreathingCircle';
import { MusicInfoIcon } from './MusicInfoIcon';

interface ReflectionOverlayProps {
  reflection: ReflectionContent;
  onClose: () => void;
}

export const ReflectionOverlay: React.FC<ReflectionOverlayProps> = ({
  reflection,
  onClose,
}) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isComplete, setIsComplete] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const audioPlayerRef = useRef<AudioPlayer | null>(null);

  useEffect(() => {
    let isMounted = true;

    const startReflection = async () => {
      // Step 1: Start music if enabled
      if (reflection.music_config.should_play_music) {
        const musicPath = `/assets/${reflection.music_config.music_file}`;
        audioPlayerRef.current = new AudioPlayer(musicPath);
        
        await audioPlayerRef.current.fadeIn(
          reflection.music_config.fade_in_duration
        );
      }

      // Step 2: Typewriter effect for text
      const text = reflection.content;
      const speed = reflection.ui_config.typewriter_speed;
      let currentIndex = 0;

      const typeInterval = setInterval(() => {
        if (!isMounted) {
          clearInterval(typeInterval);
          return;
        }

        if (currentIndex < text.length) {
          setDisplayedText(text.substring(0, currentIndex + 1));
          currentIndex++;
        } else {
          clearInterval(typeInterval);
          setIsComplete(true);
        }
      }, speed);

      return typeInterval;
    };

    const interval = startReflection();

    // Cleanup
    return () => {
      isMounted = false;
      interval.then(clearInterval);
    };
  }, [reflection]);

  const handleClose = async () => {
    // Fade out music if playing
    if (audioPlayerRef.current) {
      await audioPlayerRef.current.fadeOut(
        reflection.music_config.fade_out_duration
      );
      audioPlayerRef.current.destroy();
    }
    onClose();
  };

  const handleStayCalm = () => {
    // Stop music but keep overlay open
    if (audioPlayerRef.current) {
      audioPlayerRef.current.stop();
    }
  };

  const handleSaveToJournal = async () => {
    setIsSaving(true);
    try {
      await journalAPI.createEntry({
        content: reflection.content,
        is_reflection: true,
        title: 'Mindful Reflection',
      });
      alert('Saved to journal ✅');
    } catch (error) {
      console.error('Failed to save to journal:', error);
      alert('Failed to save to journal');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReplay = async () => {
    // Reset and replay
    setDisplayedText('');
    setIsComplete(false);

    if (audioPlayerRef.current) {
      audioPlayerRef.current.destroy();
    }

    // Restart from beginning
    window.location.reload(); // Simple reload for POC
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-blue-50 to-purple-50 z-50 flex items-center justify-center p-8">
      <div className="max-w-2xl w-full">
        {/* Breathing animation */}
        {reflection.ui_config.show_breathing_animation && <BreathingCircle />}

        {/* Reflection text */}
        <div className="text-center mb-8">
          <p className="text-2xl text-gray-800 leading-relaxed font-light">
            {displayedText}
            {!isComplete && <span className="animate-pulse">|</span>}
          </p>
        </div>

        {/* Music indicator */}
        {reflection.music_config.should_play_music && audioPlayerRef.current?.isPlaying() && (
          <div className="flex justify-center mb-6">
            <MusicInfoIcon />
          </div>
        )}

        {/* Action buttons (show after text complete) */}
        {isComplete && reflection.ui_config.show_buttons_after_complete && (
          <div className="flex flex-wrap justify-center gap-3">
            {reflection.ui_config.available_buttons.includes('stay_calm') && (
              <button
                onClick={handleStayCalm}
                className="px-6 py-3 bg-white/80 hover:bg-white text-gray-700 rounded-full shadow-md transition-all"
              >
                🧘 Stay
              </button>
            )}

            {reflection.ui_config.available_buttons.includes('continue_chat') && (
              <button
                onClick={handleClose}
                className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-md transition-all"
              >
                💬 Continue Chat
              </button>
            )}

            {reflection.ui_config.available_buttons.includes('save_journal') && (
              <button
                onClick={handleSaveToJournal}
                disabled={isSaving}
                className="px-6 py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-full shadow-md transition-all disabled:opacity-50"
              >
                {isSaving ? '...' : '📝 Save to Journal'}
              </button>
            )}

            {reflection.ui_config.available_buttons.includes('replay') && (
              <button
                onClick={handleReplay}
                className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-full shadow-md transition-all"
              >
                🔁 Replay
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
