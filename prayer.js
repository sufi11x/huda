// Prayer times: adhan-js (high-precision astronomical calculation).
// Madhab only changes Asr (Hanafi: shadow = 2x object; Shafi'i, Maliki, Hanbali: 1x).
// Fajr/Isha depend on the calculation authority, chosen from the user's country unless set by hand.
import * as Adhan from 'adhan';
import umalqura from '@umalqura/core';

export const PRAYERS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
export const SALAH = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
export const LABEL = { fajr: 'Fajr', sunrise: 'Sunrise', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };
export const ARABIC = { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };

// Friday in the given time zone?
export const isFriday = (date, tz) => {
  try {
    return new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short' }).format(date) === 'Fri';
  } catch (e) {
    return date.getDay() === 5;
  }
};
// On Fridays Dhuhr is shown as Jumu'ah
export const nameOf = (k, date, tz) => (k === 'dhuhr' && date && isFriday(date, tz) ? 'Jumu‘ah' : LABEL[k]);
export const arabicOf = (k, date, tz) => (k === 'dhuhr' && date && isFriday(date, tz) ? 'الجمعة' : ARABIC[k]);

// Asr rule by region (adhan.js names: 'hanafi' = later Asr, 'shafii' = earlier Asr)
export const ASR_LABEL = { hanafi: 'Later Asr', shafii: 'Earlier Asr' };

export const METHODS = [
  { key: 'MuslimWorldLeague', label: 'Muslim World League', note: 'Fajr 18°, Isha 17° · Europe, Far East, default' },
  { key: 'UmmAlQura', label: 'Umm al-Qura, Makkah', note: 'Fajr 18.5°, Isha 90 min after Maghrib (120 in Ramadan) · Saudi Arabia' },
  { key: 'Karachi', label: 'University of Islamic Sciences, Karachi', note: 'Fajr 18°, Isha 18° · Pakistan, India, Bangladesh, Afghanistan' },
  { key: 'NorthAmerica', label: 'ISNA (North America)', note: 'Fajr 15°, Isha 15° · USA, Canada' },
  { key: 'MoonsightingCommittee', label: 'Moonsighting Committee', note: 'Seasonal adjustments · UK and high latitudes' },
  { key: 'Egyptian', label: 'Egyptian General Authority', note: 'Fajr 19.5°, Isha 17.5° · Africa, Syria, Lebanon' },
  { key: 'Dubai', label: 'Dubai', note: 'UAE' },
  { key: 'Kuwait', label: 'Kuwait', note: 'Kuwait' },
  { key: 'Qatar', label: 'Qatar', note: 'Qatar' },
  { key: 'Singapore', label: 'Singapore, Malaysia, Indonesia', note: 'Fajr 20°, Isha 18°' },
  { key: 'Turkey', label: 'Diyanet, Turkey', note: 'Turkey' },
];

// country code → authority most mosques there follow
const BY_COUNTRY = {
  SA: 'UmmAlQura', YE: 'UmmAlQura', BH: 'UmmAlQura', OM: 'UmmAlQura',
  PK: 'Karachi', IN: 'Karachi', BD: 'Karachi', AF: 'Karachi', NP: 'Karachi', LK: 'Karachi',
  US: 'NorthAmerica', CA: 'NorthAmerica', MX: 'NorthAmerica',
  GB: 'MoonsightingCommittee', IE: 'MoonsightingCommittee',
  EG: 'Egyptian', SD: 'Egyptian', LY: 'Egyptian', SY: 'Egyptian', LB: 'Egyptian', IQ: 'Egyptian', JO: 'Egyptian', PS: 'Egyptian', DZ: 'Egyptian', MA: 'Egyptian', TN: 'Egyptian', NG: 'Egyptian', SO: 'Egyptian',
  AE: 'Dubai', KW: 'Kuwait', QA: 'Qatar',
  SG: 'Singapore', MY: 'Singapore', ID: 'Singapore', BN: 'Singapore',
  TR: 'Turkey', AZ: 'Turkey',
};
export const methodForCountry = (cc) => BY_COUNTRY[(cc || '').toUpperCase()] || 'MuslimWorldLeague';
// Asr follows the region's common practice: later Asr (shadow twice the object) where it is standard
// (South and Central Asia, Turkey), earlier Asr (shadow equal to the object) everywhere else.
const HANAFI = ['PK', 'IN', 'BD', 'AF', 'TR', 'AZ', 'UZ', 'TJ', 'KZ', 'KG', 'TM'];
export const madhabForCountry = (cc) => (HANAFI.includes((cc || '').toUpperCase()) ? 'hanafi' : 'shafii');

export const HIGH_LAT = [
  { key: 'auto', label: 'Automatic' },
  { key: 'MiddleOfTheNight', label: 'Middle of the night' },
  { key: 'SeventhOfTheNight', label: 'One-seventh of the night' },
  { key: 'TwilightAngle', label: 'Twilight angle' },
];

export function hijri(date = new Date(), adjustDays = 0) {
  const d = new Date(date.getTime() + adjustDays * 86400000);
  const h = umalqura(d);
  return { y: h.hy, m: h.hm, d: h.hd, monthName: HIJRI_MONTHS[h.hm - 1] };
}
export const HIJRI_MONTHS = ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', "Sha'ban", 'Ramadan', 'Shawwal', "Dhu al-Qi'dah", 'Dhu al-Hijjah'];

