import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { C, F, NUM, Screen, Card, Segmented, Toggle, Hint, fs } from '../ui';
import ADHKAR from '../data/adhkar.json';
import { dayKey, trimLog } from '../store';
import { current } from '../prayer';
import { reportMistake } from '../report';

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
        <Text style={{ fontFamily: F.q, fontSize: fs(23), lineHeight: fs(50), color: C.text, textAlign: 'right', writingDirection: 'rtl' }}>{d.ar}</Text>
        {showTr && !!d.tr && <Text style={{ fontFamily: F.m, fontStyle: 'italic', fontSize: fs(14), lineHeight: fs(21), color: C.primary, marginTop: 10 }}>{d.tr}</Text>}
        {showEn && <Text style={{ fontFamily: F.r, fontSize: fs(14.5), lineHeight: fs(22), color: C.sub, marginTop: 8 }}>{d.en}</Text>}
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
            <Pressable onPress={() => reportMistake('Adhkar', `No. ${d.id}`, `${d.ar}\n${d.en}`)} hitSlop={6} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Feather name="flag" size={13} color={C.faint} />
              <Text style={{ fontFamily: F.m, fontSize: 12.5, color: C.faint }}>Report a mistake</Text>
            </Pressable>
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

// One dhikr at a time: tap anywhere on the card to count; moves on by itself when done.
function Focus({ list, counts, tap, setCount, showTr, showEn, which, onList }) {
  const firstOpen = Math.max(0, list.findIndex((d) => (counts[d.id] || 0) < d.n));
  const [i, setI] = useState(firstOpen === -1 ? 0 : firstOpen);
  const [more, setMore] = useState(false);
  const scroll = useRef(null);
  const insets = useSafeAreaInsets();
  const d = list[i];
  const c = counts[d.id] || 0;
  const done = c >= d.n;
  const allDone = list.every((x) => (counts[x.id] || 0) >= x.n);
  const go = (k) => {
    setI(Math.max(0, Math.min(list.length - 1, k)));
    setMore(false);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  const press = () => {
    if (done) return i < list.length - 1 && go(i + 1);
    tap(d);
    if (c + 1 >= d.n && i < list.length - 1) setTimeout(() => go(i + 1), 450);
  };
  const pct = Math.min(1, c / d.n);
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', gap: 3, paddingHorizontal: 16, marginBottom: 10 }}>
        {list.map((x, k) => (
          <Pressable key={x.id} onPress={() => go(k)} hitSlop={4} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: (counts[x.id] || 0) >= x.n ? C.primary : k === i ? C.gold : C.line }} />
        ))}
      </View>
      <Pressable onPress={press} style={{ flex: 1, marginHorizontal: 16, backgroundColor: C.card, borderRadius: 24, borderWidth: 1, borderColor: done ? C.primary : C.line, overflow: 'hidden' }}>
        <ScrollView ref={scroll} contentContainerStyle={{ padding: 20, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
          <Text style={{ fontFamily: F.s, fontSize: 12, color: C.faint, ...NUM }}>
            {i + 1} of {list.length}
          </Text>
          <Text style={{ fontFamily: F.q, fontSize: fs(25), lineHeight: fs(54), color: C.text, textAlign: 'right', writingDirection: 'rtl', marginTop: 6 }}>{d.ar}</Text>
          {showTr && !!d.tr && <Text style={{ fontFamily: F.m, fontStyle: 'italic', fontSize: fs(14.5), lineHeight: fs(22), color: C.primary, marginTop: 12 }}>{d.tr}</Text>}
          {showEn && <Text style={{ fontFamily: F.r, fontSize: fs(15), lineHeight: fs(23), color: C.sub, marginTop: 10 }}>{d.en}</Text>}
          {(!!d.fadl || !!d.src) && (
            <Pressable onPress={() => setMore(!more)} hitSlop={6} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 }}>
              <Feather name="award" size={14} color={C.gold} />
              <Text style={{ fontFamily: F.s, fontSize: 13, color: C.gold }}>{more ? 'Hide virtue and source' : 'Virtue and source'}</Text>
            </Pressable>
          )}
          {more && (
            <View style={{ marginTop: 8, gap: 8 }}>
              {!!d.fadl && <Text style={{ fontFamily: F.r, fontSize: fs(13.5), lineHeight: fs(20), color: C.text }}>{d.fadl}</Text>}
              {!!d.src && <Text style={{ fontFamily: F.r, fontSize: 12.5, lineHeight: 18, color: C.sub }}>{d.src}</Text>}
              <Pressable onPress={() => reportMistake('Adhkar', `No. ${d.id}`, `${d.ar}\n${d.en}`)} hitSlop={6} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Feather name="flag" size={13} color={C.faint} />
                <Text style={{ fontFamily: F.m, fontSize: 12.5, color: C.faint }}>Report a mistake</Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </Pressable>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 14, paddingBottom: insets.bottom + 14, gap: 14 }}>
        <Pressable onPress={() => go(i - 1)} disabled={i === 0} hitSlop={8} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', opacity: i === 0 ? 0.35 : 1 }}>
          <Feather name="chevron-left" size={22} color={C.text} />
        </Pressable>
        <Pressable onPress={press} onLongPress={() => setCount(d.id, 0)} style={({ pressed }) => ({ flex: 1, height: 64, borderRadius: 32, backgroundColor: done ? C.primarySoft : C.primary, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', transform: [{ scale: pressed ? 0.98 : 1 }] })}>
          {!done && <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pct * 100}%`, backgroundColor: 'rgba(255,255,255,0.14)' }} />}
          {done ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Feather name="check-circle" size={20} color={C.primary} />
              <Text style={{ fontFamily: F.b, fontSize: 16, color: C.primary }}>{allDone ? 'All done' : i < list.length - 1 ? 'Done · next' : 'Done'}</Text>
            </View>
          ) : (
            <Text style={{ fontFamily: F.x, fontSize: 22, color: '#fff', ...NUM }}>
              {c} <Text style={{ fontFamily: F.m, fontSize: 15, color: 'rgba(255,255,255,0.75)' }}>/ {d.n}</Text>
            </Text>
          )}
        </Pressable>
        <Pressable onPress={() => go(i + 1)} disabled={i === list.length - 1} hitSlop={8} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', opacity: i === list.length - 1 ? 0.35 : 1 }}>
          <Feather name="chevron-right" size={22} color={C.text} />
        </Pressable>
      </View>
    </View>
  );
}

export default function Adhkar({ s, update, cfg, onBack, initial }) {
  const view = s.adhkarView || 'focus';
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
    <Screen
      title="Adhkar"
      sub={which === 'morning' ? 'Between Fajr and sunrise is best' : 'Between Asr and Maghrib is best'}
      onBack={onBack}
      scroll={view !== 'focus'}
      right={
        <Pressable onPress={() => update({ adhkarView: view === 'focus' ? 'list' : 'focus' })} hitSlop={10} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: C.primarySoft }}>
          <Feather name={view === 'focus' ? 'list' : 'maximize'} size={14} color={C.primary} />
          <Text style={{ fontFamily: F.s, fontSize: 12.5, color: C.primary }}>{view === 'focus' ? 'List' : 'Focus'}</Text>
        </Pressable>
      }
    >
      {view === 'focus' ? (
        <View style={{ flex: 1 }}>
          <View style={{ paddingHorizontal: 16 }}>
            <Segmented
              options={[
                { key: 'morning', label: 'Morning' },
                { key: 'evening', label: 'Evening' },
              ]}
              value={which}
              onChange={setWhich}
              style={{ marginBottom: 10 }}
            />
            <Hint s={s} update={update} id="adhkar-focus" icon="info" text="Tap anywhere on the card to count. Hold the counter to reset it." />
            <View style={{ flexDirection: 'row', gap: 16, marginBottom: 10, marginHorizontal: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Toggle value={showTr} onChange={setShowTr} />
                <Text style={{ fontFamily: F.m, fontSize: 13, color: C.sub }}>Transliteration</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Toggle value={showEn} onChange={setShowEn} />
                <Text style={{ fontFamily: F.m, fontSize: 13, color: C.sub }}>Meaning</Text>
              </View>
            </View>
          </View>
          <Focus key={which} list={list} counts={counts} tap={tap} setCount={setCount} showTr={showTr} showEn={showEn} which={which} />
        </View>
      ) : (
      <>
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
      </>
      )}
    </Screen>
  );
}
