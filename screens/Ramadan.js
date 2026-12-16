// Ramadan mode: shown on the Today screen throughout Ramadan.
import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { C, F, NUM } from '../ui';
import { untilText } from '../prayer';

const IFTAR_DUA = {
  ar: 'ذَهَبَ الظَّمَأُ، وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ',
  tr: 'Dhahabaẓ-ẓama’, wabtallatil-‘urūq, wa thabatal-ajru in shā’allāh',
  en: 'The thirst has gone, the veins are moistened, and the reward is certain, if Allah wills.',
  src: 'Said by the Prophet ﷺ when breaking his fast. Sunan Abi Dawud 2357',
};

export function RamadanCard({ info, now, day, t }) {
  const [dua, setDua] = useState(false);
  const { today, tomorrow } = info;
  // fasting: from Fajr (end of suhoor) until Maghrib (iftar)
  let label, at, phase;
  if (now < today.fajr) (label = 'Suhoor ends in'), (at = today.fajr), (phase = 'suhoor');
  else if (now < today.maghrib) (label = 'Iftar in'), (at = today.maghrib), (phase = 'fast');
  else (label = 'Suhoor ends in'), (at = tomorrow.fajr), (phase = 'night');
  const justBroke = phase === 'night' && now - today.maghrib < 45 * 60000;
  const progress = phase === 'fast' ? (now - today.fajr) / (today.maghrib - today.fajr) : 0;
  const lastTen = day >= 20;

  return (
    <View style={{ backgroundColor: '#14352C', borderRadius: 24, padding: 18, marginBottom: 14, overflow: 'hidden' }}>
      <View style={{ position: 'absolute', right: -30, top: -30, width: 130, height: 130, borderRadius: 65, borderWidth: 20, borderColor: 'rgba(227,194,122,0.10)' }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Feather name="moon" size={15} color="#E3C27A" />
        <Text style={{ fontFamily: F.s, fontSize: 13, color: '#E3C27A' }}>
          Ramadan · Day {day}{lastTen ? ' · Last ten nights' : ''}
        </Text>
      </View>
      <Text style={{ fontFamily: F.m, fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 12 }}>{justBroke ? 'Iftar time has come' : label}</Text>
      <Text style={{ fontFamily: F.x, fontSize: 34, color: '#fff', marginTop: 2, ...NUM }}>{justBroke ? 'Bismillah' : untilText(at - now)}</Text>
      {phase === 'fast' && (
        <View style={{ height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.15)', marginTop: 12, overflow: 'hidden' }}>
          <View style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%`, height: 6, backgroundColor: '#E3C27A' }} />
        </View>
      )}
      <View style={{ flexDirection: 'row', marginTop: 14, gap: 10 }}>
        <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 14, padding: 12 }}>
          <Text style={{ fontFamily: F.m, fontSize: 12, color: 'rgba(255,255,255,0.65)' }}>Suhoor ends (Fajr)</Text>
          <Text style={{ fontFamily: F.b, fontSize: 17, color: '#fff', marginTop: 2, ...NUM }}>{t(phase === 'night' ? tomorrow.fajr : today.fajr)}</Text>
        </View>
        <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 14, padding: 12 }}>
          <Text style={{ fontFamily: F.m, fontSize: 12, color: 'rgba(255,255,255,0.65)' }}>Iftar (Maghrib)</Text>
          <Text style={{ fontFamily: F.b, fontSize: 17, color: '#fff', marginTop: 2, ...NUM }}>{t(phase === 'night' ? tomorrow.maghrib : today.maghrib)}</Text>
        </View>
      </View>
      <Pressable onPress={() => setDua(!dua)} hitSlop={6} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 }}>
        <Feather name={dua || justBroke ? 'chevron-up' : 'chevron-down'} size={15} color="#E3C27A" />
        <Text style={{ fontFamily: F.s, fontSize: 13, color: '#E3C27A' }}>Dua for breaking the fast</Text>
      </Pressable>
      {(dua || justBroke) && (
        <View style={{ marginTop: 10, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 14, padding: 14 }}>
          <Text style={{ fontFamily: F.q, fontSize: 22, lineHeight: 44, color: '#fff', textAlign: 'right', writingDirection: 'rtl' }}>{IFTAR_DUA.ar}</Text>
          <Text style={{ fontFamily: F.m, fontStyle: 'italic', fontSize: 13.5, color: '#E3C27A', marginTop: 6, lineHeight: 20 }}>{IFTAR_DUA.tr}</Text>
          <Text style={{ fontFamily: F.r, fontSize: 13.5, color: 'rgba(255,255,255,0.85)', marginTop: 6, lineHeight: 20 }}>{IFTAR_DUA.en}</Text>
          <Text style={{ fontFamily: F.r, fontSize: 11.5, color: 'rgba(255,255,255,0.55)', marginTop: 6 }}>{IFTAR_DUA.src}</Text>
        </View>
      )}
      <Text style={{ fontFamily: F.r, fontSize: 11.5, color: 'rgba(255,255,255,0.5)', marginTop: 12, lineHeight: 17 }}>
        Eat and drink until Fajr begins (Quran 2:187). Hasten to break your fast at sunset (Sahih al-Bukhari 1957).
      </Text>
    </View>
  );
}
