// Everything the app remembers, saved on the phone only.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';

export const DEFAULTS = {
  onboarded: false,
  place: null, // { city, country, cc, lat, lng, source: 'gps'|'city', at }
  tz: 'auto', // 'auto' = the phone's time zone, or an IANA zone
  method: null, // null = automatic from country
  madhab: null, // 'hanafi' | 'shafii' | 'maliki' | 'hanbali'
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
};

const KEY = 'huda:settings';

export function useSettings() {
  const [s, setS] = useState(null);
  const ready = useRef(false);
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => {
        const saved = JSON.parse(v || 'null') || {};
        setS({ ...DEFAULTS, ...saved, alerts: { ...DEFAULTS.alerts, ...(saved.alerts || {}) }, quran: { ...DEFAULTS.quran, ...(saved.quran || {}) }, tasbih: { ...DEFAULTS.tasbih, ...(saved.tasbih || {}) } });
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
