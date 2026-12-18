import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, FlatList, TextInput, ActivityIndicator, Share, Linking } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { C, F, NUM, Screen, Card, Sheet, Segmented, AyahMark, Toggle, Label, Hint } from '../ui';
import { SURAHS, JUZ, surah, tafsir, BISMILLAH, showBismillah, arabicNumber, searchSurahs, TRANSLATIONS, pageOf } from '../quran';
import { dayKey, trimLog } from '../store';
import { reportMistake } from '../report';

export function QuranList({ s, push }) {
  const [mode, setMode] = useState('surah');
  const [q, setQ] = useState('');
  const list = useMemo(() => searchSurahs(q), [q]);
  const last = s.quran.last;
  const marks = s.quran.bookmarks || [];
  return (
    <Screen
      title="The Quran"
      sub="Arabic · Pickthall · Yusuf Ali · Tafsir Ibn Kathir"
      scroll={false}
      right={
        <Pressable onPress={() => push('qsearch')} hitSlop={10} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="search" size={18} color={C.text} />
        </Pressable>
      }
    >
      <View style={{ paddingHorizontal: 16 }}>
        {!!last && (
          <Card onPress={() => push('reader', { n: last.s, start: last.a })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.primary, borderColor: C.primary }}>
            <Feather name="bookmark" size={20} color="#fff" />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.r, fontSize: 12, color: 'rgba(255,255,255,0.75)' }}>Continue reading</Text>
              <Text style={{ fontFamily: F.b, fontSize: 16, color: '#fff', marginTop: 2 }}>
                {SURAHS[last.s - 1].name} · Ayah {last.a}
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color="#fff" />
          </Card>
        )}
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
          <Pressable onPress={() => push('mushaf', { page: last ? pageOf(last.s, last.a) : 1 })} style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.goldSoft, borderRadius: 14, padding: 12, opacity: pressed ? 0.8 : 1 })}>
            <Feather name="book" size={18} color={C.gold} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.s, fontSize: 14, color: C.text }}>Mushaf view</Text>
              <Text style={{ fontFamily: F.r, fontSize: 12, color: C.sub }}>Page by page, 604 pages</Text>
            </View>
          </Pressable>
          <Pressable onPress={() => push('qsearch')} style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.primarySoft, borderRadius: 14, padding: 12, opacity: pressed ? 0.8 : 1 })}>
            <Feather name="search" size={18} color={C.primary} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.s, fontSize: 14, color: C.text }}>Search ayahs</Text>
              <Text style={{ fontFamily: F.r, fontSize: 12, color: C.sub }}>By word or topic</Text>
            </View>
          </Pressable>
        </View>
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { key: 'surah', label: 'Surah' },
            { key: 'juz', label: 'Juz' },
            { key: 'marks', label: `Bookmarks${marks.length ? ` (${marks.length})` : ''}` },
          ]}
          style={{ marginBottom: 10 }}
        />
        {mode === 'surah' && (
          <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.line, paddingHorizontal: 12, marginBottom: 6 }}>
            <Feather name="search" size={17} color={C.faint} />
            <TextInput value={q} onChangeText={setQ} placeholder="Search surah name or number" placeholderTextColor={C.faint} style={{ flex: 1, fontFamily: F.m, fontSize: 15, color: C.text, paddingVertical: 11, paddingHorizontal: 8 }} />
          </View>
        )}
      </View>
      {mode === 'surah' && (
        <FlatList
          ListHeaderComponent={
            q.trim().length >= 2 && !/^\d+$/.test(q.trim()) ? (
              <Pressable onPress={() => push('qsearch', { q })} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.line }}>
                <Feather name="search" size={16} color={C.primary} />
                <Text style={{ flex: 1, fontFamily: F.s, fontSize: 14.5, color: C.primary }}>Search ayahs for “{q.trim()}”</Text>
                <Feather name="chevron-right" size={18} color={C.primary} />
              </Pressable>
            ) : null
          }
          data={list}
          keyExtractor={(x) => String(x.n)}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 150 }}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={20}
          renderItem={({ item }) => (
            <Pressable onPress={() => push('reader', { n: item.n, start: 1 })} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.line, opacity: pressed ? 0.6 : 1 })}>
              <AyahMark n={item.n} size={38} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ fontFamily: F.s, fontSize: 15.5, color: C.text }}>{item.name}</Text>
                <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginTop: 2 }}>
                  {item.en} · {item.type === 'Mecca' ? 'Makki' : 'Madani'} · {item.ayahs} ayahs
                </Text>
              </View>
              <Text style={{ fontFamily: F.a, fontSize: 19, color: C.primary }}>{item.ar.replace('سُوْرَةُ ', '')}</Text>
            </Pressable>
          )}
        />
      )}
      {mode === 'juz' && (
        <FlatList
          data={JUZ.map((x, i) => ({ j: i + 1, s: x[0], a: x[1] }))}
          keyExtractor={(x) => String(x.j)}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 150 }}
          renderItem={({ item }) => (
            <Pressable onPress={() => push('reader', { n: item.s, start: item.a })} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line, opacity: pressed ? 0.6 : 1 })}>
              <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.b, color: C.primary, fontSize: 14 }}>{item.j}</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ fontFamily: F.s, fontSize: 15.5, color: C.text }}>Juz {item.j}</Text>
                <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginTop: 2 }}>
                  Starts at {SURAHS[item.s - 1].name} {item.s}:{item.a}
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={C.faint} />
            </Pressable>
          )}
        />
      )}
      {mode === 'marks' && (
        <FlatList
          data={marks}
          keyExtractor={(x) => `${x.s}:${x.a}`}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 150 }}
          ListEmptyComponent={<Text style={{ fontFamily: F.r, color: C.sub, textAlign: 'center', marginTop: 40, lineHeight: 21 }}>No bookmarks yet.{'\n'}Tap the bookmark icon on any ayah to save it here.</Text>}
          renderItem={({ item }) => (
            <Pressable onPress={() => push('reader', { n: item.s, start: item.a })} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line, gap: 12 }}>
              <Feather name="bookmark" size={18} color={C.gold} />
              <Text style={{ flex: 1, fontFamily: F.s, fontSize: 15, color: C.text }}>
                {SURAHS[item.s - 1].name} · {item.s}:{item.a}
              </Text>
              <Feather name="chevron-right" size={18} color={C.faint} />
            </Pressable>
          )}
        />
      )}
    </Screen>
  );
}

