/**
 * BreathingCircle component - animated breathing visualization for reflection mode
 */
import React from 'react';

export const BreathingCircle: React.FC = () => {
  return (
    <div className="flex items-center justify-center mb-8">
      <div className="relative">
        {/* Outer ring */}
        <div className="absolute inset-0 breathing-circle-outer"></div>
        
        {/* Middle ring */}
        <div className="absolute inset-0 breathing-circle-middle"></div>
        
        {/* Inner circle */}
        <div className="breathing-circle-inner"></div>
      </div>
    </div>
  );
};
