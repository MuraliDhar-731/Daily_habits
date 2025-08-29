import * as SQLite from 'expo-sqlite';
import { v4 as uuid } from 'uuid';
import { DateTime } from 'luxon';
import type { Habit, HabitLog } from './models';

const db = (SQLite as any).openDatabaseSync?.('habits.db') ?? SQLite.openDatabase('habits.db');

export function initDb() {
  migrateDb();

  db.transaction((tx: any) => {
    tx.executeSql(`
      CREATE TABLE IF NOT EXISTS habits(
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        icon TEXT,
        color TEXT,
        schedule TEXT NOT NULL,
        goalPerDay INTEGER
        reminderTime TEXT,
        notificationId TEXT,
        createdAt TEXT NOT NULL,
        archivedAt TEXT,
        goalPerDay INTEGER
      );
    `);
    tx.executeSql(`
      CREATE TABLE IF NOT EXISTS habit_logs(
        id TEXT PRIMARY KEY NOT NULL,
        habitId TEXT NOT NULL,
        date TEXT NOT NULL,
        completed INTEGER NOT NULL,
        createdAt TEXT NOT NULL,
        UNIQUE(habitId, date),
        count INTEGER
      );
    `);
  });
}

export function listHabits(): Promise<Habit[]> {
  return new Promise((resolve, reject) => {
    db.transaction((tx: any) => {
      tx.executeSql(
        `SELECT * FROM habits WHERE archivedAt IS NULL ORDER BY createdAt DESC`,
        [],
        (_: any, { rows }: any) => resolve(rows._array as Habit[]),
        (_: any, err: any) => { reject(err); return false; }
      );
    });
  });
}

function migrateDb() {
  // Add new columns if they don't exist
  db.transaction((tx: any) => {
    // habits.goalPerDay
    try { tx.executeSql(`ALTER TABLE habits ADD COLUMN goalPerDay INTEGER`); } catch {}
    // habit_logs.count
    try { tx.executeSql(`ALTER TABLE habit_logs ADD COLUMN count INTEGER`); } catch {}
  });
}

