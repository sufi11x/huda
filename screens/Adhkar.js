import React, { useMemo, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { C, F, NUM, Screen, Card, Segmented, Toggle } from '../ui';
import ADHKAR from '../data/adhkar.json';
import { dayKey, trimLog } from '../store';
import { current } from '../prayer';

// type 0 = morning and evening, 1 = morning only, 2 = evening only
export const listFor = (which) => ADHKAR.filter((x) => x.t === 0 || x.t === (which === 'morning' ? 1 : 2));
// morning adhkar from Fajr until Asr, evening adhkar from Asr until the next Fajr
export const nowWhich = (cfg, now = new Date()) => {
  try {
    const c = current(cfg, now);
    const n = c.current?.name;
    return n === 'fajr' || n === 'dhuhr' ? 'morning' : 'evening';
  } catch (e) {
    const h = now.getHours();
    return h >= 4 && h < 15 ? 'morning' : 'evening';
  }
};

function DhikrCard({ d, count, onTap, onReset, showTr, showEn }) {
  const [more, setMore] = useState(false);
  const done = count >= d.n;
  return (
    <Card style={[{ padding: 0, overflow: 'hidden' }, done && { opacity: 0.6 }]}>
      <View style={{ padding: 16 }}>
        <Text style={{ fontFamily: F.q, fontSize: 23, lineHeight: 50, color: C.text, textAlign: 'right', writingDirection: 'rtl' }}>{d.ar}</Text>
        {showTr && !!d.tr && <Text style={{ fontFamily: F.m, fontStyle: 'italic', fontSize: 14, lineHeight: 21, color: C.primary, marginTop: 10 }}>{d.tr}</Text>}
        {showEn && <Text style={{ fontFamily: F.r, fontSize: 14.5, lineHeight: 22, color: C.sub, marginTop: 8 }}>{d.en}</Text>}
        {(!!d.fadl || !!d.src) && (
          <Pressable onPress={() => setMore(!more)} hitSlop={6} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 }}>
            <Feather name="award" size={14} color={C.gold} />
            <Text style={{ fontFamily: F.s, fontSize: 13, color: C.gold }}>{more ? 'Hide virtue and source' : 'Virtue and source'}</Text>
            <Feather name={more ? 'chevron-up' : 'chevron-down'} size={14} color={C.gold} />
          </Pressable>
        )}
        {more && (
          <View style={{ marginTop: 8, gap: 8 }}>
            {!!d.fadl && <Text style={{ fontFamily: F.r, fontSize: 13.5, lineHeight: 20, color: C.text }}>{d.fadl}</Text>}
            {!!d.src && <Text style={{ fontFamily: F.r, fontSize: 12.5, lineHeight: 18, color: C.sub }}>{d.src}</Text>}
          </View>
        )}
      </View>
      <Pressable
        onPress={onTap}
        onLongPress={onReset}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 13, backgroundColor: done ? C.primarySoft : pressed ? C.primary + 'E6' : C.primary })}
      >
        <Text style={{ fontFamily: F.s, fontSize: 14.5, color: done ? C.primary : '#fff' }}>
          {done ? 'Done' : d.n === 1 ? 'Tap when said' : 'Tap to count'}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {done ? (
            <Feather name="check-circle" size={18} color={C.primary} />
          ) : (
            <Text style={{ fontFamily: F.b, fontSize: 16, color: '#fff', ...NUM }}>
              {count} / {d.n}
            </Text>
          )}
        </View>
      </Pressable>
    </Card>
  );
}

export default function Adhkar({ s, update, cfg, onBack, initial }) {
  const tz = cfg?.tz;
  const today = dayKey(new Date(), tz);
  const [which, setWhich] = useState(initial || nowWhich(cfg));
  const [showTr, setShowTr] = useState(true);
  const [showEn, setShowEn] = useState(true);
  const list = useMemo(() => listFor(which), [which]);
  const key = which === 'morning' ? 'm' : 'e';
  const log = s.adhkarLog?.[today] || {};
  const counts = log[key] || {};
  const doneN = list.filter((d) => (counts[d.id] || 0) >= d.n).length;
  const all = doneN === list.length;

  const setCount = (id, c) =>
    update((x) => {
      const day = { ...(x.adhkarLog?.[today] || {}) };
      const m = { ...(day[key] || {}), [id]: c };
      day[key] = m;
      day[which] = listFor(which).every((d) => (m[d.id] || 0) >= d.n);
      return { adhkarLog: trimLog({ ...(x.adhkarLog || {}), [today]: day }) };
    });
  const tap = (d) => {
    const c = counts[d.id] || 0;
    if (c >= d.n) return;
    const next = c + 1;
    Haptics.impactAsync(next >= d.n ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setCount(d.id, next);
  };

  return (
    <Screen title="Adhkar" sub={which === 'morning' ? 'Between Fajr and sunrise is best' : 'Between Asr and Maghrib is best'} onBack={onBack}>
      <Segmented
        options={[
          { key: 'morning', label: 'Morning' },
          { key: 'evening', label: 'Evening' },
        ]}
        value={which}
        onChange={setWhich}
        style={{ marginBottom: 12 }}
      />
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: all ? C.primary : C.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name={all ? 'check' : which === 'morning' ? 'sunrise' : 'sunset'} size={20} color={all ? '#fff' : C.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.s, fontSize: 15.5, color: C.text }}>{all ? 'All done, may Allah accept it' : `${doneN} of ${list.length} done`}</Text>
          <View style={{ height: 6, borderRadius: 3, backgroundColor: C.line, marginTop: 8, overflow: 'hidden' }}>
            <View style={{ width: `${(doneN / list.length) * 100}%`, height: 6, backgroundColor: C.primary }} />
          </View>
        </View>
      </Card>
      <View style={{ flexDirection: 'row', gap: 16, marginBottom: 12, marginHorizontal: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Toggle value={showTr} onChange={setShowTr} />
          <Text style={{ fontFamily: F.m, fontSize: 13, color: C.sub }}>Transliteration</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Toggle value={showEn} onChange={setShowEn} />
          <Text style={{ fontFamily: F.m, fontSize: 13, color: C.sub }}>Meaning</Text>
        </View>
      </View>
      {list.map((d) => (
        <DhikrCard key={d.id} d={d} count={counts[d.id] || 0} onTap={() => tap(d)} onReset={() => setCount(d.id, 0)} showTr={showTr} showEn={showEn} />
      ))}
      <Text style={{ fontFamily: F.r, fontSize: 12, color: C.faint, textAlign: 'center', marginTop: 10, lineHeight: 18 }}>
        Hold a counter to reset it. Adhkar text and sources: Morning and Evening Adhkar database by Seen Arabic (MIT licence).
      </Text>
    </Screen>
  );
}
