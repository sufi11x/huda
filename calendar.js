// Islamic calendar with authentic occasions only: those established in the Quran and the Sunnah.
// Dates follow the Umm al-Qura calendar; local moon sighting can differ by a day (adjustable in Settings).
import { hijri } from './prayer';

export const MONTH_NOTES = {
  1: 'Muharram, “the sacred month of Allah”. The best fasting after Ramadan is in this month.',
  7: 'Rajab is one of the four sacred months.',
  8: 'The Prophet ﷺ fasted more in Sha‘ban than in any month besides Ramadan.',
  9: 'The month of fasting, the Quran and Laylat al-Qadr.',
  10: 'Fast six days of Shawwal after Eid: it is like fasting the whole year.',
  11: 'Dhul Qa‘dah is one of the four sacred months.',
  12: 'Dhul Hijjah: the month of Hajj. Its first ten days are the best days of the year.',
};
const MONTH_SRC = { 1: 'Sahih Muslim 1163', 7: 'Quran 9:36; Sahih al-Bukhari 4662', 8: 'Sahih al-Bukhari 1969', 9: 'Quran 2:185', 10: 'Sahih Muslim 1164', 11: 'Quran 9:36; Sahih al-Bukhari 4662', 12: 'Sahih al-Bukhari 969' };
export const monthSource = (m) => MONTH_SRC[m];

// kind: 'eid' | 'fast' | 'night' | 'season' | 'info'
export function eventsFor(h, weekday) {
  const { m, d } = h;
  const out = [];
  const add = (e) => out.push(e);
  if (m === 1 && d === 1) add({ kind: 'info', icon: 'calendar', title: 'New Hijri year', note: 'The first day of Muharram. There is no special act of worship for this day.', src: '' });
  if (m === 1 && d === 9) add({ kind: 'fast', icon: 'sun', home: true, title: 'Fast of Tasu‘a (9 Muharram)', note: 'The Prophet ﷺ intended to fast the 9th along with Ashura.', src: 'Sahih Muslim 1134' });
  if (m === 1 && d === 10) add({ kind: 'fast', icon: 'sun', home: true, title: 'Day of Ashura (10 Muharram)', note: 'Fasting it expiates the sins of the previous year.', src: 'Sahih Muslim 1162' });
  if (m === 9 && d === 1) add({ kind: 'season', icon: 'moon', home: true, title: 'Ramadan begins', note: 'Whoever fasts Ramadan with faith and hope of reward, his past sins are forgiven.', src: 'Sahih al-Bukhari 38' });
  if (m === 9 && d >= 20 && d <= 29) {
    const night = d + 1; // the night after this day's Maghrib
    const odd = night % 2 === 1;
    add({ kind: 'night', icon: 'star', home: odd, title: odd ? `Tonight is the ${night}th night` : d === 20 ? 'The last ten nights begin tonight' : 'Last ten nights of Ramadan', short: odd ? 'An odd night: seek Laylat al-Qadr tonight, from Maghrib.' : undefined, note: odd ? 'Laylat al-Qadr is sought in the odd nights of the last ten. The night begins at Maghrib.' : 'Strive in worship, as the Prophet ﷺ did in the last ten nights.', src: 'Sahih al-Bukhari 2017, 2024' });
  }
  if (m === 10 && d === 1) add({ kind: 'eid', icon: 'gift', home: true, title: 'Eid al-Fitr', note: 'Eid Mubarak. Fasting is not allowed today. Give Zakat al-Fitr before the Eid prayer.', src: 'Sahih al-Bukhari 1503, 1990' });
  if (m === 12 && d >= 1 && d <= 9) add({ kind: 'season', icon: 'trending-up', home: d === 1, title: 'First ten days of Dhul Hijjah', short: 'The best days of the year: increase in good deeds and dhikr.', note: 'No days in which good deeds are more beloved to Allah. Say takbir, tahlil and tahmid often.', src: 'Sahih al-Bukhari 969' });
  if (m === 12 && d === 8) add({ kind: 'info', icon: 'map', title: 'Day of Tarwiyah', note: 'Pilgrims head to Mina; the days of Hajj begin.', src: 'Sahih Muslim 1218' });
  if (m === 12 && d === 9) add({ kind: 'fast', icon: 'sun', home: true, title: 'Day of Arafah', note: 'Fasting it (for those not on Hajj) expiates the sins of the year before and the year after. The best dua is the dua of Arafah.', src: 'Sahih Muslim 1162; Jami‘ at-Tirmidhi 3585' });
  if (m === 12 && d === 10) add({ kind: 'eid', icon: 'gift', home: true, title: 'Eid al-Adha', note: 'Eid Mubarak. The day of sacrifice. Fasting is not allowed today.', src: 'Sahih al-Bukhari 5545' });
  if (m === 12 && d >= 11 && d <= 13) add({ kind: 'season', icon: 'volume-2', home: true, title: 'Days of Tashriq', short: 'Days of eating, drinking and remembering Allah. No fasting.', note: 'Days of eating, drinking and remembrance of Allah. Fasting is not allowed. Say takbir after the prayers.', src: 'Sahih Muslim 1141' });
  if ((d === 13 || d === 14 || d === 15) && !(m === 12 && d === 13) && m !== 9) add({ kind: 'fast', icon: 'circle', home: true, title: `White Day (${d}th)`, short: 'Sunnah to fast the 13th, 14th and 15th of each month.', note: 'Fasting three days each month is like fasting the whole year; the Prophet ﷺ recommended the 13th, 14th and 15th.', src: 'Sunan an-Nasa’i 2420; Sahih al-Bukhari 1979' });
  if (weekday === 5) add({ kind: 'info', icon: 'sun', title: 'Jumu‘ah', note: 'Recite Surah Al-Kahf, send many blessings on the Prophet ﷺ, and seek the hour of acceptance.', src: 'Sahih al-Bukhari 935' });
  return out;
}

