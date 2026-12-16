// Mushaf view: the Quran page by page, following the 604 pages of the Madani mushaf.
// Swipe right for the next page, as in a printed Quran. Hold an ayah to open it with
// translation and tafsir.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, FlatList, ScrollView, ActivityIndicator, useWindowDimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F, NUM, Hint } from '../ui';

const THEMES = {
  white: { label: 'White', bg: '#FFFFFF', page: '#FFFFFF', border: '#E6E1D6', text: '#1C2925', sub: '#5E6A66' },
  cream: { label: 'Cream', bg: '#F6F4EE', page: '#FFFDF7', border: '#E3D5B4', text: '#1C2925', sub: '#5E6A66' },
  sepia: { label: 'Sepia', bg: '#EADFC8', page: '#F4E9D2', border: '#D3BD8E', text: '#3A2E20', sub: '#6E5E48' },
};
const ORDER = ['cream', 'white', 'sepia'];
import { SURAHS, JUZ, surah, pageAyahs, TOTAL_PAGES, BISMILLAH, showBismillah, arabicNumber, globalIndex } from '../quran';
import { dayKey, trimLog } from '../store';

const juzOfPage = (p) => {
  const first = pageAyahs(p)[0];
  const g = globalIndex(first.s, first.a);
  let j = 1;
  JUZ.forEach(([s, a], i) => {
    if (globalIndex(s, a) <= g) j = i + 1;
  });
  return j;
};

function Page({ p, width, size, onOpen, th, onTap }) {
  const [blocks, setBlocks] = useState(null);
  useEffect(() => {
    let live = true;
    const list = pageAyahs(p);
    const ids = [...new Set(list.map((x) => x.s))];
    Promise.all(ids.map((n) => surah(n))).then((data) => {
      if (!live) return;
      const by = {};
      ids.forEach((n, i) => (by[n] = data[i]));
      // group consecutive ayahs; a new surah starts a header block
      const out = [];
      let cur = null;
      for (const { s, a } of list) {
        if (a === 1) {
          out.push({ type: 'head', s });
          cur = null;
        }
        if (!cur) {
          cur = { type: 'text', items: [] };
          out.push(cur);
        }
        cur.items.push({ s, a, ar: by[s][a - 1][0] });
      }
      setBlocks(out);
    });
    return () => (live = false);
  }, [p]);

  const first = pageAyahs(p)[0];
  return (
    <View style={{ width, flex: 1 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 8 }}>
        <Text style={{ fontFamily: F.m, fontSize: 12.5, color: th.sub }}>Juz {juzOfPage(p)}</Text>
        <Text style={{ fontFamily: F.a, fontSize: 15, color: th.sub }}>{SURAHS[first.s - 1].ar.replace('سُوْرَةُ ', '')}</Text>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <Pressable onPress={onTap} style={{ borderWidth: 1.5, borderColor: th.border, borderRadius: 14, backgroundColor: th.page, paddingHorizontal: 14, paddingVertical: 12, minHeight: 300 }}>
          {!blocks ? (
            <ActivityIndicator color={C.primary} style={{ marginTop: 60 }} />
          ) : (
            blocks.map((b, i) =>
              b.type === 'head' ? (
                <View key={`h${b.s}`} style={{ marginVertical: 8 }}>
                  <View style={{ borderWidth: 1, borderColor: C.gold, borderRadius: 10, paddingVertical: 6, alignItems: 'center', backgroundColor: C.goldSoft }}>
                    <Text style={{ fontFamily: F.ab, fontSize: 20, color: th.text }}>{SURAHS[b.s - 1].ar}</Text>
                  </View>
                  {showBismillah(b.s) && <Text style={{ fontFamily: F.q, fontSize: size, color: th.text, textAlign: 'center', marginTop: 8, lineHeight: size * 1.9 }}>{BISMILLAH}</Text>}
                </View>
              ) : (
                <Text key={`t${i}`} style={{ fontFamily: F.q, fontSize: size, lineHeight: size * 2.05, color: th.text, textAlign: 'justify', writingDirection: 'rtl' }}>
                  {b.items.map((x) => (
                    <Text key={`${x.s}:${x.a}`} onLongPress={() => onOpen(x.s, x.a)} suppressHighlighting={false}>
                      {x.ar}
                      <Text style={{ color: C.gold }}>{` ۝${arabicNumber(x.a)} `}</Text>
                    </Text>
                  ))}
                </Text>
              )
            )
          )}
        </Pressable>
        <Text style={{ textAlign: 'center', fontFamily: F.s, fontSize: 13, color: th.sub, marginTop: 10, ...NUM }}>{p}</Text>
      </ScrollView>
    </View>
  );
}

