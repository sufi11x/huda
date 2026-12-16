import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { View, Text, Pressable, AppState, ActivityIndicator, BackHandler, ToastAndroid, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold } from '@expo-google-fonts/inter';
import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran';
import { Amiri_400Regular, Amiri_700Bold } from '@expo-google-fonts/amiri';
import { C, F } from './ui';
import { useSettings } from './store';
import { methodForCountry, madhabForCountry, deviceTz } from './prayer';
import * as Loc from './loc';
import { setupChannels, reschedule, registerBackground } from './notify';
import * as Notifications from 'expo-notifications';
import Onboarding, { LocationGate } from './screens/Onboarding';
import Home from './screens/Home';
import PrayerScreen from './screens/PrayerScreen';
import { QuranList, Reader } from './screens/Quran';
import Qibla from './screens/Qibla';
import Tasbih from './screens/Tasbih';
import Learn from './screens/Learn';
import Adhkar from './screens/Adhkar';
import Duas from './screens/Duas';
import Tracker from './screens/Tracker';
import Names from './screens/Names';
import Hadith from './screens/Hadith';
import Calendar from './screens/Calendar';
import Zakat from './screens/Zakat';
import Mushaf from './screens/Mushaf';
import QuranSearch from './screens/QuranSearch';
import More from './screens/More';
import Settings from './screens/Settings';

const TABS = [
  { key: 'home', label: 'Today', icon: 'sun' },
  { key: 'quran', label: 'Quran', icon: 'book-open' },
  { key: 'prayer', label: 'Prayer', icon: 'clock' },
  { key: 'qibla', label: 'Qibla', icon: 'compass' },
  { key: 'more', label: 'More', icon: 'grid' },
];

function toast(msg) {
  if (Platform.OS === 'android') ToastAndroid.show(msg, ToastAndroid.SHORT);
}

