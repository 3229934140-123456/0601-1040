export interface Player {
  id: string;
  nickname: string;
  avatar: string;
  targetIndustry: string;
  experienceYears: number;
  difficulty: "easy" | "medium" | "hard";
  totalScore: number;
  completedRounds: number;
  createdAt: string;
}

export interface Interviewer {
  id: string;
  name: string;
  personality: string;
  avatar: string;
  description: string;
  unlocked: boolean;
  style: "friendly" | "strict" | "technical" | "stress";
  unlockCondition?: string;
}

export interface Job {
  id: string;
  title: string;
  industry: string;
  description: string;
  difficulty: number;
  interviewerId: string;
  unlocked: boolean;
  questionCount: number;
}

export type QuestionType = "behavioral" | "technical" | "situational" | "stress";

export interface Question {
  id: string;
  jobId: string;
  content: string;
  type: QuestionType;
  keywords: string[];
  timeLimit: number;
  starTemplate?: {
    situation: string;
    task: string;
    action: string;
    result: string;
  };
  followUps?: string[];
}

export interface Answer {
  id: string;
  sessionId: string;
  questionId: string;
  questionContent: string;
  content: string;
  duration: number;
  hitKeywords: string[];
  logicScore: number;
  expressionScore: number;
  contentScore: number;
  aiFeedback: string;
  isFavorite: boolean;
  audioData?: number[];
  audioBlob?: string;
  improvedAnswer?: string;
  createdAt: string;
}

export interface Session {
  id: string;
  playerId: string;
  jobId: string;
  jobTitle: string;
  interviewerName: string;
  interviewerAvatar: string;
  startTime: string;
  endTime?: string;
  totalScore: number;
  answers: Answer[];
  followUpAnswers: Answer[];
  scoreHistory: { round: number; score: number }[];
  source: "normal" | "warehouse-practice";
  sourceQuestionId?: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
  progress: number;
  target: number;
}

export interface DailyTraining {
  date: string;
  completed: boolean;
  questionsCount: number;
  targetCount: number;
}

export interface TrainingStore {
  dailyTrainings: Record<string, DailyTraining>;
  streak: number;
  lastActiveDate: string | null;
  updateDailyTraining: (date: string, patch: Partial<DailyTraining>) => void;
  incrementStreak: () => void;
  resetStreak: () => void;
  getTodayTraining: () => DailyTraining | null;
}

export interface GameState {
  currentJob: Job | null;
  currentQuestion: Question | null;
  currentAnswers: Answer[];
  currentSession: Session | null;
  isRecording: boolean;
  timeRemaining: number;
  questionIndex: number;
  phase: "idle" | "thinking" | "answering" | "followup" | "review";
}

export type Industry = "互联网" | "金融" | "制造业" | "咨询" | "医疗" | "教育";
