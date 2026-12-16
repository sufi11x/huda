import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, TextInput, FlatList, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { C, F, Screen } from '../ui';
import { SURAHS, searchAyahs, loadSearch } from '../quran';

const SUGGEST = ['patience', 'mercy', 'forgive', 'parents', 'prayer', 'paradise', 'الصبر', 'رحمة'];

// bold every occurrence of the search words
function Highlight({ text, words, style }) {
  if (!words.length) return <Text style={style}>{text}</Text>;
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  const parts = text.split(re);
  return (
    <Text style={style}>
      {parts.map((p, i) =>
        i % 2 ? (
          <Text key={i} style={{ fontFamily: F.b, color: C.primary, backgroundColor: C.primarySoft }}>{p}</Text>
        ) : (
          p
        )
      )}
    </Text>
  );
}

export default function QuranSearch({ s, push, onBack, q: initial = '' }) {
  const [q, setQ] = useState(initial);
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);
  const [data, setData] = useState(null);
  const tmr = useRef(null);
  useEffect(() => {
    loadSearch().then(setData).catch(() => {});
  }, []);
  useEffect(() => {
    clearTimeout(tmr.current);
    if (q.trim().length < 2) return setRes(null);
    setBusy(true);
    tmr.current = setTimeout(() => {
      searchAyahs(q)
        .then(setRes)
        .catch(() => setRes({ results: [], total: 0 }))
        .finally(() => setBusy(false));
    }, 250);
    return () => clearTimeout(tmr.current);
  }, [q]);

  const arabic = /[؀-ۿ]/.test(q);
  const words = arabic ? [] : q.trim().split(/\s+/).filter((w) => w.length > 1);
  const tr = s.quran.translation || 1;

  return (
    <Screen title="Search the Quran" sub="English translations or Arabic words" onBack={onBack} scroll={false}>
      <View style={{ paddingHorizontal: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.line, paddingHorizontal: 12 }}>
          <Feather name="search" size={17} color={C.faint} />
          <TextInput autoFocus value={q} onChangeText={setQ} placeholder="e.g. patience, mercy, الصبر" placeholderTextColor={C.faint} style={{ flex: 1, fontFamily: F.m, fontSize: 15, color: C.text, paddingVertical: 12, paddingHorizontal: 10 }} />
          {busy ? <ActivityIndicator size="small" color={C.primary} /> : !!q && (
            <Pressable onPress={() => setQ('')} hitSlop={8}>
              <Feather name="x" size={17} color={C.faint} />
            </Pressable>
          )}
        </View>
        {res && (
          <Text style={{ fontFamily: F.s, fontSize: 12.5, color: C.sub, marginTop: 10, marginLeft: 4 }}>
            {res.total ? `${res.total} ayah${res.total === 1 ? '' : 's'} found${res.total > res.results.length ? `, showing the first ${res.results.length}` : ''}` : 'No ayahs found. Try another word.'}
          </Text>
        )}
      </View>
      {!res ? (
        <View style={{ paddingHorizontal: 16, marginTop: 18 }}>
          <Text style={{ fontFamily: F.s, fontSize: 12, color: C.sub, letterSpacing: 0.8, marginBottom: 10 }}>TRY</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {SUGGEST.map((w) => (
              <Pressable key={w} onPress={() => setQ(w)} style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: C.primarySoft }}>
                <Text style={{ fontFamily: /[؀-ۿ]/.test(w) ? F.a : F.s, fontSize: 14, color: C.primary }}>{w}</Text>
              </Pressable>
            ))}
          </View>
          {!data && <ActivityIndicator color={C.primary} style={{ marginTop: 30 }} />}
        </View>
      ) : (
        <FlatList
          data={res.results}
          keyExtractor={(x) => String(x.i)}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40, paddingTop: 6 }}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={12}
          renderItem={({ item }) => {
            const row = data?.[item.i];
            const field = item.field === 3 ? tr - 1 : item.field - 1;
            return (
              <Pressable onPress={() => push('reader', { n: item.s, start: item.a })} style={({ pressed }) => ({ paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.line, opacity: pressed ? 0.6 : 1 })}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <Text style={{ fontFamily: F.s, fontSize: 13.5, color: C.primary }}>
                    {SURAHS[item.s - 1].name} {item.s}:{item.a}
                  </Text>
                  {item.field !== 3 && <Text style={{ fontFamily: F.r, fontSize: 11.5, color: C.faint }}>{item.field === 1 ? 'Pickthall' : 'Yusuf Ali'}</Text>}
                </View>
                {row && <Highlight text={row[field]} words={words} style={{ fontFamily: F.r, fontSize: 14.5, lineHeight: 22, color: C.text }} />}
              </Pressable>
            );
          }}
        />
      )}
    </Screen>
  );
}
