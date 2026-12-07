import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { DailyEntry, User } from './types';
import { DEMO_USER, demoEntries, todayISO } from './demoData';
import React from 'react';

const STORAGE_KEY = 'bodyverse360:v1';

interface StoreState {
  user: User;
  entries: DailyEntry[];
}

interface StoreValue extends StoreState {
  isDemo: boolean;
  getEntry: (date: string) => DailyEntry | undefined;
  saveEntry: (entry: DailyEntry) => void;
  deleteEntry: (id: string) => void;
  resetDemo: () => void;
  clearAll: () => void;
}

function loadState(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoreState;
      if (parsed && Array.isArray(parsed.entries) && parsed.user) {
        return parsed;
      }
    }
  } catch {
    // fall through to demo seed
  }
  return { user: DEMO_USER, entries: demoEntries() };
}

function persist(state: StoreState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage unavailable (private mode) — app still works in-memory
  }
}

const StoreContext = createContext<StoreValue | null>(null);

export function emptyEntry(date: string = todayISO()): DailyEntry {
  return {
    id: `e-${Date.now()}`,
    date,
    sleepHours: 7,
    sleepQuality: 3,
    bedtime: '23:00',
    wakeTime: '07:00',
    meals: [],
    proteinEstimate: 60,
    fibreEstimate: 18,
    nutritionQuality: 3,
    waterLitres: 1.5,
    waterGoal: 2.5,
    exerciseMinutes: 0,
    exerciseType: 'Walking',
    exerciseIntensity: 'low',
    sedentaryHours: 8,
    stressLevel: 3,
    mood: 3,
    relaxationMinutes: 0,
    relaxationActivities: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoreState>(loadState);

  useEffect(() => {
    persist(state);
  }, [state]);

  const getEntry = useCallback(
    (date: string) => state.entries.find((e) => e.date === date),
    [state.entries]
  );

  const saveEntry = useCallback((entry: DailyEntry) => {
    setState((prev) => {
      const existing = prev.entries.find((e) => e.date === entry.date);
      const updated: DailyEntry = {
        ...entry,
        updatedAt: new Date().toISOString(),
        id: existing ? existing.id : entry.id,
      };
      const entries = existing
        ? prev.entries.map((e) => (e.date === entry.date ? updated : e))
        : [...prev.entries, updated];
      return { ...prev, entries: entries.sort((a, b) => (a.date < b.date ? 1 : -1)) };
    });
  }, []);

  const deleteEntry = useCallback((id: string) => {
    setState((prev) => ({ ...prev, entries: prev.entries.filter((e) => e.id !== id) }));
  }, []);

  const resetDemo = useCallback(() => {
    setState({ user: { ...DEMO_USER, isDemo: true }, entries: demoEntries() });
  }, []);

  const clearAll = useCallback(() => {
    setState((prev) => ({ ...prev, entries: [] }));
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      ...state,
      isDemo: !!state.user.isDemo,
      getEntry,
      saveEntry,
      deleteEntry,
      resetDemo,
      clearAll,
    }),
    [state, getEntry, saveEntry, deleteEntry, resetDemo, clearAll]
  );

  return React.createElement(StoreContext.Provider, { value }, children);
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
