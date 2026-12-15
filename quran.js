// Quran text (KFGQPC Hafs, Madinah), Pickthall and Yusuf Ali (1934) translations, and Tafsir
// Ibn Kathir (Arabic). Shipped inside the app as data files and read only when needed.
import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { Platform } from 'react-native';
import { QURAN, TAFSIR } from './assetIndex';
import SURAHS from './data/surahs.json';
import JUZ from './data/juz.json';

export { SURAHS, JUZ };
export const TRANSLATIONS = [
  { key: 1, label: 'Pickthall', note: 'Marmaduke Pickthall, 1930' },
  { key: 2, label: 'Yusuf Ali', note: 'Abdullah Yusuf Ali, original 1934 edition' },
];

const cache = { q: {}, t: {} };
async function readAsset(mod) {
  const a = Asset.fromModule(mod);
  if (Platform.OS === 'web') return (await fetch(a.uri)).text();
  if (!a.localUri) await a.downloadAsync();
  return new File(a.localUri).text();
}

// → [[arabic, pickthall, yusufAli], ...] for one surah
export async function surah(n) {
  if (!cache.q[n]) cache.q[n] = JSON.parse(await readAsset(QURAN[n]));
  return cache.q[n];
}

// Ibn Kathir explains ayahs in groups; returns the commentary covering ayah `a`
// plus the range of ayahs that group covers.
export async function tafsir(n, a) {
  if (!cache.t[n]) cache.t[n] = JSON.parse(await readAsset(TAFSIR[n]));
  const arr = cache.t[n];
  let i = a - 1;
  while (i > 0 && arr[i] === 0) i--;
  let j = a - 1;
  while (j + 1 < arr.length && arr[j + 1] === 0) j++;
  return { text: arr[i] || '', from: i + 1, to: j + 1 };
}

export const BISMILLAH = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';
// Bismillah is its own ayah only in Al-Fatiha; At-Tawbah has none.
export const showBismillah = (n) => n !== 1 && n !== 9;

export function arabicNumber(n) {
  return String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
}

// Juz for a surah/ayah position
export function juzOf(s, a) {
  let j = 1;
  for (let i = 0; i < JUZ.length; i++) {
    const [js, ja] = JUZ[i];
    if (s > js || (s === js && a >= ja)) j = i + 1;
  }
  return j;
}

export const TOTAL_AYAHS = 6236;
// ayah index 0..6235 across the whole Quran (for khatm progress)
const starts = [];
{
  let acc = 0;
  for (const s of SURAHS) (starts[s.n] = acc), (acc += s.ayahs);
}
export const globalIndex = (s, a) => starts[s] + a - 1;
export function fromGlobal(i) {
  for (let s = 114; s >= 1; s--) if (starts[s] <= i) return { s, a: i - starts[s] + 1 };
  return { s: 1, a: 1 };
}

export function searchSurahs(q) {
  const t = q.trim().toLowerCase().replace(/[-'\s]/g, '');
  if (!t) return SURAHS;
  if (/^\d+$/.test(t)) return SURAHS.filter((s) => String(s.n).startsWith(t));
  return SURAHS.filter((s) => s.name.toLowerCase().replace(/[-'\s]/g, '').includes(t) || s.en.toLowerCase().replace(/[-'\s]/g, '').includes(t));
}
