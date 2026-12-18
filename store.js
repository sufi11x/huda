// Everything the app remembers, saved on the phone only.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';

export const DEFAULTS = {
  onboarded: false,
  place: null, // { city, country, cc, lat, lng, source: 'gps'|'city', at }
  tz: 'auto', // 'auto' = the phone's time zone, or an IANA zone
  method: null, // null = automatic from country
  highLat: 'auto',
  adjust: {}, // minutes per prayer
  hijriAdjust: 0,
  h24: false,
  alerts: {
    fajr: { adhan: true, before: false, ending: true },
    dhuhr: { adhan: true, before: false, ending: false },
    asr: { adhan: true, before: false, ending: true },
    maghrib: { adhan: true, before: false, ending: false },
    isha: { adhan: true, before: false, ending: false },
    beforeMin: 15,
    endingMin: 20,
  },
  quran: { translation: 1, showTranslation: true, arabicSize: 30, transSize: 16, last: null, bookmarks: [] },
  tasbih: { count: 0, target: 33, total: 0, phrase: 0 },
  reminders: { morning: true, evening: true, kahf: true, jumuah: true, quran: false },
  fridayLog: {}, // { date: { ghusl, early, kahf, salawat, dua } }
  // daily logs, keyed by local date 'YYYY-MM-DD'
  prayed: {}, // { '2026-12-16': { fajr: 'ontime'|'late'|'missed', ... } }
  qada: { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0, witr: 0 },
  adhkarLog: {}, // { date: { morning: true, evening: true } }
  readLog: {}, // { date: ayahsRead }
  khatm: null, // { start: date, days: 30, startIndex: 0 }
  goals: { list: ['prayers', 'morning', 'evening', 'quran'], quranAyahs: 20 },
  goalLog: {}, // { date: { custom: true } }
  sadaqah: [], // [{ at, amount, note }]
  hints: {}, // one-time tips already closed
  textScale: 1,
  mushafTheme: 'cream',
  adhkarView: 'focus',
  zakat: {},
};

const KEY = 'huda:settings';

export function useSettings() {
  const [s, setS] = useState(null);
  const ready = useRef(false);
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => {
        const saved = JSON.parse(v || 'null') || {};
        setS({ ...DEFAULTS, ...saved, alerts: { ...DEFAULTS.alerts, ...(saved.alerts || {}) }, quran: { ...DEFAULTS.quran, ...(saved.quran || {}) }, tasbih: { ...DEFAULTS.tasbih, ...(saved.tasbih || {}) }, reminders: { ...DEFAULTS.reminders, ...(saved.reminders || {}) }, qada: { ...DEFAULTS.qada, ...(saved.qada || {}) }, goals: { ...DEFAULTS.goals, ...(saved.goals || {}) } });
      })
      .catch(() => setS({ ...DEFAULTS }))
      .finally(() => (ready.current = true));
  }, []);
  useEffect(() => {
    if (s && ready.current) AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {});
  }, [s]);
  const update = (patch) => setS((x) => ({ ...x, ...(typeof patch === 'function' ? patch(x) : patch) }));
  return [s, update];
}

// local calendar date (in the given time zone) as 'YYYY-MM-DD'
export function dayKey(date = new Date(), tz) {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
  } catch (e) {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
}
export const addDays = (key, n) => {
  const [y, m, d] = key.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
};
// keep only the last `keep` days of a date-keyed log
export const trimLog = (log, keep = 400) => {
  const keys = Object.keys(log || {}).sort();
  if (keys.length <= keep) return log;
  const out = {};
  keys.slice(-keep).forEach((k) => (out[k] = log[k]));
  return out;
};
