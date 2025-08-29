import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { getAllHabitsAndLogs } from './db';

function csvEscape(value: any): string {
  if (value === null || value === undefined) return '';
  const s = String(value);
  if (/[",\n]/.test(s)) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

export async function exportAllDataToCSV(): Promise<string> {
  const { habits, logs } = await getAllHabitsAndLogs();
  const lines: string[] = [];

  lines.push('## Habits');
  lines.push('id,name,icon,color,schedule,reminderTime,createdAt,archivedAt');
  for (const h of habits) {
    lines.push([h.id,h.name,h.icon||'',h.color||'',h.schedule,h.reminderTime||'',h.createdAt,h.archivedAt||''].map(csvEscape).join(','));
  }

  lines.push('');
  lines.push('## Habit Logs');
  lines.push('id,habitId,date,completed,createdAt');
  for (const l of logs) {
    lines.push([l.id,l.habitId,l.date,l.completed,l.createdAt].map(csvEscape).join(','));
  }

  const csv = lines.join('\n');
  const filename = `habit-export-${new Date().toISOString().slice(0,10)}.csv`;
  const fileUri = FileSystem.documentDirectory + filename;
  await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: FileSystem.EncodingType.UTF8 });

  // Share if possible (mobile), otherwise just return path
  try {
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, { mimeType: 'text/csv', dialogTitle: 'Export Habits CSV' });
    }
  } catch {}

  return fileUri;
}
