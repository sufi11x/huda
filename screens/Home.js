import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { C, F, NUM, Screen, Card } from '../ui';
import { current, hijri, fmtTime, fmtDate, untilText, PRAYERS, LABEL, ARABIC, METHODS } from '../prayer';
import { RamadanCard } from './Ramadan';
import { surah, SURAHS } from '../quran';
import { prayedCount, todayKey } from '../habits';
import { hadithOfDay } from './Hadith';
import { eventsOn } from '../calendar';

// short, well-known ayahs for "Ayah of the day"
const DAILY = [
  [2, 152], [2, 186], [2, 286], [3, 139], [3, 173], [13, 28], [94, 5], [94, 6], [65, 3], [39, 53], [2, 153], [40, 60],
  [20, 114], [3, 8], [17, 24], [25, 74], [7, 23], [21, 87], [29, 69], [33, 41], [57, 4], [9, 51], [14, 7], [16, 97],
  [18, 10], [23, 118], [59, 10], [2, 201], [6, 162], [50, 16], [51, 56], [3, 200], [8, 46], [11, 115], [12, 87],
  [15, 98], [16, 128], [24, 35], [28, 24], [31, 17], [35, 34], [42, 36], [49, 13], [55, 13], [64, 11], [73, 8], [93, 4], [93, 5],
];
const dayIndex = (d) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 86400000);