function Main() {
  const [s, update] = useSettings();
  const [tab, setTab] = useState('home');
  const [stack, setStack] = useState([]); // pushed screens: { name, params }
  const [gate, setGate] = useState(null); // null | 'checking' | 'off' | 'denied' | 'ok'
  const [now, setNow] = useState(new Date());
  const insets = useSafeAreaInsets();

  // tick every second for countdowns
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const cfg = useMemo(() => {
    if (!s?.place) return null;
    return {
      lat: s.place.lat,
      lng: s.place.lng,
      tz: s.tz === 'auto' ? deviceTz() : s.tz,
      method: s.method || methodForCountry(s.place.cc),
      madhab: madhabForCountry(s.place?.cc),
      highLat: s.highLat,
      adjust: s.adjust,
      hijriAdjust: s.hijriAdjust,
      alerts: s.alerts,
      reminders: s.reminders,
      h24: s.h24,
    };
  }, [s?.place, s?.tz, s?.method, s?.highLat, s?.adjust, s?.hijriAdjust, s?.alerts, s?.reminders, s?.h24]);

  // ── location: required for GPS users; refreshed on every open and when the app returns
  const checking = useRef(false);
  const checkLocation = useCallback(async (quiet = true) => {
    if (!s?.onboarded || s.place?.source !== 'gps' || checking.current) return;
    checking.current = true;
    try {
      const p = await Loc.permission();
      if (!p.granted) return setGate('denied');
      if (!(await Loc.servicesOn())) return setGate('off');
      setGate('ok');
      const here = await Loc.locate();
      const moved = Loc.distanceKm(here, s.place);
      if (moved > 3) {
        update({ place: { ...here } });
        if (!quiet || moved > 25) toast(`Prayer times updated for ${here.city || 'your new location'}`);
      }
    } catch (e) {
      setGate((g) => (g === 'checking' ? 'ok' : g));
    } finally {
      checking.current = false;
    }
  }, [s?.onboarded, s?.place]);

  useEffect(() => {
    if (s?.onboarded) checkLocation(true);
  }, [s?.onboarded]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => st === 'active' && checkLocation(true));
    return () => sub.remove();
  }, [checkLocation]);

  // ── alerts: re-plan whenever anything that changes the times changes
  useEffect(() => {
    setupChannels().catch(() => {});
    registerBackground();
  }, []);
  // tapping a reminder opens the right screen
  useEffect(() => {
    if (!s?.onboarded || Platform.OS === 'web') return;
    const open = (resp) => {
      const r = resp?.notification?.request?.content?.data?.reminder;
      if (r === 'morning' || r === 'evening') push('adhkar', { initial: r });
      else if (r === 'quran') s.quran?.last ? push('reader', { n: s.quran.last.s, start: s.quran.last.a }) : setTab('quran');
      else if (r === 'kahf') push('reader', { n: 18, start: 1 });
    };
    Notifications.getLastNotificationResponseAsync().then((r) => r && Date.now() - (r.notification?.date || 0) < 60000 && open(r)).catch(() => {});
    const sub = Notifications.addNotificationResponseReceivedListener(open);
    return () => sub.remove();
  }, [s?.onboarded]);
  useEffect(() => {
    if (!cfg || !s?.onboarded) return;
    const t = setTimeout(() => reschedule(cfg).catch(() => {}), 600);
    return () => clearTimeout(t);
  }, [cfg, s?.onboarded]);

  // ── navigation
  const push = (name, params = {}) => setStack((st) => [...st, { name, params }]);
  const pop = () => setStack((st) => st.slice(0, -1));
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length) return pop(), true;
      if (tab !== 'home') return setTab('home'), true;
      return false;
    });
    return () => sub.remove();
  }, [stack.length, tab]);

  if (!s) return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  if (!s.onboarded) return <Onboarding s={s} update={update} />;
  if (s.place?.source === 'gps' && (gate === 'off' || gate === 'denied'))
    return <LocationGate kind={gate} onRetry={() => checkLocation(false)} onCity={(place) => (update({ place }), setGate('ok'))} />;

  const ctx = { s, update, cfg, now, push, pop, setTab };
  const top = stack[stack.length - 1];
  let screen;
  if (top) {
    const P = top.params;
    screen =
      top.name === 'reader' ? <Reader key={`${P.n}:${P.start}:${stack.length}`} {...ctx} {...P} /> :
      top.name === 'tasbih' ? <Tasbih {...ctx} onBack={pop} /> :
      top.name === 'settings' ? <Settings {...ctx} onBack={pop} /> :
      top.name === 'learn' ? <Learn key={P.guide} {...ctx} guide={P.guide} onBack={pop} /> :
      top.name === 'adhkar' ? <Adhkar {...ctx} initial={P.initial} onBack={pop} /> :
      top.name === 'duas' ? <Duas {...ctx} group={P.group} onBack={pop} /> :
      top.name === 'tracker' ? <Tracker {...ctx} initial={P.initial} onBack={pop} /> :
      top.name === 'names' ? <Names {...ctx} onBack={pop} /> :
      top.name === 'hadith' ? <Hadith {...ctx} onBack={pop} /> :
      top.name === 'calendar' ? <Calendar {...ctx} onBack={pop} /> :
      top.name === 'zakat' ? <Zakat {...ctx} onBack={pop} /> :
      top.name === 'mushaf' ? <Mushaf key={`m${stack.length}`} {...ctx} page={P.page || 1} /> :
      top.name === 'qsearch' ? <QuranSearch {...ctx} q={P.q} onBack={pop} /> :
      null;
  } else {
    screen =
      tab === 'home' ? <Home {...ctx} /> :
      tab === 'quran' ? <QuranList {...ctx} /> :
      tab === 'prayer' ? <PrayerScreen {...ctx} /> :
      tab === 'qibla' ? <Qibla {...ctx} /> :
      <More {...ctx} />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flex: 1 }}>{screen}</View>
      {!top && (
        <View style={{ flexDirection: 'row', backgroundColor: C.card, borderTopWidth: 1, borderTopColor: C.line, paddingBottom: insets.bottom + 6, paddingTop: 8 }}>
          {TABS.map((t) => {
            const on = t.key === tab;
            return (
              <Pressable key={t.key} onPress={() => setTab(t.key)} style={{ flex: 1, alignItems: 'center', gap: 3 }} hitSlop={6}>
                <View style={{ paddingHorizontal: 16, paddingVertical: 4, borderRadius: 999, backgroundColor: on ? C.primarySoft : 'transparent' }}>
                  <Feather name={t.icon} size={20} color={on ? C.primary : C.faint} />
                </View>
                <Text style={{ fontFamily: on ? F.s : F.m, fontSize: 11.5, color: on ? C.primary : C.faint }}>{t.label}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

export default function App() {
  const [fonts] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold, AmiriQuran_400Regular, Amiri_400Regular, Amiri_700Bold });
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {fonts ? (
        <Main />
      ) : (
        <View style={{ flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={C.primary} />
        </View>
      )}
    </SafeAreaProvider>
  );
}
