import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { View, Text, Pressable, AppState, ActivityIndicator, BackHandler, ToastAndroid, Platform, PanResponder, Dimensions } from 'react-native';
import { Animated, Easing } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold } from '@expo-google-fonts/inter';
import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran';
import { Amiri_400Regular, Amiri_700Bold } from '@expo-google-fonts/amiri';
import { C, F, setTextScale, shadow } from './ui';
import { useSettings } from './store';
import { methodForCountry, madhabForCountry, deviceTz } from './prayer';
import * as Loc from './loc';
import { setupChannels, reschedule, registerBackground, rescheduleIfStale } from './notify';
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
import Worship from './screens/Worship';
import Settings from './screens/Settings';

const TABS = [
  { key: 'home', label: 'Today', icon: 'sun' },
  { key: 'quran', label: 'Quran', icon: 'book-open' },
  { key: 'worship', label: 'Worship', icon: 'heart' },
  { key: 'qibla', label: 'Qibla', icon: 'compass' },
  { key: 'more', label: 'More', icon: 'grid' },
];

// Gentle entrance for each screen: a short fade with a small slide. Uses React Native's own
// Animated on the native thread, so nothing is animated while views are being removed.
function ScreenFade({ from, children }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: from ? 220 : 160, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, []);
  return (
    <Animated.View style={{ flex: 1, opacity: v, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }] }}>
      {children}
    </Animated.View>
  );
}

