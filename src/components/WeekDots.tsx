import React from 'react';
import { View } from 'react-native';

type Props = { days: boolean[] }; // length 7, index 0 = today

export default function WeekDots({ days }: Props) {
  // render newest (today) on the right
  const arr = [...days].reverse();
  return (
    <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>
      {arr.map((done, idx) => (
        <View
          key={idx}
          style={{
            width: 8, height: 8, borderRadius: 4,
            backgroundColor: done ? '#22c55e' : '#e5e7eb',
            borderWidth: done ? 0 : 1,
            borderColor: '#d1d5db'
          }}
        />
      ))}
    </View>
  );
}