export default function Mushaf({ s, update, cfg, push, pop, page = 1 }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [cur, setCur] = useState(page);
  const [chrome, setChrome] = useState(true);
  const th = THEMES[s.mushafTheme] || THEMES.cream;
  const nextTheme = () => update({ mushafTheme: ORDER[(ORDER.indexOf(s.mushafTheme || 'cream') + 1) % ORDER.length] });
  const listRef = useRef(null);
  const size = Math.max(20, Math.min(28, (s.quran.arabicSize || 30) - 6));
  const pages = useMemo(() => Array.from({ length: TOTAL_PAGES }, (_, i) => i + 1), []);
  const counted = useRef(new Set());
  const timer = useRef(null);
  const curRef = useRef(page);

  // a page counts as read after 20 seconds on it
  useEffect(() => {
    curRef.current = cur;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (counted.current.has(cur)) return;
      counted.current.add(cur);
      const n = pageAyahs(cur).length;
      const today = dayKey(new Date(), cfg?.tz);
      update((x) => ({ readLog: trimLog({ ...(x.readLog || {}), [today]: ((x.readLog || {})[today] || 0) + n }) }));
    }, 20000);
    return () => clearTimeout(timer.current);
  }, [cur]);
  // remember the page when leaving
  useEffect(
    () => () => {
      const f = pageAyahs(curRef.current)[0];
      update((x) => ({ quran: { ...x.quran, last: { s: f.s, a: f.a, at: Date.now() } } }));
    },
    []
  );

  const onViewable = useRef(({ viewableItems }) => {
    const v = viewableItems.find((x) => x.isViewable);
    if (v) setCur(v.item);
  }).current;
  const go = (p) => listRef.current?.scrollToIndex({ index: Math.min(TOTAL_PAGES, Math.max(1, p)) - 1, animated: true });

  const f = pageAyahs(cur)[0];
  return (
    <View style={{ flex: 1, backgroundColor: th.bg, paddingTop: chrome ? 0 : insets.top }}>
      {chrome && (
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 12, paddingBottom: 6, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Pressable onPress={pop} hitSlop={12} style={{ padding: 6 }}>
          <Feather name="chevron-left" size={24} color={C.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.b, fontSize: 18, color: th.text }} numberOfLines={1}>{SURAHS[f.s - 1].name}</Text>
          <Text style={{ fontFamily: F.m, fontSize: 12, color: th.sub }}>Page {cur} of {TOTAL_PAGES}</Text>
        </View>
        <Pressable onPress={nextTheme} hitSlop={10} style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: th.page, borderWidth: 1, borderColor: th.border }}>
          <Feather name="droplet" size={15} color={th.sub} />
        </Pressable>
        <Pressable onPress={() => push('reader', { n: f.s, start: f.a })} hitSlop={10} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: C.primarySoft }}>
          <Feather name="list" size={15} color={C.primary} />
          <Text style={{ fontFamily: F.s, fontSize: 12.5, color: C.primary }}>Translation</Text>
        </Pressable>
      </View>
      )}
      {chrome && (
        <View style={{ paddingHorizontal: 16 }}>
          <Hint s={s} update={update} id="mushaf" icon="book-open" text="Swipe right for the next page. Hold an ayah for its translation and tafsir. Tap the page to hide the bars, and the drop icon changes the page colour." style={{ marginBottom: 4 }} />
        </View>
      )}
      <FlatList
        ref={listRef}
        data={pages}
        horizontal
        inverted
        pagingEnabled
        keyExtractor={(p) => String(p)}
        initialScrollIndex={page - 1}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        windowSize={3}
        initialNumToRender={1}
        maxToRenderPerBatch={2}
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewable}
        viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
        extraData={th}
        renderItem={({ item }) => <Page p={item} width={width} size={size} th={th} onTap={() => setChrome((v) => !v)} onOpen={(n, a) => push('reader', { n, start: a })} />}
      />
      {chrome && (
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 6, paddingBottom: insets.bottom + 10 }}>
        <Pressable onPress={() => go(cur + 1)} disabled={cur >= TOTAL_PAGES} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, opacity: cur >= TOTAL_PAGES ? 0.3 : 1 }}>
          <Feather name="chevron-left" size={18} color={C.primary} />
          <Text style={{ fontFamily: F.s, fontSize: 13.5, color: C.primary }}>Next page</Text>
        </Pressable>
        <Text style={{ fontFamily: F.r, fontSize: 12, color: th.sub }}>Tap the page for full screen</Text>
        <Pressable onPress={() => go(cur - 1)} disabled={cur <= 1} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, opacity: cur <= 1 ? 0.3 : 1 }}>
          <Text style={{ fontFamily: F.s, fontSize: 13.5, color: C.primary }}>Previous</Text>
          <Feather name="chevron-right" size={18} color={C.primary} />
        </Pressable>
      </View>
      )}
    </View>
  );
}
