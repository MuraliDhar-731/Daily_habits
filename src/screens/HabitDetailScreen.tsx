import React, { useEffect, useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { getLogsForHabit } from '../db';
import { DateTime } from 'luxon';
import { Calendar, DateObject } from 'react-native-calendars';

type Params = { HabitDetail: { id: string, name: string } };

export default function HabitDetailScreen() {
  const route = useRoute<RouteProp<Params, 'HabitDetail'>>();
  const habitId = route.params.id;
  const [doneSet, setDoneSet] = useState<Set<string>>(new Set());

  useEffect(() => {
    (async () => {
      const logs = await getLogsForHabit(habitId);
      setDoneSet(new Set(logs.filter(l => l.completed === 1).map(l => l.date)));
    })();
  }, [habitId]);

  // Mark current month dates
  const marked = useMemo(() => {
    const marks: Record<string, any> = {};
    doneSet.forEach(d => {
      marks[d] = { marked: true, dotColor: '#22c55e', selected: true, selectedColor: '#dcfce7' };
    });
    return marks;
  }, [doneSet]);

  const completionRate = useMemo(() => {
    const now = DateTime.local();
    const start = now.startOf('month');
    const daysSoFar = now.diff(start, 'days').days + 1;
    let completed = 0;
    for (let i = 0; i < daysSoFar; i++) {
      const d = start.plus({ days: i }).toISODate();
      if (d && doneSet.has(d)) completed++;
    }
    return { completed, total: Math.floor(daysSoFar) };
  }, [doneSet]);

  return (
    <View style={{ flex: 1, backgroundColor: '#f8fafc', padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 22, fontWeight: '700', marginTop: 8 }}>{route.params.name}</Text>
      <Text style={{ color: '#6b7280' }}>
        Month view • {completionRate.completed}/{completionRate.total} days done
      </Text>

      <View style={{ backgroundColor: 'white', borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb', overflow: 'hidden' }}>
        <Calendar
          hideExtraDays
          markedDates={marked}
          theme={{
            todayTextColor: '#111827',
            selectedDayBackgroundColor: '#dcfce7',
            arrowColor: '#111827',
            textDayFontWeight: '500',
            textMonthFontWeight: '700',
            textDayHeaderFontWeight: '600',
          }}
          onDayPress={(day: DateObject) => {
            // no-op for now; could toggle or show bottom sheet history
          }}
        />
      </View>

      <Text style={{ color: '#6b7280' }}>
        Tip: Tap and hold a habit card on Home to reach this screen quickly.
      </Text>
    </View>
  );
}
