import React, { useState, useEffect } from 'react';

// Types
type Difficulty = 'easy' | 'medium' | 'hard' | null;
type Verdict = 'Strong Hire' | 'Hire' | 'Lean Hire' | 'No Hire';

interface Question {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  examples: string[];
}

interface EvaluationResult {
  score: number;
  verdict: Verdict;
  feedback: string;
}

// Gemini API Service
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || 'AIzaSyDHW0RuArvEuv78uawD0N3b_GHb33ZDIIk';

const callGeminiAPI = async (prompt: string): Promise<string> => {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );
    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
  } catch (error) {
    console.error('Gemini API Error:', error);
    return 'Error generating response';
  }
};

// Sample Questions Database
const questionsDB = {
  easy: [
    {
      id: 'easy1',
      title: 'Two Sum',
      difficulty: 'Easy',
      description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.',
      examples: [
        'Input: nums = [2,7,11,15], target = 9\nOutput: [0,1]\nExplanation: Because nums[0] + nums[1] == 9, we return [0, 1].',
        'Input: nums = [3,2,4], target = 6\nOutput: [1,2]',
        'Input: nums = [3,3], target = 6\nOutput: [0,1]'
      ]
    },
    {
      id: 'easy2',
      title: 'Valid Parentheses',
      difficulty: 'Easy',
      description: 'Given a string s containing just the characters \'(\', \')\', \'{\', \'}\', \'[\' and \']\', determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.',
      examples: [
        'Input: s = "()"\nOutput: true',
        'Input: s = "()[]{}"\nOutput: true',
        'Input: s = "(]"\nOutput: false'
      ]
    }
  ],
  medium: [
    {
      id: 'med1',
      title: 'Longest Substring Without Repeating Characters',
      difficulty: 'Medium',
      description: 'Given a string s, find the length of the longest substring without repeating characters.\n\nA substring is a contiguous non-empty sequence of characters within a string.',
      examples: [
        'Input: s = "abcabcbb"\nOutput: 3\nExplanation: The answer is "abc", with the length of 3.',
        'Input: s = "bbbbb"\nOutput: 1\nExplanation: The answer is "b", with the length of 1.',
        'Input: s = "pwwkew"\nOutput: 3\nExplanation: The answer is "wke", with the length of 3.'
      ]
    }
  ],
  hard: [
    {
      id: 'hard1',
      title: 'Median of Two Sorted Arrays',
      difficulty: 'Hard',
      description: 'Given two sorted arrays nums1 and nums2 of size m and n respectively, return the median of the two sorted arrays.\n\nThe overall run time complexity should be O(log (m+n)).',
      examples: [
        'Input: nums1 = [1,3], nums2 = [2]\nOutput: 2.00000\nExplanation: merged array = [1,2,3] and median is 2.',
        'Input: nums1 = [1,2], nums2 = [3,4]\nOutput: 2.50000\nExplanation: merged array = [1,2,3,4] and median is (2 + 3) / 2 = 2.5.'
      ]
    }
  ]
};

// SVG Icons Components
const ClockIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <polyline points="12 6 12 12 16 14"></polyline>
  </svg>
);

const LightbulbIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 18h6"></path>
    <path d="M10 22h4"></path>
    <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1.33.47 2.5 1.5 3.5A4.61 4.61 0 0 1 8.91 14"></path>
  </svg>
);

const SendIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13"></line>
    <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
  </svg>
);

const ArrowLeftIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12"></line>
    <polyline points="12 19 5 12 12 5"></polyline>
  </svg>
);

// Timer Popup Component
const TimerPopup: React.FC<{ message: string; onClose: () => void }> = ({ message, onClose }) => {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 50
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '24px',
        margin: '16px',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <div style={{ color: '#f97316' }}>
            <ClockIcon />
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: '600' }}>Time Alert</h3>
        </div>
        <p style={{ color: '#374151', marginBottom: '16px' }}>{message}</p>
        <button
          onClick={onClose}
          style={{
            width: '100%',
            backgroundColor: '#2563eb',
            color: 'white',
            padding: '8px',
            borderRadius: '4px',
            border: 'none',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500'
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
        >
          Continue
        </button>
      </div>
    </div>
  );
};

