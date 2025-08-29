import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, Alert } from 'react-native';
import { createHabit, saveNotificationId } from '../db';
import { askNotificationPermission, scheduleDailyReminderLocal } from '../notifications';
import { useNavigation } from '@react-navigation/native';

export default function AddHabitScreen() {
  const nav = useNavigation<any>();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('✅');
  const [color, setColor] = useState('#e5e7eb');
  const [reminder, setReminder] = useState(''); // "HH:MM" or blank
  const [goalPerDay, setGoalPerDay] = useState('1');

  const onSave = async () => {
    if (!name.trim()) { Alert.alert('Please enter a habit name'); return; }
    const habit = await createHabit({ name: name.trim(), icon, color, schedule: 'DAILY', reminderTime: reminder || null, goalPerDay: parseInt(goalPerDay) || 1 });
    // schedule notification if reminder present
    if (reminder) {
      const allowed = await askNotificationPermission();
      if (allowed) {
        const id = await scheduleDailyReminderLocal(reminder, `Time for: ${habit.name}`);
        saveNotificationId(habit.id, id as string);
      }
    }
    nav.goBack();
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#f8fafc', padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 22, fontWeight: '700', marginTop: 8 }}>New Habit</Text>

      <Text style={{ fontWeight: '600' }}>Name</Text>
      <TextInput
        placeholder="e.g., Drink water"
        value={name}
        onChangeText={setName}
        style={{ backgroundColor: 'white', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#e5e7eb' }}
      />

      <Text style={{ fontWeight: '600' }}>Emoji</Text>
      <TextInput
        value={icon}
        onChangeText={setIcon}
        style={{ backgroundColor: 'white', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#e5e7eb' }}
      />

      <Text style={{ fontWeight: '600' }}>Color (hex)</Text>
      <TextInput
        value={color}
        onChangeText={setColor}
        autoCapitalize="none"
        style={{ backgroundColor: 'white', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#e5e7eb' }}
      />

      <Text style={{ fontWeight: '600' }}>Goal per Day (e.g., 8 glasses)</Text>
      <TextInput
        placeholder="1"
        value={goalPerDay}
        onChangeText={setGoalPerDay}
        keyboardType="numeric"
        style={{ backgroundColor: 'white', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#e5e7eb' }}
      />

      <Text style={{ fontWeight: '600' }}>Daily Reminder (HH:MM, optional)</Text>
      <TextInput
        placeholder="07:30"
        value={reminder}
        onChangeText={setReminder}
        autoCapitalize="none"
        style={{ backgroundColor: 'white', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#e5e7eb' }}
      />

      <Pressable onPress={onSave} style={{ backgroundColor: '#111827', padding: 14, borderRadius: 12, marginTop: 12, alignItems: 'center' }}>
        <Text style={{ color: 'white', fontWeight: '700' }}>Save Habit</Text>
      </Pressable>
    </View>
  );
}