function TafsirSheet({ open, onClose, n, a }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    if (!open) return;
    setData(null);
    tafsir(n, a).then(setData).catch(() => setData({ text: '', from: a, to: a }));
  }, [open, n, a]);
  const paras = useMemo(() => (data?.text ? data.text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean) : []), [data]);
  return (
    <Sheet visible={open} onClose={onClose} title={`Tafsir Ibn Kathir · ${n}:${data && data.from !== data.to ? `${data.from}–${data.to}` : a}`} full>
      <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginBottom: 8, lineHeight: 18 }}>
        Original Arabic of Tafsir al-Qur'an al-'Azim by Imam Ibn Kathir (d. 774 AH).{data && data.from !== data.to ? ` This passage explains ayahs ${data.from} to ${data.to} together.` : ''}
      </Text>
      <Pressable onPress={() => Linking.openURL(`https://quran.com/${n}:${a}/tafsirs/en-tafisr-ibn-kathir`).catch(() => {})} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.primarySoft, borderRadius: 12, padding: 12, marginBottom: 12, opacity: pressed ? 0.8 : 1 })}>
        <Feather name="globe" size={17} color={C.primary} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.s, fontSize: 14, color: C.primary }}>Read in English on Quran.com</Text>
          <Text style={{ fontFamily: F.r, fontSize: 12, color: C.sub, marginTop: 1 }}>Tafsir Ibn Kathir (abridged) for {n}:{a}</Text>
        </View>
        <Feather name="external-link" size={16} color={C.primary} />
      </Pressable>
      <Pressable onPress={() => reportMistake('Tafsir Ibn Kathir', `${n}:${a}`, data?.text?.slice(0, 300))} hitSlop={6} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-end', marginBottom: 8 }}>
        <Feather name="flag" size={13} color={C.faint} />
        <Text style={{ fontFamily: F.m, fontSize: 12.5, color: C.faint }}>Report a mistake</Text>
      </Pressable>
      {!data ? (
        <ActivityIndicator color={C.primary} style={{ marginTop: 30 }} />
      ) : (
        <FlatList
          data={paras}
          keyExtractor={(_, i) => String(i)}
          initialNumToRender={6}
          ListEmptyComponent={<Text style={{ fontFamily: F.r, color: C.sub, textAlign: 'center', marginTop: 30 }}>No commentary for this ayah.</Text>}
          renderItem={({ item }) => <Text style={{ fontFamily: F.a, fontSize: 19, lineHeight: 36, color: C.text, textAlign: 'right', writingDirection: 'rtl', marginBottom: 12 }}>{item}</Text>}
        />
      )}
    </Sheet>
  );
}

