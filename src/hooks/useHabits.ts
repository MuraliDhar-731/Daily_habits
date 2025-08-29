import { useEffect, useState, useCallback } from 'react';
import type { Habit, HabitLog } from '../models';
import { initDb, listHabits, getLogsForHabit, toggleToday, computeCurrentStreak } from '../db';
import { todayISO } from '../utils/dates';

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listHabits();
      setHabits(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    initDb();
    refresh();
  }, [refresh]);

  const toggle = async (habitId: string) => {
    await toggleToday(habitId, todayISO());
    await refresh();
  };

  return { habits, loading, refresh, toggle };
}

export async function streakForHabit(habitId: string) {
  const logs: HabitLog[] = await getLogsForHabit(habitId);
  return computeCurrentStreak(logs, todayISO());
}
