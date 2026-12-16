// Small helpers for the prayer tracker, Quran habit and daily goals.
import { dayKey, addDays } from './store';
import { SALAH } from './prayer';
import { TOTAL_AYAHS, fromGlobal, globalIndex } from './quran';

export const STATUS = {
  ontime: { label: 'On time', color: '#1D6B56', soft: '#E5F0EA', icon: 'check' },
  late: { label: 'Late', color: '#B48A3C', soft: '#F6EEDC', icon: 'clock' },
  missed: { label: 'Missed', color: '#B5453A', soft: '#F8E6E3', icon: 'x' },
};

export const prayedCount = (day) => SALAH.filter((k) => day?.[k] === 'ontime' || day?.[k] === 'late').length;

// consecutive days (ending today, or yesterday if today isn't complete yet) with all five prayed
export function prayerStreak(prayed, today) {
  let k = prayedCount(prayed?.[today]) === 5 ? today : addDays(today, -1);
  let n = 0;
  while (prayedCount(prayed?.[k]) === 5) {
    n++;
    k = addDays(k, -1);
  }
  return n;
}

export function lastDays(today, n) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) out.push(addDays(today, -i));
  return out;
}

export function monthStats(prayed, today) {
  const days = lastDays(today, 30);
  let on = 0, late = 0, missed = 0, logged = 0;
  days.forEach((d) => SALAH.forEach((k) => {
    const v = prayed?.[d]?.[k];
    if (v) logged++;
    if (v === 'ontime') on++;
    else if (v === 'late') late++;
    else if (v === 'missed') missed++;
  }));
  return { on, late, missed, logged, pct: logged ? Math.round((on / logged) * 100) : 0 };
}

export function readStreak(readLog, today) {
  let k = (readLog?.[today] || 0) > 0 ? today : addDays(today, -1);
  let n = 0;
  while ((readLog?.[k] || 0) > 0) {
    n++;
    k = addDays(k, -1);
  }
  return n;
}

// Khatm plan: { start: 'YYYY-MM-DD', days, startIndex }
export function khatmStatus(khatm, last, today) {
  if (!khatm) return null;
  const pos = last ? globalIndex(last.s, last.a) + 1 : 0; // ayahs completed from the beginning
  const [y1, m1, d1] = khatm.start.split('-').map(Number);
  const [y2, m2, d2] = today.split('-').map(Number);
  const dayNo = Math.max(1, Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000) + 1);
  const span = TOTAL_AYAHS - khatm.startIndex;
  const perDay = Math.ceil(span / khatm.days);
  const targetToday = Math.min(TOTAL_AYAHS, khatm.startIndex + perDay * Math.min(dayNo, khatm.days));
  const done = Math.max(0, pos - khatm.startIndex);
  const diff = pos - targetToday; // >0 ahead, <0 behind
  const target = fromGlobal(Math.max(0, targetToday - 1));
  return {
    dayNo: Math.min(dayNo, khatm.days),
    overdue: dayNo > khatm.days && pos < TOTAL_AYAHS,
    perDay,
    pages: Math.max(1, Math.round(perDay / 10.3)),
    pct: Math.min(100, Math.round((done / span) * 100)),
    diff,
    target, // { s, a } to reach by the end of today
    finished: pos >= TOTAL_AYAHS,
  };
}

export const todayKey = (cfg) => dayKey(new Date(), cfg?.tz);

// Mark a prayer for a day. Choosing the same status again clears it. "Missed" adds to qada.
export function prayerPatch(x, day, k, v) {
  const cur = x.prayed?.[day]?.[k];
  const next = cur === v ? undefined : v;
  const dayLog = { ...(x.prayed?.[day] || {}) };
  if (next) dayLog[k] = next;
  else delete dayLog[k];
  const qada = { ...x.qada };
  if (cur === 'missed' && next !== 'missed') qada[k] = Math.max(0, (qada[k] || 0) - 1);
  if (next === 'missed' && cur !== 'missed') qada[k] = (qada[k] || 0) + 1;
  const prayed = { ...(x.prayed || {}), [day]: dayLog };
  const keys = Object.keys(prayed).sort();
  if (keys.length > 400) keys.slice(0, keys.length - 400).forEach((kk) => delete prayed[kk]);
  return { prayed, qada };
}
