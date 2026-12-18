import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, TextInput, FlatList } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { C, F, NUM, Screen, Sheet, Hero } from '../ui';
import { NAMES } from '../data/names';
import { reportMistake } from '../report';

export default function Names({ onBack }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    const all = NAMES.map((x, i) => ({ i, x }));
    return t ? all.filter(({ x }) => (x[1] + ' ' + x[2]).toLowerCase().includes(t)) : all;
  }, [q]);
  const sel = open !== null ? NAMES[open] : null;

  return (
    <Screen title="99 Names of Allah" sub="Al-Asma’ al-Husna" onBack={onBack} scroll={false}>
      <FlatList
        data={list}
        keyExtractor={({ i }) => String(i)}
        numColumns={2}
        columnWrapperStyle={{ gap: 10 }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40, gap: 10 }}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <>
            <Hero style={{ padding: 18 }}>
              <Text style={{ fontFamily: F.m, fontSize: 14, fontStyle: 'italic', color: '#fff', lineHeight: 21 }}>
                “Allah has ninety-nine names. Whoever learns them and acts by them will enter Paradise.”
              </Text>
              <Text style={{ fontFamily: F.r, fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 4 }}>Sahih al-Bukhari 2736; Sahih Muslim 2677</Text>
            </Hero>
            <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.line, paddingHorizontal: 12, marginVertical: 8 }}>
              <Feather name="search" size={17} color={C.faint} />
              <TextInput value={q} onChangeText={setQ} placeholder="Search a name or meaning" placeholderTextColor={C.faint} style={{ flex: 1, fontFamily: F.m, fontSize: 15, color: C.text, paddingVertical: 11, paddingHorizontal: 10 }} />
            </View>
          </>
        }
        renderItem={({ item: { i, x } }) => (
          <Pressable onPress={() => setOpen(i)} style={({ pressed }) => ({ flex: 1, backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.line, padding: 14, opacity: pressed ? 0.8 : 1 })}>
            <Text style={{ fontFamily: F.s, fontSize: 11.5, color: C.faint, ...NUM }}>{i + 1}</Text>
            <Text style={{ fontFamily: F.ab, fontSize: 26, color: C.primary, textAlign: 'center', marginTop: 2 }}>{x[0]}</Text>
            <Text style={{ fontFamily: F.s, fontSize: 14, color: C.text, textAlign: 'center', marginTop: 4 }}>{x[1]}</Text>
            <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, textAlign: 'center', marginTop: 2 }} numberOfLines={2}>{x[2]}</Text>
          </Pressable>
        )}
      />
      <Sheet visible={!!sel} onClose={() => setOpen(null)} title={sel ? `${open + 1} of 99` : ''}>
        {sel && (
          <View style={{ alignItems: 'center', paddingVertical: 10 }}>
            <Text style={{ fontFamily: F.ab, fontSize: 46, color: C.primary }}>{sel[0]}</Text>
            <Text style={{ fontFamily: F.b, fontSize: 20, color: C.text, marginTop: 6 }}>{sel[1]}</Text>
            <Text style={{ fontFamily: F.s, fontSize: 16, color: C.gold, marginTop: 4 }}>{sel[2]}</Text>
            <Text style={{ fontFamily: F.r, fontSize: 15, color: C.sub, marginTop: 12, textAlign: 'center', lineHeight: 22 }}>{sel[3]}</Text>
            <Pressable onPress={() => reportMistake('99 Names of Allah', `${open + 1}. ${sel[1]}`, `${sel[0]} — ${sel[2]}: ${sel[3]}`)} hitSlop={6} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 }}>
              <Feather name="flag" size={13} color={C.faint} />
              <Text style={{ fontFamily: F.m, fontSize: 12.5, color: C.faint }}>Report a mistake</Text>
            </Pressable>
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 22 }}>
              <Pressable disabled={open === 0} onPress={() => setOpen(open - 1)} style={{ paddingHorizontal: 18, paddingVertical: 10, borderRadius: 12, backgroundColor: C.card2, opacity: open === 0 ? 0.4 : 1 }}>
                <Feather name="chevron-left" size={20} color={C.text} />
              </Pressable>
              <Pressable disabled={open === 98} onPress={() => setOpen(open + 1)} style={{ paddingHorizontal: 18, paddingVertical: 10, borderRadius: 12, backgroundColor: C.card2, opacity: open === 98 ? 0.4 : 1 }}>
                <Feather name="chevron-right" size={20} color={C.text} />
              </Pressable>
            </View>
          </View>
        )}
      </Sheet>
    </Screen>
  );
}
