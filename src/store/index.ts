import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Player, GameState, Answer, Achievement, Session } from "@/types";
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
  unlockAchievement: (id: string) => void;
  toggleFavorite: (answer: Answer) => void;
  updateAchievementProgress: (id: string, progress: number) => void;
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
              favorites: state.favorites.map((f) =>
                f.id === answer.id ? { ...f, isFavorite: !f.isFavorite } : f
              ),
            };
          }
          return { favorites: [...state.favorites, { ...answer, isFavorite: true }] };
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
      clearHistory: () => set({ sessions: [] }),
    }),
    { name: "history-store" }
  )
);
