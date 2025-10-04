export type Difficulty = 'easy' | 'medium' | 'hard' | null;
export type Verdict = 'Strong Hire' | 'Hire' | 'Lean Hire' | 'No Hire';

export interface Question {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  examples: string[];
}

export interface EvaluationResult {
  score: number;
  verdict: Verdict;
  feedback: string;
}

export type PracticeMode = 'dsa' | 'lld';

