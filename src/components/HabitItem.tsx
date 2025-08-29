import React from 'react';
import { Pressable, View, Text } from 'react-native';
import WeekDots from './WeekDots';

type Props = {
  name: string;
  icon?: string;
  color?: string;
  streak: number;
  completedToday: boolean;
  onToggle: () => void;
  goalPerDay?: number;
  progress?: number;
  week?: boolean[];
};

export default function HabitItem({ name, icon, color, streak, completedToday, onToggle, week, goalPerDay, progress }: Props) {
  return (
    <Pressable
      onPress={onToggle}
      style={{
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#efefef',
      }}
    >
      <View style={{
        width: 44, height: 44, borderRadius: 12,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: color ?? '#e5e7eb'
      }}>
        <Text style={{ fontSize: 22 }}>{icon ?? '✅'}</Text>
      </View>

      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 16, fontWeight: '600' }}>{name}</Text>
        <Text style={{ fontSize: 12, color: '#6b7280' }}>🔥 Streak: {streak} day{streak === 1 ? '' : 's'}</Text>
        {week && <WeekDots days={week} />}
        {goalPerDay && goalPerDay > 1 && (
          <Text style={{ fontSize: 12, color: '#2563eb' }}>Progress: {progress}/{goalPerDay}</Text>
        )}
      </View>

      <View style={{ alignItems: 'flex-end', gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Pressable onPress={onDecrement} style={{ width: 28, height: 28, borderRadius: 6, borderWidth: 1, borderColor: '#d1d5db', alignItems: 'center', justifyContent: 'center' }}><Text>-</Text></Pressable>
          <Text style={{ minWidth: 48, textAlign: 'center', fontWeight: '700' }}>{count}/{goal}</Text>
          <Pressable onPress={onIncrement} style={{ width: 28, height: 28, borderRadius: 6, borderWidth: 1, borderColor: '#d1d5db', alignItems: 'center', justifyContent: 'center' }}><Text>+</Text></Pressable>
        </View>
        <View style={{
          width: 28, height: 28, borderRadius: 14,
          borderWidth: 2, borderColor: completedToday ? '#22c55e' : '#d1d5db',
          backgroundColor: completedToday ? '#22c55e' : 'transparent'
        }}/>
      </View>
    </Pressable>
  );
}