const dayOnly = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
export const addDaysDate = (date, n) => {
  const d = dayOnly(date);
  d.setDate(d.getDate() + n);
  return d;
};

export function eventsOn(date, adjust = 0) {
  const today = eventsFor(hijri(date, adjust), date.getDay());
  // fasts need an intention and suhoor, so mention tomorrow's fast today
  const tmr = addDaysDate(date, 1);
  const next = eventsFor(hijri(tmr, adjust), tmr.getDay())
    .filter((e) => e.kind === 'fast' || e.kind === 'eid' || e.title === 'Ramadan begins')
    .filter((e) => !today.some((x) => x.title === e.title))
    .map((e) => ({ ...e, title: `Tomorrow: ${e.title}`, short: e.kind === 'fast' ? 'A Sunnah fast. Make your intention and eat suhoor.' : e.note }));
  return [...today, ...next];
}

// The Gregorian days of the Hijri month that contains `date`
export function hijriMonth(date, adjust = 0) {
  const h = hijri(date, adjust);
  const first = addDaysDate(date, -(h.d - 1));
  const days = [];
  for (let i = 0; i < 31; i++) {
    const g = addDaysDate(first, i);
    const hh = hijri(g, adjust);
    if (hh.m !== h.m) break;
    days.push({ g, h: hh, events: eventsFor(hh, g.getDay()).filter((e) => e.kind !== 'info' || e.title !== 'Jumu‘ah') });
  }
  return { y: h.y, m: h.m, monthName: h.monthName, days };
}

// Upcoming major occasions from `date` onwards (within roughly a year)
export function upcoming(date, adjust = 0, limit = 8) {
  const out = [];
  let lastTitle = '';
  for (let i = 0; i < 370 && out.length < limit; i++) {
    const g = addDaysDate(date, i);
    const h = hijri(g, adjust);
    const ev = eventsFor(h, g.getDay()).filter((e) => e.kind === 'eid' || (e.kind === 'fast' && !e.title.startsWith('White')) || (e.kind === 'season' && (e.title === 'Ramadan begins' || (e.title.startsWith('First ten') && h.d === 1))));
    ev.forEach((e) => {
      if (e.title === lastTitle) return;
      lastTitle = e.title;
      out.push({ ...e, g, h, inDays: i });
    });
  }
  return out;
}