export function Reader({ cfg, n, start = 1, s, update, pop, push }) {
  const meta = SURAHS[n - 1];
  const [ayahs, setAyahs] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tafsirFor, setTafsirFor] = useState(null);
  const listRef = useRef(null);
  const q = s.quran;
  const tr = q.translation || 1;
  useEffect(() => {
    surah(n).then(setAyahs).catch(() => setAyahs([]));
  }, [n]);
  useEffect(() => {
    if (ayahs && start > 1) setTimeout(() => listRef.current?.scrollToIndex({ index: start - 1, animated: false, viewPosition: 0 }), 50);
  }, [ayahs]);
  const setQ = (patch) => update((x) => ({ quran: { ...x.quran, ...patch } }));
  const marked = (a) => (q.bookmarks || []).some((b) => b.s === n && b.a === a);
  const toggleMark = (a) => setQ({ bookmarks: marked(a) ? q.bookmarks.filter((b) => !(b.s === n && b.a === a)) : [{ s: n, a, at: Date.now() }, ...(q.bookmarks || [])] });
  const lastSeen = useRef(start);
  // an ayah counts as read once it has been on screen for at least 2 seconds
  const seenAt = useRef(new Map());
  const readSet = useRef(new Set());
  const onViewable = useRef(({ viewableItems }) => {
    const first = viewableItems.find((v) => v.isViewable);
    if (first) lastSeen.current = first.index + 1;
    const nowT = Date.now();
    const vis = new Set(viewableItems.filter((v) => v.isViewable).map((v) => v.index));
    for (const [i, t0] of seenAt.current) if (!vis.has(i)) {
      if (nowT - t0 >= 2000) readSet.current.add(i);
      seenAt.current.delete(i);
    }
    vis.forEach((i) => !seenAt.current.has(i) && seenAt.current.set(i, nowT));
  }).current;
  // remember position and log today's reading when leaving
  useEffect(
    () => () => {
      const nowT = Date.now();
      for (const [i, t0] of seenAt.current) if (nowT - t0 >= 2000) readSet.current.add(i);
      const read = readSet.current.size;
      const today = dayKey(new Date(), cfg?.tz);
      update((x) => ({
        quran: { ...x.quran, last: { s: n, a: lastSeen.current, at: nowT } },
        readLog: read ? trimLog({ ...(x.readLog || {}), [today]: ((x.readLog || {})[today] || 0) + read }) : x.readLog,
      }));
    },
    []
  );

  return (
    <Screen
      title={meta.name}
      sub={`${meta.en} · ${meta.ayahs} ayahs · ${meta.type === 'Mecca' ? 'Makki' : 'Madani'}`}
      onBack={pop}
      scroll={false}
      right={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
          <Pressable onPress={() => push('mushaf', { page: pageOf(n, lastSeen.current || 1) })} hitSlop={10}>
            <Feather name="book" size={20} color={C.text} />
          </Pressable>
          <Pressable onPress={() => setSettingsOpen(true)} hitSlop={10}>
            <Feather name="type" size={21} color={C.text} />
          </Pressable>
        </View>
      }
    >
      {!ayahs ? (
        <ActivityIndicator color={C.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          ref={listRef}
          data={ayahs}
          keyExtractor={(_, i) => String(i)}
          initialNumToRender={Math.max(12, start + 4)}
          onViewableItemsChanged={onViewable}
          viewabilityConfig={{ itemVisiblePercentThreshold: 40 }}
          onScrollToIndexFailed={(e) => setTimeout(() => listRef.current?.scrollToIndex({ index: e.index, animated: false }), 120)}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 60 }}
          ListHeaderComponent={
            <View style={{ alignItems: 'center', paddingVertical: 14 }}>
              <Hint s={s} update={update} id="reader" icon="book-open" text="Tap Tafsir under any ayah for Ibn Kathir. The book icon at the top switches to Mushaf pages." style={{ alignSelf: 'stretch' }} />
              <Text style={{ fontFamily: F.a, fontSize: 28, color: C.primary }}>{meta.ar}</Text>
              {showBismillah(n) && <Text style={{ fontFamily: F.q, fontSize: 26, color: C.text, marginTop: 10 }}>{BISMILLAH}</Text>}
            </View>
          }
          ListFooterComponent={
            n < 114 ? (
              <Pressable onPress={() => (pop(), setTimeout(() => push('reader', { n: n + 1, start: 1 }), 0))} style={({ pressed }) => ({ marginTop: 8, padding: 16, borderRadius: 16, backgroundColor: C.primarySoft, flexDirection: 'row', alignItems: 'center', opacity: pressed ? 0.8 : 1 })}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: F.r, fontSize: 12, color: C.primary }}>Next surah</Text>
                  <Text style={{ fontFamily: F.b, fontSize: 16, color: C.primary, marginTop: 2 }}>{SURAHS[n].name}</Text>
                </View>
                <Feather name="arrow-right" size={20} color={C.primary} />
              </Pressable>
            ) : null
          }
          renderItem={({ item, index }) => {
            const a = index + 1;
            const isMark = marked(a);
            return (
              <View style={{ backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: start === a && start > 1 ? C.gold : C.line, padding: 16, marginBottom: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                  <AyahMark n={a} size={30} />
                  <View style={{ flex: 1 }} />
                  <Pressable onPress={() => setTafsirFor(a)} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: C.primarySoft, marginRight: 8 }}>
                    <Feather name="book" size={13} color={C.primary} />
                    <Text style={{ fontFamily: F.s, fontSize: 12, color: C.primary }}>Tafsir</Text>
                  </Pressable>
                  <Pressable onPress={() => toggleMark(a)} hitSlop={8} style={{ padding: 6 }}>
                    <Feather name="bookmark" size={18} color={isMark ? C.gold : C.faint} />
                  </Pressable>
                  <Pressable onPress={() => Share.share({ message: `${item[0]}\n\n${item[tr]}\n\n— Quran ${n}:${a} (${meta.name})` }).catch(() => {})} hitSlop={8} style={{ padding: 6 }}>
                    <Feather name="share-2" size={17} color={C.faint} />
                  </Pressable>
                  <Pressable onPress={() => reportMistake('Quran', `${meta.name} ${n}:${a}`, `${item[0]}\n\n${item[tr]}`)} hitSlop={8} style={{ padding: 6 }} accessibilityLabel="Report a mistake">
                    <Feather name="flag" size={16} color={C.faint} />
                  </Pressable>
                </View>
                <Text style={{ fontFamily: F.q, fontSize: q.arabicSize, lineHeight: q.arabicSize * 2.05, color: C.text, textAlign: 'right', writingDirection: 'rtl' }}>
                  {item[0]} <Text style={{ color: C.gold }}>﴿{arabicNumber(a)}﴾</Text>
                </Text>
                {q.showTranslation && <Text style={{ fontFamily: F.r, fontSize: q.transSize, lineHeight: q.transSize * 1.55, color: C.sub, marginTop: 8 }}>{item[tr]}</Text>}
              </View>
            );
          }}
        />
      )}

      <Sheet visible={settingsOpen} onClose={() => setSettingsOpen(false)} title="Reading">
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
          <Text style={{ flex: 1, fontFamily: F.m, fontSize: 15, color: C.text }}>Show translation</Text>
          <Toggle value={q.showTranslation} onChange={(v) => setQ({ showTranslation: v })} />
        </View>
        <Label>Translation</Label>
        <Segmented value={tr} onChange={(v) => setQ({ translation: v })} options={TRANSLATIONS.map((t) => ({ key: t.key, label: t.label }))} />
        <Text style={{ fontFamily: F.r, fontSize: 12, color: C.sub, marginTop: 6 }}>{TRANSLATIONS.find((t) => t.key === tr)?.note}</Text>
        {[
          ['Arabic size', 'arabicSize', 22, 44],
          ['Translation size', 'transSize', 13, 24],
        ].map(([label, key, min, max]) => (
          <View key={key} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 16 }}>
            <Text style={{ flex: 1, fontFamily: F.m, fontSize: 15, color: C.text }}>{label}</Text>
            <Pressable onPress={() => setQ({ [key]: Math.max(min, q[key] - 2) })} style={{ width: 40, height: 36, borderRadius: 10, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
              <Feather name="minus" size={16} color={C.text} />
            </Pressable>
            <Text style={{ width: 44, textAlign: 'center', fontFamily: F.s, color: C.text, ...NUM }}>{q[key]}</Text>
            <Pressable onPress={() => setQ({ [key]: Math.min(max, q[key] + 2) })} style={{ width: 40, height: 36, borderRadius: 10, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
              <Feather name="plus" size={16} color={C.text} />
            </Pressable>
          </View>
        ))}
        <View style={{ height: 10 }} />
      </Sheet>
      <TafsirSheet open={!!tafsirFor} onClose={() => setTafsirFor(null)} n={n} a={tafsirFor || 1} />
    </Screen>
  );
}
