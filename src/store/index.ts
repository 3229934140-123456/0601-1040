import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Player, GameState, Answer, Achievement, Session, TrainingStore, DailyTraining } from "@/types";
import { mockAchievements } from "@/data/mockData";

interface PlayerStore {
  player: Player | null;
  setPlayer: (player: Player) => void;
  updatePlayer: (patch: Partial<Player>) => void;
  clearPlayer: () => void;
}

interface GameStore extends GameState {
  setCurrentJob: (job: GameState["currentJob"]) => void;
  setCurrentQuestion: (q: GameState["currentQuestion"]) => void;
  addAnswer: (answer: Answer) => void;
  setCurrentAnswers: (answers: Answer[]) => void;
  setIsRecording: (v: boolean) => void;
  setTimeRemaining: (t: number) => void;
  setQuestionIndex: (i: number) => void;
  setPhase: (p: GameState["phase"]) => void;
  setCurrentSession: (s: Session | null) => void;
  resetGame: () => void;
}

interface AchievementStore {
  achievements: Achievement[];
  favorites: Answer[];
  exampleFavorites: string[];
  unlockAchievement: (id: string) => void;
  toggleFavorite: (answer: Answer) => void;
  toggleExampleFavorite: (exampleId: string) => void;
  updateAchievementProgress: (id: string, progress: number) => void;
  incrementAchievementProgress: (id: string, increment?: number) => void;
}

interface PrivacyStore {
  saveRecordings: boolean;
  saveAnswers: boolean;
  shareStatistics: boolean;
  setSaveRecordings: (v: boolean) => void;
  setSaveAnswers: (v: boolean) => void;
  setShareStatistics: (v: boolean) => void;
}

interface HistoryStore {
  sessions: Session[];
  addSession: (session: Session) => void;
  updateSession: (sessionId: string, patch: Partial<Session>) => void;
  clearHistory: () => void;
}

export const usePlayerStore = create<PlayerStore>()(
  persist(
    (set) => ({
      player: null,
      setPlayer: (player) => set({ player }),
      updatePlayer: (patch) =>
        set((state) => ({
          player: state.player ? { ...state.player, ...patch } : null,
        })),
      clearPlayer: () => set({ player: null }),
    }),
    { name: "player-store" }
  )
);

export const useGameStore = create<GameStore>()((set) => ({
  currentJob: null,
  currentQuestion: null,
  currentAnswers: [],
  currentSession: null,
  isRecording: false,
  timeRemaining: 0,
  questionIndex: 0,
  phase: "idle",
  setCurrentJob: (job) => set({ currentJob: job }),
  setCurrentQuestion: (q) => set({ currentQuestion: q }),
  addAnswer: (answer) =>
    set((state) => ({ currentAnswers: [...state.currentAnswers, answer] })),
  setCurrentAnswers: (answers) => set({ currentAnswers: answers }),
  setIsRecording: (v) => set({ isRecording: v }),
  setTimeRemaining: (t) => set({ timeRemaining: t }),
  setQuestionIndex: (i) => set({ questionIndex: i }),
  setPhase: (p) => set({ phase: p }),
  setCurrentSession: (s) => set({ currentSession: s }),
  resetGame: () =>
    set({
      currentJob: null,
      currentQuestion: null,
      currentAnswers: [],
      currentSession: null,
      isRecording: false,
      timeRemaining: 0,
      questionIndex: 0,
      phase: "idle",
    }),
}));

export const useAchievementStore = create<AchievementStore>()(
  persist(
    (set) => ({
      achievements: mockAchievements,
      favorites: [],
      exampleFavorites: [],
      unlockAchievement: (id) =>
        set((state) => ({
          achievements: state.achievements.map((a) =>
            a.id === id ? { ...a, unlocked: true, unlockedAt: new Date().toISOString() } : a
          ),
        })),
      toggleFavorite: (answer) =>
        set((state) => {
          const exists = state.favorites.find((f) => f.id === answer.id);
          if (exists) {
            return {
              favorites: state.favorites.filter((f) => f.id !== answer.id),
            };
          }
          return { favorites: [...state.favorites, { ...answer, isFavorite: true }] };
        }),
      toggleExampleFavorite: (exampleId) =>
        set((state) => {
          const exists = state.exampleFavorites.includes(exampleId);
          if (exists) {
            return {
              exampleFavorites: state.exampleFavorites.filter((id) => id !== exampleId),
            };
          }
          return { exampleFavorites: [...state.exampleFavorites, exampleId] };
        }),
      updateAchievementProgress: (id, progress) =>
        set((state) => ({
          achievements: state.achievements.map((a) => {
            if (a.id !== id) return a;
            const newProgress = Math.min(progress, a.target);
            return {
              ...a,
              progress: newProgress,
              unlocked: newProgress >= a.target ? true : a.unlocked,
              unlockedAt:
                newProgress >= a.target && !a.unlocked
                  ? new Date().toISOString()
                  : a.unlockedAt,
            };
          }),
        })),
      incrementAchievementProgress: (id, increment = 1) =>
        set((state) => ({
          achievements: state.achievements.map((a) => {
            if (a.id !== id) return a;
            const newProgress = Math.min(a.progress + increment, a.target);
            return {
              ...a,
              progress: newProgress,
              unlocked: newProgress >= a.target ? true : a.unlocked,
              unlockedAt:
                newProgress >= a.target && !a.unlocked
                  ? new Date().toISOString()
                  : a.unlockedAt,
            };
          }),
        })),
    }),
    { name: "achievement-store" }
  )
);

export const usePrivacyStore = create<PrivacyStore>()(
  persist(
    (set) => ({
      saveRecordings: true,
      saveAnswers: true,
      shareStatistics: false,
      setSaveRecordings: (v) => set({ saveRecordings: v }),
      setSaveAnswers: (v) => set({ saveAnswers: v }),
      setShareStatistics: (v) => set({ shareStatistics: v }),
    }),
    { name: "privacy-store" }
  )
);

export const useHistoryStore = create<HistoryStore>()(
  persist(
    (set) => ({
      sessions: [],
      addSession: (session) =>
        set((state) => ({ sessions: [session, ...state.sessions] })),
      updateSession: (sessionId, patch) =>
        set((state) => ({
          sessions: state.sessions.map((s) =>
            s.id === sessionId ? { ...s, ...patch } : s
          ),
        })),
      clearHistory: () => set({ sessions: [] }),
    }),
    { name: "history-store" }
  )
);

export const useTrainingStore = create<TrainingStore>()(
  persist(
    (set, get) => ({
      dailyTrainings: {},
      streak: 0,
      lastActiveDate: null,

      updateDailyTraining: (date, patch) =>
        set((state) => {
          const existing = state.dailyTrainings[date] || {
            date,
            completed: false,
            questionsCount: 0,
            targetCount: 3,
          };
          const updated = { ...existing, ...patch };
          if (updated.questionsCount >= updated.targetCount) {
            updated.completed = true;
          }
          return {
            dailyTrainings: {
              ...state.dailyTrainings,
              [date]: updated,
            },
          };
        }),

      incrementStreak: () =>
        set((state) => ({
          streak: state.streak + 1,
          lastActiveDate: new Date().toISOString().split("T")[0],
        })),

      resetStreak: () => set({ streak: 0 }),

      getTodayTraining: () => {
        const today = new Date().toISOString().split("T")[0];
        const state = get();
        return (
          state.dailyTrainings[today] || {
            date: today,
            completed: false,
            questionsCount: 0,
            targetCount: 3,
          }
        );
      },
    }),
    { name: "training-store" }
  )
);
