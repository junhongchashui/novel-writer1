import React from 'react';
import './StreamingText.css';

interface StreamingTextProps {
  text: string;
}

export const StreamingText: React.FC<StreamingTextProps> = ({ text }) => {
  if (!text) return null;

  return (
    <div className="streaming-text-container">
      {text}
      <span className="streaming-cursor" />
    </div>
  );
};