// Floating tab bar: the highlight slides to the chosen tab, icons lift gently.
function TabBar({ tab, onTab, bottom }) {
  const [w, setW] = useState(0);
  const idx = Math.max(0, TABS.findIndex((t) => t.key === tab));
  const x = useRef(new Animated.Value(idx)).current;
  useEffect(() => {
    Animated.spring(x, { toValue: idx, useNativeDriver: true, speed: 16, bounciness: 6 }).start();
  }, [idx]);
  const itemW = w / TABS.length;
  return (
    <View style={{ position: 'absolute', left: 12, right: 12, bottom: bottom + 10 }}>
      <View
        onLayout={(e) => setW(e.nativeEvent.layout.width)}
        style={{ flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.97)', borderRadius: 26, paddingVertical: 8, borderWidth: 1, borderColor: '#ECE7DC', ...shadow, elevation: 8, shadowOpacity: 0.12, shadowRadius: 18 }}
      >
        {w > 0 && (
          <Animated.View
            pointerEvents="none"
            style={{ position: 'absolute', top: 6, bottom: 6, left: 0, width: itemW, alignItems: 'center', transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, itemW] }) }] }}
          >
            <View style={{ width: itemW - 10, height: '100%', borderRadius: 20, backgroundColor: C.primarySoft }} />
          </Animated.View>
        )}
        {TABS.map((t, i) => {
          const on = t.key === tab;
          const lift = x.interpolate({ inputRange: [i - 1, i, i + 1], outputRange: [0, -1.5, 0], extrapolate: 'clamp' });
          return (
            <Pressable key={t.key} onPress={() => (Haptics.selectionAsync().catch(() => {}), onTab(t.key))} style={{ flex: 1, alignItems: 'center', paddingVertical: 4 }} hitSlop={6}>
              <Animated.View style={{ alignItems: 'center', gap: 3, transform: [{ translateY: lift }] }}>
                <Feather name={t.icon} size={20} color={on ? C.primary : C.faint} />
                <Text style={{ fontFamily: on ? F.s : F.m, fontSize: 11, color: on ? C.primary : C.faint }}>{t.label}</Text>
              </Animated.View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// If any screen fails, show a calm message with a way back instead of closing the app.
class Guard extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    AsyncStorage.setItem('huda:lastError', JSON.stringify({ at: Date.now(), message: String(error?.message || error), stack: String(info?.componentStack || '').slice(0, 2000) })).catch(() => {});
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', padding: 28 }}>
        <Feather name="alert-circle" size={34} color={C.gold} />
        <Text style={{ fontFamily: F.b, fontSize: 19, color: C.text, marginTop: 12, textAlign: 'center' }}>Something went wrong</Text>
        <Text style={{ fontFamily: F.r, fontSize: 14, color: C.sub, marginTop: 6, textAlign: 'center', lineHeight: 20 }}>Huda hit a problem on this screen. Your data is safe.</Text>
        <Text style={{ fontFamily: F.r, fontSize: 11.5, color: C.faint, marginTop: 10, textAlign: 'center' }} numberOfLines={4}>{String(this.state.error?.message || this.state.error)}</Text>
        <Pressable onPress={() => (this.setState({ error: null }), this.props.onReset?.())} style={{ marginTop: 18, backgroundColor: C.primary, paddingHorizontal: 22, paddingVertical: 12, borderRadius: 14 }}>
          <Text style={{ fontFamily: F.s, fontSize: 15, color: '#fff' }}>Back to Today</Text>
        </Pressable>
      </View>
    );
  }
}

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
  // coming back to the app: check for travel, and top up alerts if the plan is old
  const cfgRef = useRef(null);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => {
      if (st !== 'active') return;
      checkLocation(true);
      if (cfgRef.current) rescheduleIfStale(cfgRef.current, 6);
    });
    return () => sub.remove();
  }, [checkLocation]);

  cfgRef.current = cfg;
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
      else if (r === 'jumuah') push('learn', { guide: 'jumuah' });
      else if (r === 'friday-dua') push('duas');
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

  // ── navigation (push slides in from the right, going back fades in from the left)
  const dir = useRef('tab');
  const push = (name, params = {}) => ((dir.current = 'push'), setStack((st) => [...st, { name, params }]));
  const pop = () => ((dir.current = 'pop'), setStack((st) => st.slice(0, -1)));
  const goTab = (k) => ((dir.current = 'tab'), setTab(k), setStack([]));
  const popRef = useRef(pop);
  popRef.current = pop;
  const canSwipe = useRef(false);
  // swipe from the left edge to go back (not in the Mushaf, where swiping turns pages)
  const swipe = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) => canSwipe.current && g.x0 < 28 && g.dx > 14 && Math.abs(g.dy) < 22,
      onPanResponderRelease: (_, g) => {
        if (g.dx > 70 || g.vx > 0.6) {
          Haptics.selectionAsync().catch(() => {});
          popRef.current();
        }
      },
      onPanResponderTerminationRequest: () => true,
    })
  ).current;
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length) return pop(), true;
      if (tab !== 'home') return goTab('home'), true;
      return false;
    });
    return () => sub.remove();
  }, [stack.length, tab]);

  if (!s) return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  if (!s.onboarded) return <Onboarding s={s} update={update} />;
  if (s.place?.source === 'gps' && (gate === 'off' || gate === 'denied'))
    return <LocationGate kind={gate} onRetry={() => checkLocation(false)} onCity={(place) => (update({ place }), setGate('ok'))} />;

  setTextScale(s.textScale || 1);
  const ctx = { s, update, cfg, now, push, pop, setTab: goTab };
  const top = stack[stack.length - 1];
  canSwipe.current = !!top && top.name !== 'mushaf';
  const viewKey = top ? `s${stack.length}:${top.name}` : `t:${tab}`;
  const enterFrom = dir.current === 'push' ? 24 : dir.current === 'pop' ? -16 : 0;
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
      top.name === 'prayer' ? <PrayerScreen {...ctx} onBack={pop} /> :
      null;
  } else {
    screen =
      tab === 'home' ? <Home {...ctx} /> :
      tab === 'quran' ? <QuranList {...ctx} /> :
      tab === 'worship' ? <Worship {...ctx} /> :
      tab === 'qibla' ? <Qibla {...ctx} /> :
      <More {...ctx} />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flex: 1 }} {...(top ? swipe.panHandlers : {})}>
        <ScreenFade key={viewKey} from={enterFrom}>
          <Guard onReset={() => goTab('home')}>{screen}</Guard>
        </ScreenFade>
      </View>
      {!top && <TabBar tab={tab} onTab={goTab} bottom={insets.bottom} />}
    </View>
  );
}

export default function App() {
  const [fonts] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold, AmiriQuran_400Regular, Amiri_400Regular, Amiri_700Bold });
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {fonts ? (
        <Guard>
          <Main />
        </Guard>
      ) : (
        <View style={{ flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={C.primary} />
        </View>
      )}
    </SafeAreaProvider>
  );
}
