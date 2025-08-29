export type Schedule = 'DAILY';

export type Habit = {
  id: string;
  name: string;
  icon?: string;   // e.g., "🔥" or "💧"
  color?: string;  // e.g., "#4f46e5"
  schedule: Schedule;
  reminderTime?: string | null; // "07:30"
  goalPerDay?: number; // e.g., 8 glasses of water
  notificationId?: string | null; // for canceling notifications
  createdAt: string;
  archivedAt?: string | null;
};

export type HabitLog = {
  id: string;
  habitId: string;
  date: string;       // YYYY-MM-DD
  completed: number;  // 0/1 (derived when count>=goalPerDay)
  count?: number;      // how many times done today (for multi-count) or count when goalPerDay > 1
  createdAt: string;
};
