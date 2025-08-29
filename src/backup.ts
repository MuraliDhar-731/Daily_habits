import { supabase } from './supabase';
import type { Habit, HabitLog } from './models';
import { getAllHabitsAndLogs } from './db';

/**
 * Creates/updates rows in Supabase tables: habits, habit_logs.
 * Expects Supabase tables with matching column names.
 */
export async function backupUpload() {
  const { habits, logs } = await getAllHabitsAndLogs();
  if (!supabase) throw new Error('Supabase not configured');

  // upsert habits
  const { error: hErr } = await supabase.from('habits').upsert(habits, { onConflict: 'id' });
  if (hErr) throw hErr;

  // upsert logs
  const { error: lErr } = await supabase.from('habit_logs').upsert(logs, { onConflict: 'id' });
  if (lErr) throw lErr;

  return { habits: habits.length, logs: logs.length };
}

/**
 * Downloads all rows from Supabase and returns them (you could merge locally if needed).
 */
export async function backupDownload(): Promise<{ habits: Habit[]; logs: HabitLog[] }> {
  if (!supabase) throw new Error('Supabase not configured');
  const { data: habits, error: hErr } = await supabase.from('habits').select('*');
  if (hErr) throw hErr;
  const { data: logs, error: lErr } = await supabase.from('habit_logs').select('*');
  if (lErr) throw lErr;
  return { habits: (habits ?? []) as Habit[], logs: (logs ?? []) as HabitLog[] };
}