export function createHabit(
  input: Omit<Habit, 'id' | 'createdAt' | 'notificationId' | 'archivedAt'>
): Promise<Habit> {
  const id = uuid();
  const createdAt = new Date().toISOString();
  return new Promise((resolve, reject) => {
    db.transaction((tx: any) => {
      tx.executeSql(
        `INSERT INTO habits (id, name, icon, color, schedule, reminderTime, notificationId, createdAt, archivedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
        [id, input.name, input.icon ?? null, input.color ?? null, input.schedule, input.reminderTime ?? null, null, createdAt, (input as any).goalPerDay ?? null],
        () => resolve({ id, notificationId: null, archivedAt: null, createdAt, ...input } as Habit),
        (_: any, err: any) => { reject(err); return false; }
      );
    });
  });
}

function migrateDb() {
  // Add new columns if they don't exist
  db.transaction((tx: any) => {
    // habits.goalPerDay
    try { tx.executeSql(`ALTER TABLE habits ADD COLUMN goalPerDay INTEGER`); } catch {}
    // habit_logs.count
    try { tx.executeSql(`ALTER TABLE habit_logs ADD COLUMN count INTEGER`); } catch {}
  });
}

export function saveNotificationId(habitId: string, notificationId: string | null) {
  db.transaction((tx: any) => {
    tx.executeSql(`UPDATE habits SET notificationId=? WHERE id=?`, [notificationId, habitId]);
  });
}

export function archiveHabit(habitId: string) {
  db.transaction((tx: any) => {
    tx.executeSql(`UPDATE habits SET archivedAt=? WHERE id=?`, [new Date().toISOString(), habitId]);
  });
}

export function getLogsForHabit(habitId: string): Promise<HabitLog[]> {
  return new Promise((resolve, reject) => {
    db.transaction((tx: any) => {
      tx.executeSql(
        `SELECT * FROM habit_logs WHERE habitId=? ORDER BY date DESC`,
        [habitId],
        (_: any, { rows }: any) => resolve(rows._array as HabitLog[]),
        (_: any, err: any) => { reject(err); return false; }
      );
    });
  });
}

function migrateDb() {
  // Add new columns if they don't exist
  db.transaction((tx: any) => {
    // habits.goalPerDay
    try { tx.executeSql(`ALTER TABLE habits ADD COLUMN goalPerDay INTEGER`); } catch {}
    // habit_logs.count
    try { tx.executeSql(`ALTER TABLE habit_logs ADD COLUMN count INTEGER`); } catch {}
  });
}

export function toggleToday(habitId: string, isoDate: string): Promise<boolean> {
  return new Promise((resolve, reject) => {
    db.transaction((tx: any) => {
      tx.executeSql(
        `SELECT id, completed FROM habit_logs WHERE habitId=? AND date=?`,
        [habitId, isoDate],
        (_: any, { rows }: any) => {
          if (rows.length > 0) {
            const { id, completed } = rows.item(0);
            const newVal = completed ? 0 : 1;
            tx.executeSql(`UPDATE habit_logs SET completed=? WHERE id=?`, [newVal, id]);
            resolve(!!newVal);
          } else {
            const id = uuid();
            const createdAt = new Date().toISOString();
            tx.executeSql(
              `INSERT INTO habit_logs (id, habitId, date, completed, createdAt) VALUES (?, ?, ?, ?, ?)`,
              [id, habitId, isoDate, 1, createdAt]
            );
            resolve(true);
          }
        },
        (_: any, err: any) => { reject(err); return false; }
      );
    });
  });
}

function migrateDb() {
  // Add new columns if they don't exist
  db.transaction((tx: any) => {
    // habits.goalPerDay
    try { tx.executeSql(`ALTER TABLE habits ADD COLUMN goalPerDay INTEGER`); } catch {}
    // habit_logs.count
    try { tx.executeSql(`ALTER TABLE habit_logs ADD COLUMN count INTEGER`); } catch {}
  });
}


export function getAllHabitsAndLogs(): Promise<{ habits: Habit[]; logs: HabitLog[] }> {
  return new Promise((resolve, reject) => {
    db.transaction((tx: any) => {
      tx.executeSql(`SELECT * FROM habits`, [], (_: any, hr: any) => {
        const habits = hr.rows._array as Habit[];
        tx.executeSql(`SELECT * FROM habit_logs`, [], (_2: any, lr: any) => {
          const logs = lr.rows._array as HabitLog[];
          resolve({ habits, logs });
        }, (_e2: any, err2: any) => { reject(err2); return false; });
      }, (_e: any, err: any) => { reject(err); return false; });
    });
  });
}

// Utility: compute current streak from logs (dates with completed=1)
export function computeCurrentStreak(logs: HabitLog[], todayISO: string): number {
  const done = new Set(
    logs.filter(l => l.completed === 1).map(l => l.date)
  );
  let streak = 0;
  let cursor = DateTime.fromISO(todayISO);
  while (done.has(cursor.toISODate())) {
    streak += 1;
    cursor = cursor.minus({ days: 1 });
  }
  return streak;
}


export function incrementToday(habitId: string, isoDate: string, goal: number = 1): Promise<number> {
  return new Promise((resolve, reject) => {
    db.transaction((tx: any) => {
      tx.executeSql(
        `SELECT id, count, completed FROM habit_logs WHERE habitId=? AND date=?`,
        [habitId, isoDate],
        (_: any, { rows }: any) => {
          if (rows.length > 0) {
            const { id, count = 0 } = rows.item(0);
            const newCount = (count || 0) + 1;
            const completed = newCount >= goal ? 1 : 0;
            tx.executeSql(`UPDATE habit_logs SET count=?, completed=? WHERE id=?`, [newCount, completed, id]);
            resolve(newCount);
          } else {
            const id = uuid();
            const createdAt = new Date().toISOString();
            const newCount = 1;
            const completed = newCount >= goal ? 1 : 0;
            tx.executeSql(
              `INSERT INTO habit_logs (id, habitId, date, completed, createdAt, count) VALUES (?, ?, ?, ?, ?, ?)`,
              [id, habitId, isoDate, completed, createdAt, newCount]
            );
            resolve(newCount);
          }
        },
        (_: any, err: any) => { reject(err); return false; }
      );
    });
  });
}

export function decrementToday(habitId: string, isoDate: string, goal: number = 1): Promise<number> {
  return new Promise((resolve, reject) => {
    db.transaction((tx: any) => {
      tx.executeSql(
        `SELECT id, count FROM habit_logs WHERE habitId=? AND date=?`,
        [habitId, isoDate],
        (_: any, { rows }: any) => {
          if (rows.length > 0) {
            const { id, count = 0 } = rows.item(0);
            const newCount = Math.max(0, (count || 0) - 1);
            const completed = newCount >= goal ? 1 : 0;
            tx.executeSql(`UPDATE habit_logs SET count=?, completed=? WHERE id=?`, [newCount, completed, id]);
            resolve(newCount);
          } else {
            resolve(0);
          }
        },
        (_: any, err: any) => { reject(err); return false; }
      );
    });
  });
}