// Result Modal Component
const ResultModal: React.FC<{ result: EvaluationResult; onClose: () => void }> = ({ result, onClose }) => {
  const getVerdictColor = (verdict: Verdict) => {
    switch (verdict) {
      case 'Strong Hire': return '#16a34a';
      case 'Hire': return '#2563eb';
      case 'Lean Hire': return '#ca8a04';
      case 'No Hire': return '#dc2626';
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 50,
      padding: '16px'
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '24px',
        width: '100%',
        margin: '16px',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
        <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '16px' }}>Evaluation Results</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <p style={{ color: '#6b7280', marginBottom: '4px' }}>Score</p>
            <p style={{ fontSize: '36px', fontWeight: '700', color: '#2563eb' }}>{result.score}/100</p>
          </div>
          <div>
            <p style={{ color: '#6b7280', marginBottom: '4px' }}>Verdict</p>
            <p style={{ fontSize: '24px', fontWeight: '700', color: getVerdictColor(result.verdict) }}>
              {result.verdict}
            </p>
          </div>
          <div>
            <p style={{ color: '#6b7280', marginBottom: '8px' }}>Feedback</p>
            <div style={{
              backgroundColor: '#f9fafb',
              padding: '16px',
              borderRadius: '4px',
              whiteSpace: 'pre-wrap',
              fontSize: '14px'
            }}>
              {result.feedback}
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          style={{
            width: '100%',
            marginTop: '24px',
            backgroundColor: '#2563eb',
            color: 'white',
            padding: '12px',
            borderRadius: '4px',
            border: 'none',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: '600'
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
        >
          Start New Interview
        </button>
      </div>
    </div>
  );
};

// Difficulty Selector Component
const DifficultySelector: React.FC<{ onSelect: (difficulty: Difficulty) => void }> = ({ onSelect }) => {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(to bottom right, #eff6ff, #e0e7ff)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px'
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        padding: '32px',
        width: '100%'
      }}>
        <h1 style={{
          fontSize: '30px',
          fontWeight: '700',
          textAlign: 'center',
          marginBottom: '8px',
          color: '#1f2937'
        }}>
          DSA Interview Practice
        </h1>
        <p style={{
          textAlign: 'center',
          color: '#6b7280',
          marginBottom: '32px'
        }}>
          Select your difficulty level to begin
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <button
            onClick={() => onSelect('hard')}
            style={{
              width: '100%',
              backgroundColor: '#ef4444',
              color: 'white',
              padding: '24px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#dc2626';
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#ef4444';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <div style={{ fontSize: '24px', fontWeight: '700', marginBottom: '4px' }}>Hard</div>
            <div style={{ fontSize: '14px', opacity: 0.9 }}>1 LeetCode Hard + Follow-up</div>
          </button>
          <button
            onClick={() => onSelect('medium')}
            style={{
              width: '100%',
              backgroundColor: '#eab308',
              color: 'white',
              padding: '24px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#ca8a04';
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#eab308';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <div style={{ fontSize: '24px', fontWeight: '700', marginBottom: '4px' }}>Medium</div>
            <div style={{ fontSize: '14px', opacity: 0.9 }}>1 LeetCode Medium</div>
          </button>
          <button
            onClick={() => onSelect('easy')}
            style={{
              width: '100%',
              backgroundColor: '#22c55e',
              color: 'white',
              padding: '24px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#16a34a';
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#22c55e';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <div style={{ fontSize: '24px', fontWeight: '700', marginBottom: '4px' }}>Easy</div>
            <div style={{ fontSize: '14px', opacity: 0.9 }}>2 LeetCode Easy</div>
          </button>
        </div>
      </div>
    </div>
  );
};

// Coding Interface Component
const CodingInterface: React.FC<{
  difficulty: Difficulty;
  questions: Question[];
  onBack: () => void;
}> = ({ difficulty, questions, onBack }) => {
  const [code, setCode] = useState('');
  const [timeComplexity, setTimeComplexity] = useState('');
  const [spaceComplexity, setSpaceComplexity] = useState('');
  const [hintsUsed, setHintsUsed] = useState(0);
  const [currentHint, setCurrentHint] = useState('');
  const [loading, setLoading] = useState(false);
  const [timerPopup, setTimerPopup] = useState<string | null>(null);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [startTime] = useState(Date.now());

  const SESSION_DURATION = 45 * 60 * 1000;
  const STORAGE_KEY = `interview_session_${difficulty}`;

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setCode(data.code || '');
        setTimeComplexity(data.timeComplexity || '');
        setSpaceComplexity(data.spaceComplexity || '');
        setHintsUsed(data.hintsUsed || 0);
      } catch (e) {
        console.error('Error loading saved state:', e);
      }
    }
  }, [STORAGE_KEY]);

  useEffect(() => {
    const data = { code, timeComplexity, spaceComplexity, hintsUsed };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [code, timeComplexity, spaceComplexity, hintsUsed, STORAGE_KEY]);

  useEffect(() => {
    const checkTime = () => {
      const elapsed = Date.now() - startTime;
      const remaining = SESSION_DURATION - elapsed;

      if (remaining <= 60000 && remaining > 59000) {
        setTimerPopup('1 minute remaining!');
      } else if (remaining <= 300000 && remaining > 299000) {
        setTimerPopup('5 minutes remaining!');
      } else if (remaining <= 600000 && remaining > 599000) {
        setTimerPopup('10 minutes remaining!');
      } else if (remaining <= 1200000 && remaining > 1199000) {
        setTimerPopup('20 minutes remaining!');
      }
    };

    const interval = setInterval(checkTime, 1000);
    return () => clearInterval(interval);
  }, [startTime, SESSION_DURATION]);

  const getHint = async () => {
    setLoading(true);
    const hintLevel = hintsUsed === 0 ? 'subtle' : 'detailed';
    const prompt = `You are helping with this coding problem: ${questions[0].title}

Problem: ${questions[0].description}

Current code:
${code || 'No code written yet'}

Provide a ${hintLevel} hint to help solve this problem. ${hintLevel === 'subtle' ? 'Give a small nudge without revealing the solution.' : 'Give a more explicit hint about the approach.'}`;

    const hint = await callGeminiAPI(prompt);
    setCurrentHint(hint);
    setHintsUsed(prev => prev + 1);
    setLoading(false);
  };

  const evaluateCode = async () => {
    setLoading(true);
    const prompt = `Evaluate this coding solution:

Problem: ${questions[0].title}
${questions[0].description}

Solution Code:
${code}

Time Complexity: ${timeComplexity}
Space Complexity: ${spaceComplexity}
Hints Used: ${hintsUsed}

Provide evaluation in this exact format:
SCORE: [number 0-100]
CORRECTNESS: [analysis of solution correctness]
COMPLEXITY_ANALYSIS: [evaluation of stated complexities]
FEEDBACK: [detailed feedback]

Base score on correctness (0-100), then subtract 10 points for each hint used.`;

    const response = await callGeminiAPI(prompt);
    
    const scoreMatch = response.match(/SCORE:\s*(\d+)/i);
    let baseScore = scoreMatch ? parseInt(scoreMatch[1]) : 50;
    
    const finalScore = Math.max(0, baseScore - (hintsUsed * 10));
    
    let verdict: Verdict;
    if (finalScore >= 85) verdict = 'Strong Hire';
    else if (finalScore >= 70) verdict = 'Hire';
    else if (finalScore >= 50) verdict = 'Lean Hire';
    else verdict = 'No Hire';

    setResult({
      score: finalScore,
      verdict,
      feedback: response
    });
    setLoading(false);
  };

  const handleReset = () => {
    localStorage.removeItem(STORAGE_KEY);
    setResult(null);
    onBack();
  };

  if (result) {
    return <ResultModal result={result} onClose={handleReset} />;
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      {timerPopup && (
        <TimerPopup message={timerPopup} onClose={() => setTimerPopup(null)} />
      )}
      
      <div style={{
        backgroundColor: 'white',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        borderBottom: '1px solid #e5e7eb',
        position: 'sticky',
        top: 0,
        zIndex: 10
      }}>
        <div style={{
          margin: '0 auto',
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <button
            onClick={onBack}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              color: '#6b7280',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: '14px'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#1f2937'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#6b7280'}
          >
            <ArrowLeftIcon />
            <span>Back</span>
          </button>
          <h1 style={{ fontSize: '20px', fontWeight: '700', color: '#1f2937' }}>
            Interview Session - {difficulty?.toUpperCase()}
          </h1>
          <div style={{ width: '64px' }}></div>
        </div>
      </div>

      <div style={{margin: '0 auto', padding: '16px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '16px'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
            padding: '24px',
            height: 'fit-content'
          }}>
            <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px', color: '#1f2937' }}>
              {questions[0].title}
            </h2>
            <span style={{
              display: 'inline-block',
              padding: '4px 12px',
              backgroundColor: '#dbeafe',
              color: '#1e40af',
              borderRadius: '9999px',
              fontSize: '14px',
              marginBottom: '16px'
            }}>
              {questions[0].difficulty}
            </span>
            <div style={{ marginBottom: '16px' }}>
              <p style={{ color: '#374151', whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
                {questions[0].description}
              </p>
            </div>
            {questions[0].examples.length > 0 && (
              <div style={{ marginBottom: '16px' }}>
                <h3 style={{ fontWeight: '600', marginBottom: '8px' }}>Examples:</h3>
                {questions[0].examples.map((ex, i) => (
                  <pre key={i} style={{
                    backgroundColor: '#f9fafb',
                    padding: '12px',
                    borderRadius: '4px',
                    fontSize: '14px',
                    marginBottom: '8px',
                    overflowX: 'auto',
                    fontFamily: 'monospace'
                  }}>
                    {ex}
                  </pre>
                ))}
              </div>
            )}
            <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '16px' }}>
              <button
                onClick={getHint}
                disabled={loading}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: '#eab308',
                  color: 'white',
                  padding: '8px 16px',
                  borderRadius: '4px',
                  border: 'none',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.5 : 1,
                  fontSize: '14px',
                  fontWeight: '500'
                }}
                onMouseEnter={(e) => !loading && (e.currentTarget.style.backgroundColor = '#ca8a04')}
                onMouseLeave={(e) => !loading && (e.currentTarget.style.backgroundColor = '#eab308')}
              >
                <LightbulbIcon />
                Get Hint {hintsUsed > 0 && `(${hintsUsed} used)`}
              </button>
              {currentHint && (
                <div style={{
                  marginTop: '12px',
                  padding: '12px',
                  backgroundColor: '#fef3c7',
                  border: '1px solid #fde047',
                  borderRadius: '4px',
                  fontSize: '14px',
                  color: '#78350f'
                }}>
                  {currentHint}
                </div>
              )}
            </div>
          </div>

          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
            padding: '24px'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '12px' }}>Your Solution</h3>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              style={{
                width: '100%',
                height: '384px',
                padding: '16px',
                border: '1px solid #d1d5db',
                borderRadius: '4px',
                fontFamily: 'monospace',
                fontSize: '14px',
                resize: 'none'
              }}
              placeholder="Write your solution here..."
              onFocus={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
              onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
            />
            
            <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px', color: '#374151' }}>
                  Space Complexity
                </label>
                <input
                  type="text"
                  value={spaceComplexity}
                  onChange={(e) => setSpaceComplexity(e.target.value)}
                  placeholder="e.g., O(1)"
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px',
                    fontSize: '14px'
                  }}
                  onFocus={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
                />
              </div>
              <button
                onClick={evaluateCode}
                disabled={loading || !code}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  backgroundColor: '#2563eb',
                  color: 'white',
                  padding: '12px',
                  borderRadius: '4px',
                  border: 'none',
                  cursor: (loading || !code) ? 'not-allowed' : 'pointer',
                  fontSize: '16px',
                  fontWeight: '600',
                  opacity: (loading || !code) ? 0.5 : 1
                }}
                onMouseEnter={(e) => !loading && code && (e.currentTarget.style.backgroundColor = '#1d4ed8')}
                onMouseLeave={(e) => !loading && code && (e.currentTarget.style.backgroundColor = '#2563eb')}
              >
                <SendIcon />
                {loading ? 'Evaluating...' : 'Submit Solution'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main App Component
export default function App() {
  const [difficulty, setDifficulty] = useState<Difficulty>(null);
  const [questions, setQuestions] = useState<Question[]>([]);

  const handleDifficultySelect = (selected: Difficulty) => {
    if (!selected) return;
    
    let selectedQuestions: Question[] = [];
    if (selected === 'easy') {
      selectedQuestions = questionsDB.easy;
    } else if (selected === 'medium') {
      selectedQuestions = questionsDB.medium;
    } else if (selected === 'hard') {
      selectedQuestions = questionsDB.hard;
    }
    
    setQuestions(selectedQuestions);
    setDifficulty(selected);
  };

  const handleBack = () => {
    setDifficulty(null);
    setQuestions([]);
  };

  if (!difficulty) {
    return <DifficultySelector onSelect={handleDifficultySelect} />;
  }

  return <CodingInterface difficulty={difficulty} questions={questions} onBack={handleBack} />;
}