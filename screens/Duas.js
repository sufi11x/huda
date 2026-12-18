import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, TextInput, Share } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { C, F, Screen, Card, Label, fs } from '../ui';
import { DUA_GROUPS } from '../data/duas';
import { reportMistake } from '../report';

export function DuaCard({ d }) {
  const share = () => Share.share({ message: `${d.title}\n\n${d.ar}\n\n${d.tr}\n\n${d.en}\n\n${d.src}\n\nShared from Huda` }).catch(() => {});
  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <Text style={{ flex: 1, fontFamily: F.s, fontSize: 15.5, color: C.text }}>{d.title}</Text>
        {!!d.count && (
          <View style={{ paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, backgroundColor: C.goldSoft }}>
            <Text style={{ fontFamily: F.s, fontSize: 11.5, color: C.gold }}>{d.count}×</Text>
          </View>
        )}
        <Pressable onPress={share} hitSlop={10}>
          <Feather name="share-2" size={16} color={C.faint} />
        </Pressable>
        <Pressable onPress={() => reportMistake('Dua', d.title, `${d.ar}\n${d.tr}\n${d.en}\n${d.src}`)} hitSlop={10} style={{ marginLeft: 6 }} accessibilityLabel="Report a mistake">
          <Feather name="flag" size={15} color={C.faint} />
        </Pressable>
      </View>
      <Text style={{ fontFamily: F.q, fontSize: fs(23), lineHeight: fs(50), color: C.text, textAlign: 'right', writingDirection: 'rtl' }}>{d.ar}</Text>
      <Text style={{ fontFamily: F.m, fontStyle: 'italic', fontSize: fs(14), lineHeight: fs(21), color: C.primary, marginTop: 8 }}>{d.tr}</Text>
      <Text style={{ fontFamily: F.r, fontSize: fs(14.5), lineHeight: fs(22), color: C.sub, marginTop: 8 }}>{d.en}</Text>
      {!!d.note && (
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, backgroundColor: C.card2, borderRadius: 10, padding: 10 }}>
          <Feather name="info" size={14} color={C.gold} style={{ marginTop: 2 }} />
          <Text style={{ flex: 1, fontFamily: F.r, fontSize: 13, lineHeight: 19, color: C.text }}>{d.note}</Text>
        </View>
      )}
      <Text style={{ fontFamily: F.r, fontSize: 12, color: C.faint, marginTop: 10 }}>{d.src}</Text>
    </Card>
  );
}

export default function Duas({ onBack, group }) {
  const [open, setOpen] = useState(group || null);
  const [q, setQ] = useState('');
  const g = DUA_GROUPS.find((x) => x.key === open);
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return null;
    const out = [];
    DUA_GROUPS.forEach((gr) => gr.duas.forEach((d) => (d.title + ' ' + d.en + ' ' + gr.title).toLowerCase().includes(t) && out.push(d)));
    return out;
  }, [q]);

  if (g)
    return (
      <Screen title={g.title} sub={`${g.duas.length} duas`} onBack={() => (group ? onBack() : setOpen(null))}>
        {g.duas.map((d) => (
          <DuaCard key={d.title} d={d} />
        ))}
      </Screen>
    );

  return (
    <Screen title="Duas" sub="For every part of your day" onBack={onBack}>
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.line, paddingHorizontal: 12, marginBottom: 6 }}>
        <Feather name="search" size={17} color={C.faint} />
        <TextInput value={q} onChangeText={setQ} placeholder="Search, e.g. travel, sleep, worry" placeholderTextColor={C.faint} style={{ flex: 1, fontFamily: F.m, fontSize: 15, color: C.text, paddingVertical: 12, paddingHorizontal: 10 }} />
        {!!q && (
          <Pressable onPress={() => setQ('')} hitSlop={8}>
            <Feather name="x" size={17} color={C.faint} />
          </Pressable>
        )}
      </View>
      {results ? (
        <>
          <Label>{results.length ? `${results.length} found` : 'Nothing found'}</Label>
          {results.map((d) => (
            <DuaCard key={d.title} d={d} />
          ))}
        </>
      ) : (
        <>
          <Label>Situations</Label>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {DUA_GROUPS.map((gr) => (
              <Pressable key={gr.key} onPress={() => setOpen(gr.key)} style={({ pressed }) => ({ width: '48%', flexGrow: 1, backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.line, padding: 16, opacity: pressed ? 0.8 : 1 })}>
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Feather name={gr.icon} size={19} color={C.primary} />
                </View>
                <Text style={{ fontFamily: F.s, fontSize: 15, color: C.text, marginTop: 12 }}>{gr.title}</Text>
                <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginTop: 2 }}>{gr.duas.length} duas</Text>
              </Pressable>
            ))}
          </View>
          <Text style={{ fontFamily: F.r, fontSize: 12, color: C.faint, textAlign: 'center', marginTop: 18, lineHeight: 18 }}>
            From the Sunnah, as gathered in Hisn al-Muslim. Meanings are our own translations.
          </Text>
        </>
      )}
    </Screen>
  );
}