export default function Home({ s, cfg, now, push, setTab, update }) {
  const info = useMemo(() => (cfg ? current(cfg, now) : null), [cfg, Math.floor(now.getTime() / 30000)]);
  const h = hijri(now, s.hijriAdjust);
  const [ayah, setAyah] = useState(null);
  const pick = DAILY[((dayIndex(now) % DAILY.length) + DAILY.length) % DAILY.length];
  useEffect(() => {
    surah(pick[0]).then((v) => setAyah({ s: pick[0], a: pick[1], ar: v[pick[1] - 1][0], en: v[pick[1] - 1][s.quran.translation] || v[pick[1] - 1][1] })).catch(() => {});
  }, [pick[0], pick[1], s.quran.translation]);

  if (!info) return <Screen title="Huda" />;
  const { today, next, current: cur } = info;
  const tz = cfg.tz;
  const t = (d) => fmtTime(d, tz, s.h24);
  const greeting = (() => {
    const hr = Number(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', hour12: false }).format(now));
    return hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  })();
  const toggleAdhan = (k) => update({ alerts: { ...s.alerts, [k]: { ...s.alerts[k], adhan: !s.alerts[k]?.adhan } } });
  const method = METHODS.find((m) => m.key === cfg.method);
  const dk = todayKey(cfg);
  const hd = hadithOfDay(now);
  const events = eventsOn(now, s.hijriAdjust).filter((e) => e.home);
  const ad = s.adhkarLog?.[dk] || {};
  const pc = prayedCount(s.prayed?.[dk]);
  const read = s.readLog?.[dk] || 0;
  const goal = s.goals?.quranAyahs || 20;
  const goals = [
    { key: 'prayers', title: 'Pray the five prayers', meta: `${pc}/5`, done: pc === 5, go: () => push('tracker') },
    { key: 'morning', title: 'Morning adhkar', meta: ad.morning ? 'Done' : '', done: !!ad.morning, go: () => push('adhkar', { initial: 'morning' }) },
    { key: 'evening', title: 'Evening adhkar', meta: ad.evening ? 'Done' : '', done: !!ad.evening, go: () => push('adhkar', { initial: 'evening' }) },
    { key: 'quran', title: `Read ${goal} ayahs of Quran`, meta: `${Math.min(read, goal)}/${goal}`, done: read >= goal, go: () => (s.quran.last ? push('reader', { n: s.quran.last.s, start: s.quran.last.a }) : setTab('quran')) },
  ];

  return (
    <Screen
      title="Assalamu alaikum"
      sub={`${greeting} · ${h.d} ${h.monthName} ${h.y} AH`}
      right={
        <Pressable onPress={() => push('settings')} hitSlop={10} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="settings" size={18} color={C.text} />
        </Pressable>
      }
    >
      <Pressable onPress={() => push('settings')} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12, marginLeft: 2 }}>
        <Feather name={s.place.source === 'gps' ? 'navigation' : 'map-pin'} size={13} color={C.primary} />
        <Text style={{ fontFamily: F.m, fontSize: 13, color: C.sub }} numberOfLines={1}>
          {s.place.city || 'Your location'}
          {s.place.country ? `, ${s.place.country}` : ''} · {fmtDate(now, tz, { weekday: 'short', day: 'numeric', month: 'short' })}
        </Text>
      </Pressable>

      {/* next prayer */}
      <View style={{ backgroundColor: C.primary, borderRadius: 24, padding: 20, marginBottom: 14, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', right: -40, top: -40, width: 170, height: 170, borderRadius: 85, borderWidth: 26, borderColor: 'rgba(255,255,255,0.06)' }} />
        <Text style={{ fontFamily: F.m, color: 'rgba(255,255,255,0.75)', fontSize: 13 }}>Next prayer</Text>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 4 }}>
          <View>
            <Text style={{ fontFamily: F.x, color: '#fff', fontSize: 34, letterSpacing: -0.6 }}>{LABEL[next.name]}</Text>
            <Text style={{ fontFamily: F.m, color: 'rgba(255,255,255,0.85)', fontSize: 15, marginTop: 2, ...NUM }}>{t(next.at)}</Text>
          </View>
          <Text style={{ fontFamily: F.a, color: 'rgba(255,255,255,0.9)', fontSize: 34 }}>{ARABIC[next.name]}</Text>
        </View>
        <View style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.15)', marginVertical: 14 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View>
            <Text style={{ fontFamily: F.r, color: 'rgba(255,255,255,0.7)', fontSize: 12 }}>Begins in</Text>
            <Text style={{ fontFamily: F.b, color: '#fff', fontSize: 18, ...NUM }}>{untilText(next.at - now)}</Text>
          </View>
          {cur && cur.name !== 'sunrise' && (
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ fontFamily: F.r, color: 'rgba(255,255,255,0.7)', fontSize: 12 }}>{cur.ended ? (cur.name === 'isha' ? 'Best time for Isha' : `${LABEL[cur.name]} time`) : cur.name === 'isha' ? 'Best before' : `${LABEL[cur.name]} ends`}</Text>
              <Text style={{ fontFamily: F.b, color: cur.ended ? '#FFD9A0' : '#fff', fontSize: 18, ...NUM }}>{cur.ended ? (cur.name === 'isha' ? `ended ${t(cur.ends)}` : 'has ended') : t(cur.ends)}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Ramadan mode: suhoor and iftar countdown */}
      {h.m === 9 && <RamadanCard info={info} now={now} day={h.d} t={t} />}

      {/* today's times */}
      <Card style={{ paddingVertical: 4 }}>
        {PRAYERS.map((k, i) => {
          const isNext = next.name === k && today[k] > now;
          const past = today[k] <= now && !isNext;
          const alarm = k !== 'sunrise' && s.alerts[k]?.adhan;
          return (
            <View key={k} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: i < 5 ? 1 : 0, borderBottomColor: C.line }}>
              <View style={{ width: 4, height: 22, borderRadius: 2, backgroundColor: isNext ? C.primary : 'transparent', marginRight: 10, marginLeft: -6 }} />
              <Text style={{ flex: 1, fontFamily: isNext ? F.b : F.m, fontSize: 15.5, color: past ? C.faint : C.text }}>{LABEL[k]}</Text>
              <Text style={{ fontFamily: F.a, fontSize: 17, color: past ? C.faint : C.sub, marginRight: 14 }}>{ARABIC[k]}</Text>
              <Text style={{ fontFamily: isNext ? F.b : F.s, fontSize: 15.5, color: isNext ? C.primary : past ? C.faint : C.text, width: 78, textAlign: 'right', ...NUM }}>{t(today[k])}</Text>
              {k === 'sunrise' ? (
                <View style={{ width: 36 }} />
              ) : (
                <Pressable onPress={() => toggleAdhan(k)} hitSlop={8} style={{ width: 36, alignItems: 'flex-end' }}>
                  <Feather name={alarm ? 'bell' : 'bell-off'} size={17} color={alarm ? C.primary : C.faint} />
                </Pressable>
              )}
            </View>
          );
        })}
      </Card>
      <Text style={{ fontFamily: F.r, fontSize: 12, color: C.faint, textAlign: 'center', marginBottom: 14 }}>
        Times for {s.place.city || 'your area'} · {method?.label}
      </Text>

      {/* quick actions */}
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
        {[
          ['compass', 'Qibla', () => setTab('qibla')],
          ['circle', 'Tasbih', () => push('tasbih')],
          ['heart', 'Duas', () => push('duas')],
          ['book-open', s.quran.last ? 'Continue' : 'Quran', () => (s.quran.last ? push('reader', { n: s.quran.last.s, start: s.quran.last.a }) : setTab('quran'))],
        ].map(([icon, label, on]) => (
          <Pressable key={label} onPress={on} style={({ pressed }) => ({ flex: 1, backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.line, paddingVertical: 14, alignItems: 'center', gap: 6, opacity: pressed ? 0.8 : 1 })}>
            <Feather name={icon} size={20} color={C.primary} />
            <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text }}>{label}</Text>
          </Pressable>
        ))}
      </View>
      {!!s.quran.last && (
        <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginTop: -4, marginBottom: 12, textAlign: 'center' }}>
          Last read: {SURAHS[s.quran.last.s - 1].name} · ayah {s.quran.last.a}
        </Text>
      )}

      {/* today in the Islamic calendar */}
      {events.map((e) => (
        <Card key={e.title} onPress={() => push('calendar')} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: C.goldSoft, borderColor: '#EADFC6' }}>
          <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' }}>
            <Feather name={e.icon || 'star'} size={18} color={C.gold} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.s, fontSize: 14.5, color: C.text }}>{e.title}</Text>
            <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginTop: 2 }} numberOfLines={2}>{e.short || e.note}</Text>
          </View>
        </Card>
      ))}

      {/* daily goals */}
      <Card style={{ paddingVertical: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
          <Text style={{ flex: 1, fontFamily: F.s, fontSize: 12, color: C.sub, letterSpacing: 0.8 }}>TODAY’S GOALS</Text>
          <Text style={{ fontFamily: F.b, fontSize: 13, color: C.primary, ...NUM }}>
            {goals.filter((g) => g.done).length}/{goals.length}
          </Text>
        </View>
        {goals.map((g, i) => (
          <Pressable key={g.key} onPress={g.go} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.line, opacity: pressed ? 0.7 : 1 })}>
            <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: g.done ? 0 : 2, borderColor: C.line, backgroundColor: g.done ? C.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              {g.done && <Feather name="check" size={15} color="#fff" />}
            </View>
            <Text style={{ flex: 1, fontFamily: F.m, fontSize: 15, color: g.done ? C.sub : C.text, textDecorationLine: g.done ? 'line-through' : 'none' }}>{g.title}</Text>
            <Text style={{ fontFamily: F.s, fontSize: 13, color: g.done ? C.primary : C.faint, ...NUM }}>{g.meta}</Text>
            <Feather name="chevron-right" size={16} color={C.faint} />
          </Pressable>
        ))}
      </Card>

      {/* learn */}
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
        {[
          ['droplet', 'Learn Wudu', 'Step by step', 'wudu'],
          ['user', 'Learn Prayer', 'Every position', 'prayer'],
        ].map(([icon, title, sub, guide]) => (
          <Pressable key={guide} onPress={() => push('learn', { guide })} style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.primarySoft, borderRadius: 16, padding: 14, opacity: pressed ? 0.8 : 1 })}>
            <View style={{ width: 36, height: 36, borderRadius: 11, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' }}>
              <Feather name={icon} size={18} color={C.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.s, fontSize: 14, color: C.text }}>{title}</Text>
              <Text style={{ fontFamily: F.r, fontSize: 12, color: C.sub, marginTop: 1 }}>{sub}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      {/* ayah of the day */}
      {ayah && (
        <Card onPress={() => push('reader', { n: ayah.s, start: ayah.a })} style={{ backgroundColor: C.goldSoft, borderColor: '#EADFC6' }}>
          <Text style={{ fontFamily: F.s, fontSize: 12, color: C.gold, letterSpacing: 0.8 }}>AYAH OF THE DAY</Text>
          <Text style={{ fontFamily: F.q, fontSize: 24, color: C.text, textAlign: 'right', lineHeight: 50, marginTop: 8, writingDirection: 'rtl' }}>{ayah.ar}</Text>
          <Text style={{ fontFamily: F.r, fontSize: 15, color: C.text, lineHeight: 23, marginTop: 6 }}>{ayah.en}</Text>
          <Text style={{ fontFamily: F.s, fontSize: 12.5, color: C.sub, marginTop: 10 }}>
            {SURAHS[ayah.s - 1].name} {ayah.s}:{ayah.a}
          </Text>
        </Card>
      )}

      {/* hadith of the day */}
      <Card onPress={() => push('hadith')}>
        <Text style={{ fontFamily: F.s, fontSize: 12, color: C.primary, letterSpacing: 0.8 }}>HADITH OF THE DAY</Text>
        <Text style={{ fontFamily: F.m, fontSize: 15.5, color: C.text, lineHeight: 24, marginTop: 8 }}>“{hd[0]}”</Text>
        <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginTop: 8 }}>{hd[1]}</Text>
      </Card>
    </Screen>
  );
}
