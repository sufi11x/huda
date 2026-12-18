import React, { useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView, Animated, Easing } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';
import { C, F, NUM, Screen } from '../ui';

export const PHRASES = [
  { ar: 'سُبْحَانَ اللَّهِ', tr: 'SubhanAllah', en: 'Glory be to Allah' },
  { ar: 'الْحَمْدُ لِلَّهِ', tr: 'Alhamdulillah', en: 'All praise is for Allah' },
  { ar: 'اللَّهُ أَكْبَرُ', tr: 'Allahu Akbar', en: 'Allah is the Greatest' },
  { ar: 'لَا إِلَهَ إِلَّا اللَّهُ', tr: 'La ilaha illallah', en: 'There is no god but Allah' },
  { ar: 'أَسْتَغْفِرُ اللَّهَ', tr: 'Astaghfirullah', en: 'I seek Allah’s forgiveness' },
  { ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', tr: 'SubhanAllahi wa bihamdihi', en: 'Glory be to Allah and praise be to Him' },
  { ar: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', tr: 'La hawla wa la quwwata illa billah', en: 'There is no power nor strength except with Allah' },
  { ar: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', tr: "Allahumma salli 'ala Muhammad", en: 'O Allah, send blessings upon Muhammad' },
];
const TARGETS = [33, 34, 99, 100, 0];

export default function Tasbih({ s, update, onBack }) {
  const t = s.tasbih;
  const set = (patch) => update((x) => ({ tasbih: { ...x.tasbih, ...patch } }));
  const p = PHRASES[t.phrase] || PHRASES[0];
  const [pulse, setPulse] = useState(false);
  const sq = useRef(new Animated.Value(1)).current; // circle squeeze
  const pop = useRef(new Animated.Value(1)).current; // number pop
  const ring = useRef(new Animated.Value(0)).current; // ripple
  const glow = useRef(new Animated.Value(0)).current; // round complete
  const animate = (roundDone) => {
    pop.setValue(1.14);
    Animated.spring(pop, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 8 }).start();
    ring.setValue(0);
    Animated.timing(ring, { toValue: 1, duration: 650, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
    if (roundDone) {
      glow.setValue(1);
      Animated.timing(glow, { toValue: 0, duration: 1100, useNativeDriver: true }).start();
    }
  };
  const tap = () => {
    const count = t.count + 1;
    const done = t.target > 0 && count % t.target === 0;
    animate(done);
    if (done) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    set({ count, total: (t.total || 0) + 1 });
    setPulse(true);
    setTimeout(() => setPulse(false), 90);
  };
  const progress = t.target > 0 ? (t.count % t.target || (t.count > 0 ? t.target : 0)) / t.target : 0;
  const rounds = t.target > 0 ? Math.floor(t.count / t.target) : 0;

  return (
    <Screen title="Tasbih" sub={`${(t.total || 0).toLocaleString()} in total`} onBack={onBack} scroll={false}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }} style={{ flexGrow: 0 }}>
        {PHRASES.map((x, i) => {
          const on = i === t.phrase;
          return (
            <Pressable key={i} onPress={() => set({ phrase: i, count: 0 })} style={{ paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, backgroundColor: on ? C.primary : C.card, borderWidth: 1, borderColor: on ? C.primary : C.line }}>
              <Text style={{ fontFamily: F.s, fontSize: 13, color: on ? '#fff' : C.text }}>{x.tr}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={{ alignItems: 'center', marginTop: 26, paddingHorizontal: 20 }}>
        <Text style={{ fontFamily: F.a, fontSize: 34, color: C.text, textAlign: 'center' }}>{p.ar}</Text>
        <Text style={{ fontFamily: F.r, fontSize: 14, color: C.sub, marginTop: 4, textAlign: 'center' }}>{p.en}</Text>
      </View>

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View pointerEvents="none" style={{ position: 'absolute', width: 250, height: 250, borderRadius: 125, borderWidth: 2, borderColor: C.primary, opacity: ring.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0] }), transform: [{ scale: ring.interpolate({ inputRange: [0, 1], outputRange: [1, 1.28] }) }] }} />
        <Animated.View pointerEvents="none" style={{ position: 'absolute', width: 290, height: 290, borderRadius: 145, backgroundColor: '#E3C27A', opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0, 0.35] }) }} />
        <Pressable
          onPress={tap}
          onPressIn={() => Animated.spring(sq, { toValue: 0.96, useNativeDriver: true, speed: 50, bounciness: 0 }).start()}
          onPressOut={() => Animated.spring(sq, { toValue: 1, useNativeDriver: true, speed: 24, bounciness: 6 }).start()}
        >
        <Animated.View style={{ width: 250, height: 250, borderRadius: 125, alignItems: 'center', justifyContent: 'center', backgroundColor: C.card, borderWidth: 10, borderColor: C.primarySoft, elevation: 6, shadowColor: '#1D6B56', shadowOpacity: 0.15, shadowRadius: 20, shadowOffset: { width: 0, height: 6 }, transform: [{ scale: sq }] }}>
          <View style={{ position: 'absolute', top: -10, left: -10, right: -10, bottom: -10, borderRadius: 135, borderWidth: 10, borderColor: 'transparent', borderTopColor: progress > 0 ? C.primary : 'transparent', borderRightColor: progress > 0.25 ? C.primary : 'transparent', borderBottomColor: progress > 0.5 ? C.primary : 'transparent', borderLeftColor: progress > 0.75 ? C.primary : 'transparent', transform: [{ rotate: '45deg' }] }} />
          <Animated.Text style={{ fontFamily: F.x, fontSize: 64, color: C.text, ...NUM, transform: [{ scale: pop }] }}>{t.target > 0 ? t.count % t.target || (t.count > 0 ? t.target : 0) : t.count}</Animated.Text>
          <Text style={{ fontFamily: F.m, fontSize: 13, color: C.sub }}>{t.target > 0 ? `of ${t.target}${rounds ? ` · ${rounds} round${rounds > 1 ? 's' : ''}` : ''}` : 'no limit'}</Text>
        </Animated.View>
        </Pressable>
        <Text style={{ fontFamily: F.r, fontSize: 13, color: C.faint, marginTop: 18 }}>Tap anywhere on the circle</Text>
      </View>

      <View style={{ paddingHorizontal: 16, paddingBottom: 30 }}>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
          {TARGETS.map((n) => {
            const on = n === t.target;
            return (
              <Pressable key={n} onPress={() => set({ target: n })} style={{ flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', backgroundColor: on ? C.primarySoft : C.card, borderWidth: 1, borderColor: on ? C.primary : C.line }}>
                <Text style={{ fontFamily: F.s, fontSize: 14, color: on ? C.primary : C.text }}>{n || '∞'}</Text>
              </Pressable>
            );
          })}
        </View>
        <Pressable onPress={() => set({ count: 0 })} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.line }}>
          <Feather name="rotate-ccw" size={16} color={C.text} />
          <Text style={{ fontFamily: F.s, fontSize: 15, color: C.text }}>Reset count</Text>
        </Pressable>
      </View>
    </Screen>
  );
}