function params(cfg, date) {
  const p = (Adhan.CalculationMethod[cfg.method] || Adhan.CalculationMethod.MuslimWorldLeague)();
  p.madhab = cfg.madhab === 'hanafi' ? Adhan.Madhab.Hanafi : Adhan.Madhab.Shafi;
  if (cfg.highLat && cfg.highLat !== 'auto') p.highLatitudeRule = Adhan.HighLatitudeRule[cfg.highLat];
  else p.highLatitudeRule = Adhan.HighLatitudeRule.recommended(new Adhan.Coordinates(cfg.lat, cfg.lng));
  // Umm al-Qura: Isha is 120 minutes after Maghrib during Ramadan
  if (cfg.method === 'UmmAlQura' && hijri(date, cfg.hijriAdjust || 0).m === 9) p.ishaInterval = 120;
  const adj = cfg.adjust || {};
  p.adjustments = { fajr: adj.fajr || 0, sunrise: adj.sunrise || 0, dhuhr: adj.dhuhr || 0, asr: adj.asr || 0, maghrib: adj.maghrib || 0, isha: adj.isha || 0 };
  return p;
}

// `day` is any Date within the wanted calendar day in the user's time zone.
export function timesFor(cfg, day = new Date()) {
  if (cfg?.lat == null) return null;
  const coords = new Adhan.Coordinates(cfg.lat, cfg.lng);
  const { y, m, d } = ymdIn(day, cfg.tz);
  const date = new Date(Date.UTC(y, m - 1, d, 12)); // adhan only reads the y/m/d
  const pt = new Adhan.PrayerTimes(coords, date, params(cfg, day));
  const sunnah = new Adhan.SunnahTimes(pt);
  const t = {};
  for (const k of PRAYERS) t[k] = pt[k];
  t.midnight = sunnah.middleOfTheNight;
  t.lastThird = sunnah.lastThirdOfTheNight;
  return t;
}

// when each prayer's time ends (Fajr at sunrise, Isha at Islamic midnight)
export function endOf(name, t, tomorrow) {
  return { fajr: t.sunrise, sunrise: t.dhuhr, dhuhr: t.asr, asr: t.maghrib, maghrib: t.isha, isha: t.midnight || tomorrow?.fajr }[name];
}

export function current(cfg, now = new Date()) {
  const today = timesFor(cfg, now);
  if (!today) return null;
  const tomorrow = timesFor(cfg, new Date(now.getTime() + 86400000));
  const yesterday = timesFor(cfg, new Date(now.getTime() - 86400000));
  let next = null;
  for (const k of SALAH) if (today[k] > now) { next = { name: k, at: today[k] }; break; }
  if (!next) next = { name: 'fajr', at: tomorrow.fajr };
  let cur = null;
  for (const k of [...SALAH].reverse()) if (today[k] <= now) { cur = { name: k, at: today[k], ends: endOf(k, today, tomorrow) }; break; }
  if (!cur && yesterday) cur = { name: 'isha', at: yesterday.isha, ends: yesterday.midnight };
  if (cur && cur.ends && cur.ends <= now) cur = { ...cur, ended: true };
  return { today, tomorrow, next, current: cur };
}

export function qibla(lat, lng) {
  return Adhan.Qibla(new Adhan.Coordinates(lat, lng));
}

// distance to the Kaaba in km
export function kaabaDistance(lat, lng) {
  const R = 6371, toR = (x) => (x * Math.PI) / 180;
  const dLat = toR(21.4225 - lat), dLng = toR(39.8262 - lng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toR(lat)) * Math.cos(toR(21.4225)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// ── time zone helpers (all display goes through the chosen zone) ──
export function ymdIn(date, tz) {
  try {
    const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz || undefined, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
    const g = (t) => Number(p.find((x) => x.type === t).value);
    return { y: g('year'), m: g('month'), d: g('day') };
  } catch (e) {
    return { y: date.getFullYear(), m: date.getMonth() + 1, d: date.getDate() };
  }
}
export function fmtTime(date, tz, h24 = false) {
  if (!date) return '--:--';
  try {
    return new Intl.DateTimeFormat('en-US', { timeZone: tz || undefined, hour: h24 ? '2-digit' : 'numeric', minute: '2-digit', hour12: !h24 }).format(date);
  } catch (e) {
    const h = date.getHours(), m = String(date.getMinutes()).padStart(2, '0');
    return h24 ? `${String(h).padStart(2, '0')}:${m}` : `${h % 12 || 12}:${m} ${h < 12 ? 'AM' : 'PM'}`;
  }
}
export function fmtDate(date, tz, opts = { weekday: 'long', day: 'numeric', month: 'long' }) {
  try {
    return new Intl.DateTimeFormat('en-GB', { timeZone: tz || undefined, ...opts }).format(date);
  } catch (e) {
    return date.toDateString();
  }
}
export function untilText(ms) {
  if (ms < 0) ms = 0;
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000);
  return h > 0 ? `${h}h ${String(m).padStart(2, '0')}m` : m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
}
export const deviceTz = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch (e) {
    return 'UTC';
  }
};
