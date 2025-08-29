import { DateTime } from 'luxon';

export const todayISO = () => DateTime.local().toISODate()!;

export function lastNDaysISO(n: number): string[] {
  const out: string[] = [];
  let cur = DateTime.local();
  for (let i = 0; i < n; i++) {
    out.push(cur.toISODate()!);
    cur = cur.minus({ days: 1 });
  }
  return out;
}
