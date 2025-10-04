import React, { useState } from 'react';
import type { Difficulty, PracticeMode } from '../types/types';
import './DifficultySelector.css';

interface DifficultySelectorProps {
  onSelect: (difficulty: Difficulty, mode: PracticeMode) => void;
}

const DifficultySelector: React.FC<DifficultySelectorProps> = ({ onSelect }) => {
  const [selectedMode, setSelectedMode] = useState<PracticeMode>('dsa');

  const handleDifficultySelect = (difficulty: Difficulty) => {
    onSelect(difficulty, selectedMode);
  };

  return (
    <div className="difficulty-container">
      <div className="difficulty-card">
        <h1 className="difficulty-title">Interview Practice Platform</h1>
        <p className="difficulty-subtitle">Choose your practice mode and difficulty level</p>
        
        <div className="mode-selector">
          <button
            className={`mode-btn ${selectedMode === 'dsa' ? 'mode-btn-active' : ''}`}
            onClick={() => setSelectedMode('dsa')}
          >
            <span className="mode-icon">💻</span>
            <span className="mode-label">DSA</span>
          </button>
          <button
            className={`mode-btn ${selectedMode === 'lld' ? 'mode-btn-active' : ''}`}
            onClick={() => setSelectedMode('lld')}
          >
            <span className="mode-icon">🏗️</span>
            <span className="mode-label">LLD</span>
          </button>
        </div>

        <div className="difficulty-buttons">
          <button 
            onClick={() => handleDifficultySelect('hard')} 
            className="difficulty-btn difficulty-btn-hard"
          >
            <div className="difficulty-badge">Hard</div>
            <div className="difficulty-description">
              {selectedMode === 'dsa' 
                ? '1 LeetCode Hard + Follow-up' 
                : 'Complex System Design (e.g., Uber, Netflix)'}
            </div>
          </button>
          
          <button 
            onClick={() => handleDifficultySelect('medium')} 
            className="difficulty-btn difficulty-btn-medium"
          >
            <div className="difficulty-badge">Medium</div>
            <div className="difficulty-description">
              {selectedMode === 'dsa' 
                ? '1 LeetCode Medium' 
                : 'Moderate System Design (e.g., Parking Lot, Library)'}
            </div>
          </button>
          
          <button 
            onClick={() => handleDifficultySelect('easy')} 
            className="difficulty-btn difficulty-btn-easy"
          >
            <div className="difficulty-badge">Easy</div>
            <div className="difficulty-description">
              {selectedMode === 'dsa' 
                ? '2 LeetCode Easy' 
                : 'Simple System Design (e.g., Stack, Queue)'}
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DifficultySelector;
