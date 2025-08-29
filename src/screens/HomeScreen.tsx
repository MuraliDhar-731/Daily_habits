import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, Pressable, Image } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useHabits, streakForHabit } from '../hooks/useHabits';
import { exportAllDataToCSV } from '../export';
import { backupUpload, backupDownload } from '../backup';
import { getLogsForHabit, incrementToday, decrementToday } from '../db';
import HabitItem from '../components/HabitItem';
import { todayISO, lastNDaysISO } from '../utils/dates';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';

export default function HomeScreen() {
  const nav = useNavigation<any>();
  const { habits, loading, toggle, refresh } = useHabits();
  const isFocused = useIsFocused();
  const [todayMap, setTodayMap] = useState<Record<string, boolean>>({});
  const [streakMap, setStreakMap] = useState<Record<string, number>>({});
  const [weekMap, setWeekMap] = useState<Record<string, boolean[]>>({});
  const [countMap, setCountMap] = useState<Record<string, number>>({});
  const [goalMap, setGoalMap] = useState<Record<string, number>>({});

  useEffect(() => {
    (async () => {
      const W: Record<string, boolean[]> = {};
      const m: Record<string, boolean> = {};
      const s: Record<string, number> = {};
      for (const h of habits) {
        const logs = await getLogsForHabit(h.id);
        m[h.id] = logs.some(l => l.date === todayISO() && l.completed === 1);
        s[h.id] = await streakForHabit(h.id);
        const doneSet = new Set(logs.filter(l => l.completed === 1).map(l => l.date));
        const days = lastNDaysISO(7);
        const week = days.map(d => doneSet.has(d));
        // store as today-first array
        W[h.id] = week;
      }
      setTodayMap(m); setStreakMap(s); setWeekMap(W);
    })();
  }, [habits, isFocused]);

  return (
    <View style={{ flex: 1, backgroundColor: '#f8fafc', padding: 16, gap: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
        <Text style={{ fontSize: 22, fontWeight: '700' }}>Today</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable onPress={async () => { await exportAllDataToCSV(); }} style={{ backgroundColor: '#e5e7eb', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 }}>
            <Text style={{ color: '#111827', fontWeight: '600' }}>Export CSV</Text>
          </Pressable>
          <Pressable onPress={() => nav.navigate('AddHabit' as never)} style={{ backgroundColor: '#111827', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 }}>
            <Text style={{ color: 'white', fontWeight: '600' }}>+ Add</Text>
          </Pressable>
        </View>
      </View>

      {loading ? <ActivityIndicator/> :
        <FlatList
          contentContainerStyle={{ gap: 12, paddingVertical: 8 }}
          data={habits}
          keyExtractor={(h) => h.id}
          renderItem={({ item }) => (
            <Pressable onLongPress={() => nav.navigate('HabitDetail' as never, { id: item.id, name: item.name } as never)}>
              <HabitItem
                name={item.name}
                icon={item.icon}
                color={item.color}
                streak={streakMap[item.id] ?? 0}
                completedToday={!!todayMap[item.id]}
                week={weekMap[item.id]}
                count={countMap[item.id] ?? 0}
                goal={goalMap[item.id] ?? 1}
                onIncrement={async () => { await incrementToday(item.id, todayISO(), goalMap[item.id] ?? 1); await refresh(); }}
                onDecrement={async () => { await decrementToday(item.id, todayISO(), goalMap[item.id] ?? 1); await refresh(); }}
                onToggle={async () => { await toggle(item.id); await refresh(); }}
              />
            </Pressable>
          )}
          ListEmptyComponent={<Text style={{ color: '#6b7280', marginTop: 16 }}>No habits yet. Tap “+ Add”.</Text>}
        />
      }
    </View>
  );
}
