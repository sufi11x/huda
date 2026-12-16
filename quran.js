// Quran text (KFGQPC Hafs, Madinah), Pickthall and Yusuf Ali (1934) translations, and Tafsir
// Ibn Kathir (Arabic). Shipped inside the app as data files and read only when needed.
import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { Platform } from 'react-native';
import { QURAN, TAFSIR, SEARCH } from './assetIndex';
import PAGES from './data/pages.json';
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

// ── search: English (both translations) and Arabic (without vowel marks)
const TASH = /[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED\u0640\u08D3-\u08FF\u06E5\u06E6]/g;
export const normArabic = (t) =>
  t.replace(/\u0670/g, 'ا').replace(TASH, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/اا/g, 'ا').replace(/\s+/g, ' ').trim();
let searchData = null;
export async function loadSearch() {
  if (!searchData) searchData = JSON.parse(await readAsset(SEARCH));
  return searchData;
}
// → [{ s, a, i, text, field }] up to `limit` results; field 1/2 = translation, 3 = Arabic
export async function searchAyahs(q, limit = 200) {
  const data = await loadSearch();
  const raw = q.trim();
  if (raw.length < 2) return { results: [], total: 0 };
  const arabic = /[\u0600-\u06FF]/.test(raw);
  // alifs are ignored in Arabic search, so spellings like الرحمن / الرحمان both match
  const needle = arabic ? normArabic(raw).replace(/ا/g, '') : raw.toLowerCase();
  const words = arabic ? null : needle.split(/\s+/).filter(Boolean);
  const results = [];
  let total = 0;
  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    let field = 0;
    if (arabic) field = row[2].includes(needle) ? 3 : 0;
    else {
      for (const f of [0, 1]) {
        const t = row[f].toLowerCase();
        if (words.every((w) => t.includes(w))) { field = f + 1; break; }
      }
    }
    if (field) {
      total++;
      if (results.length < limit) {
        const { s, a } = fromGlobal(i);
        results.push({ s, a, i, field });
      }
    }
  }
  return { results, total };
}

// ── Mushaf pages (Madani, 604 pages): PAGES[p-1] = global index of the page's first ayah
export const TOTAL_PAGES = 604;
export const pageOf = (s, a) => {
  const g = globalIndex(s, a);
  let lo = 0, hi = PAGES.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (PAGES[mid] <= g) lo = mid;
    else hi = mid - 1;
  }
  return lo + 1;
};
// → list of { s, a } on page p
export function pageAyahs(p) {
  const from = PAGES[p - 1];
  const to = p < TOTAL_PAGES ? PAGES[p] : TOTAL_AYAHS;
  const out = [];
  for (let i = from; i < to; i++) out.push(fromGlobal(i));
  return out;
}
