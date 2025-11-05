/**
 * MusicInfoIcon - displays music playing indicator during reflection
 * Shows ONLY during reflection mode when music is active
 */
import React from 'react';

export const MusicInfoIcon: React.FC = () => {
  return (
    <div className="flex items-center gap-2 text-gray-600 text-sm">
      <div className="flex gap-1">
        <div className="w-1 h-4 bg-blue-500 animate-music-bar-1"></div>
        <div className="w-1 h-4 bg-blue-500 animate-music-bar-2"></div>
        <div className="w-1 h-4 bg-blue-500 animate-music-bar-3"></div>
      </div>
      <span className="text-xs opacity-75">Soft piano playing...</span>
    </div>
  );
};
