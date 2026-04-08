import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type MoodType = 'urge' | 'win' | 'difficult' | 'neutral';

export interface JournalEntry {
  id: string;
  content: string;
  mood: MoodType;
  createdAt: string; // ISO string
}

export interface Goal {
  id: string;
  title: string;
  amount: number;
  completed: boolean;
  createdAt: string;
}

interface AppState {
  _hasHydrated: boolean;
  isOnboarded: boolean;
  userName: string;
  lastBetDate: string | null; // YYYY-MM-DD
  avgMonthlyLoss: number;     // PLN
  journal: JournalEntry[];
  goals: Goal[];

  setHasHydrated: (v: boolean) => void;
  completeOnboarding: (name: string, lastBetDate: string, avgMonthlyLoss: number) => void;
  addJournalEntry: (content: string, mood: MoodType) => void;
  deleteJournalEntry: (id: string) => void;
  addGoal: (title: string, amount: number) => void;
  toggleGoal: (id: string) => void;
  deleteGoal: (id: string) => void;
  setLastBetDate: (date: string) => void;
  resetProgress: (newDate: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      _hasHydrated: false,
      isOnboarded: false,
      userName: '',
      lastBetDate: null,
      avgMonthlyLoss: 0,
      journal: [],
      goals: [],

      setHasHydrated: (v) => set({ _hasHydrated: v }),

      completeOnboarding: (name, lastBetDate, avgMonthlyLoss) =>
        set({ isOnboarded: true, userName: name, lastBetDate, avgMonthlyLoss }),

      addJournalEntry: (content, mood) =>
        set((state) => ({
          journal: [
            {
              id: Date.now().toString(),
              content,
              mood,
              createdAt: new Date().toISOString(),
            },
            ...state.journal,
          ],
        })),

      deleteJournalEntry: (id) =>
        set((state) => ({ journal: state.journal.filter((e) => e.id !== id) })),

      addGoal: (title, amount) =>
        set((state) => ({
          goals: [
            ...state.goals,
            {
              id: Date.now().toString(),
              title,
              amount,
              completed: false,
              createdAt: new Date().toISOString(),
            },
          ],
        })),

      toggleGoal: (id) =>
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id === id ? { ...g, completed: !g.completed } : g
          ),
        })),

      deleteGoal: (id) =>
        set((state) => ({ goals: state.goals.filter((g) => g.id !== id) })),

      setLastBetDate: (date) => set({ lastBetDate: date }),

      resetProgress: (newDate) =>
        set({ lastBetDate: newDate }),
    }),
    {
      name: 'app-storage',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

// Helpers
export function getDaysSince(dateStr: string | null): number {
  if (!dateStr) return 0;
  const start = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - start.getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

export function getTotalSaved(days: number, avgMonthlyLoss: number): number {
  return Math.round((days * avgMonthlyLoss) / 30);
}
