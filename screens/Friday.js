// Friday card on the Today screen: the Sunnahs of Jumu'ah, to tick off through the day.
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { C, F, NUM, Hero } from '../ui';

export const FRIDAY_SUNNAHS = [
  { key: 'ghusl', icon: 'droplet', title: 'Take a bath (ghusl)', sub: 'Wear your best clothes and perfume (men)', src: 'Sahih al-Bukhari 858, 880' },
  { key: 'early', icon: 'clock', title: 'Go early to the masjid', sub: 'Listen to the khutbah in silence', src: 'Sahih al-Bukhari 881, 934' },
  { key: 'kahf', icon: 'book-open', title: 'Recite Surah Al-Kahf', sub: 'Light for you until the next Friday', src: 'Al-Mustadrak al-Hakim', open: { n: 18, start: 1 } },
  { key: 'salawat', icon: 'heart', title: 'Send many blessings on the Prophet ﷺ', sub: 'They are presented to him', src: 'Sunan Abi Dawud 1047' },
  { key: 'dua', icon: 'sun', title: 'Make dua before Maghrib', sub: 'The last hour of Friday is a time of acceptance', src: 'Sunan Abi Dawud 1048' },
];

export function FridayCard({ s, update, push, dk, jumuah }) {
  const log = s.fridayLog?.[dk] || {};
  const done = FRIDAY_SUNNAHS.filter((x) => log[x.key]).length;
  const toggle = (k) => {
    Haptics.selectionAsync().catch(() => {});
    update((x) => {
      const all = { ...(x.fridayLog || {}) };
      // keep only the last 10 Fridays
      Object.keys(all).sort().slice(0, -10).forEach((d) => delete all[d]);
      return { fridayLog: { ...all, [dk]: { ...(all[dk] || {}), [k]: !all[dk]?.[k] } } };
    });
  };
  return (
    <Hero colors={['#2A6A86', '#1E4F66', '#173E50']}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.s, fontSize: 13, color: '#E3C27A' }}>Jumu‘ah Mubarak</Text>
          <Text style={{ fontFamily: F.x, fontSize: 24, color: '#fff', marginTop: 2 }}>Sunnahs of Friday</Text>
        </View>
        <Text style={{ fontFamily: F.a, fontSize: 30, color: 'rgba(255,255,255,0.9)' }}>الجمعة</Text>
      </View>
      <Text style={{ fontFamily: F.r, fontSize: 12.5, color: 'rgba(255,255,255,0.75)', marginTop: 4 }}>
        Dhuhr time begins at {jumuah}. Check your masjid for its Jumu‘ah time.
      </Text>
      <View style={{ height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.15)', marginTop: 12, overflow: 'hidden' }}>
        <View style={{ width: `${(done / FRIDAY_SUNNAHS.length) * 100}%`, height: 5, backgroundColor: '#E3C27A' }} />
      </View>
      <View style={{ marginTop: 8 }}>
        {FRIDAY_SUNNAHS.map((x) => {
          const on = !!log[x.key];
          return (
            <Pressable key={x.key} onPress={() => toggle(x.key)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, opacity: pressed ? 0.75 : 1 })}>
              <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: on ? 0 : 2, borderColor: 'rgba(255,255,255,0.55)', backgroundColor: on ? '#E3C27A' : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                {on && <Feather name="check" size={14} color="#173E50" />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.s, fontSize: 14, color: '#fff', opacity: on ? 0.7 : 1 }}>{x.title}</Text>
                <Text style={{ fontFamily: F.r, fontSize: 12, color: 'rgba(255,255,255,0.65)', marginTop: 1 }}>{x.sub}</Text>
              </View>
              {x.open && (
                <Pressable onPress={() => push('reader', x.open)} hitSlop={8} style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.15)' }}>
                  <Text style={{ fontFamily: F.s, fontSize: 12, color: '#fff' }}>Open</Text>
                </Pressable>
              )}
            </Pressable>
          );
        })}
      </View>
      <Pressable onPress={() => push('learn', { guide: 'jumuah' })} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
        <Text style={{ fontFamily: F.s, fontSize: 13, color: '#E3C27A' }}>How to pray Jumu‘ah</Text>
        <Feather name="chevron-right" size={15} color="#E3C27A" />
      </Pressable>
      <Text style={{ fontFamily: F.r, fontSize: 11.5, color: 'rgba(255,255,255,0.6)', marginTop: 6, ...NUM }}>{done}/{FRIDAY_SUNNAHS.length} done today</Text>
    </Hero>
  );
}
