import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { C, F, NUM, Screen, Card, Hint, Hero, LiveDot, Tap, shadow } from '../ui';
import { current, hijri, fmtTime, fmtDate, untilText, endOf, PRAYERS, SALAH, LABEL, ARABIC, METHODS, nameOf, arabicOf, isFriday } from '../prayer';
import { FridayCard } from './Friday';
import { RamadanCard } from './Ramadan';
import { AdNative } from '../ads';
import { surah, SURAHS } from '../quran';
import { prayedCount, todayKey, prayerPatch, STATUS } from '../habits';
import { hadithOfDay } from './Hadith';
import { eventsOn } from '../calendar';
import { batteryRestricted, openBatterySettings } from '../notify';
import { AppState } from 'react-native';

// short, well-known ayahs for "Ayah of the day"
const DAILY = [
  [2, 152], [2, 186], [2, 286], [3, 139], [3, 173], [13, 28], [94, 5], [94, 6], [65, 3], [39, 53], [2, 153], [40, 60],
  [20, 114], [3, 8], [17, 24], [25, 74], [7, 23], [21, 87], [29, 69], [33, 41], [57, 4], [9, 51], [14, 7], [16, 97],
  [18, 10], [23, 118], [59, 10], [2, 201], [6, 162], [50, 16], [51, 56], [3, 200], [8, 46], [11, 115], [12, 87],
  [15, 98], [16, 128], [24, 35], [28, 24], [31, 17], [35, 34], [42, 36], [49, 13], [55, 13], [64, 11], [73, 8], [93, 4], [93, 5],
];
const dayIndex = (d) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 86400000);

// Ayah and Hadith of the day, swipeable
function Inspiration({ ayah, hd, push }) {
  const [w, setW] = useState(0);
  const [i, setI] = useState(0);
  const cards = [
    <Pressable key="a" disabled={!ayah} onPress={() => push('reader', { n: ayah.s, start: ayah.a })} style={{ width: w, paddingRight: 2 }}>
      {!ayah ? (
        <View style={{ backgroundColor: C.goldSoft, borderColor: '#EADFC6', borderWidth: 1, borderRadius: 20, padding: 16, minHeight: 230 }}>
          <Text style={{ fontFamily: F.s, fontSize: 12, color: C.gold, letterSpacing: 0.8 }}>AYAH OF THE DAY</Text>
        </View>
      ) : (
        <View style={{ backgroundColor: C.goldSoft, borderColor: '#EADFC6', borderWidth: 1, borderRadius: 20, padding: 16, minHeight: 230 }}>
          <Text style={{ fontFamily: F.s, fontSize: 12, color: C.gold, letterSpacing: 0.8 }}>AYAH OF THE DAY</Text>
          <Text style={{ fontFamily: F.q, fontSize: 23, color: C.text, textAlign: 'right', lineHeight: 48, marginTop: 6, writingDirection: 'rtl' }}>{ayah.ar}</Text>
          <Text style={{ fontFamily: F.r, fontSize: 15, color: C.text, lineHeight: 23, marginTop: 4 }}>{ayah.en}</Text>
          <Text style={{ fontFamily: F.s, fontSize: 12.5, color: C.sub, marginTop: 10 }}>
            {SURAHS[ayah.s - 1].name} {ayah.s}:{ayah.a}
          </Text>
        </View>
      )}
    </Pressable>,
    <Pressable key="h" onPress={() => push('hadith')} style={{ width: w, paddingLeft: 2 }}>
      <View style={{ backgroundColor: C.card, borderColor: C.line, borderWidth: 1, borderRadius: 20, padding: 16, minHeight: 230 }}>
        <Text style={{ fontFamily: F.s, fontSize: 12, color: C.primary, letterSpacing: 0.8 }}>HADITH OF THE DAY</Text>
        <Text style={{ fontFamily: F.m, fontSize: 16, color: C.text, lineHeight: 25, marginTop: 10 }}>“{hd[0]}”</Text>
        <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginTop: 10 }}>{hd[1]}</Text>
      </View>
    </Pressable>,
  ].filter(Boolean);
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ marginBottom: 6 }}>
      {w > 0 && (
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={(e) => setI(Math.round(e.nativeEvent.contentOffset.x / w))} onScroll={(e) => setI(Math.round(e.nativeEvent.contentOffset.x / w))} scrollEventThrottle={64}>
          {cards}
        </ScrollView>
      )}
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 }}>
        {cards.map((_, k) => (
          <View key={k} style={{ width: k === i ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: k === i ? C.primary : C.line }} />
        ))}
      </View>
    </View>
  );
}

export default function Home({ s, cfg, now, push, setTab, update }) {
  const info = useMemo(() => (cfg ? current(cfg, now) : null), [cfg, Math.floor(now.getTime() / 30000)]);
  const h = hijri(now, s.hijriAdjust);
  const [ayah, setAyah] = useState(null);
  const [bat, setBat] = useState(false);
  useEffect(() => {
    const check = () => batteryRestricted().then(setBat).catch(() => {});
    check();
    const sub = AppState.addEventListener('change', (st) => st === 'active' && check());
    return () => sub.remove();
  }, []);
  const pick = DAILY[((dayIndex(now) % DAILY.length) + DAILY.length) % DAILY.length];
  useEffect(() => {
    surah(pick[0]).then((v) => setAyah({ s: pick[0], a: pick[1], ar: v[pick[1] - 1][0], en: v[pick[1] - 1][s.quran.translation] || v[pick[1] - 1][1] })).catch(() => {});
  }, [pick[0], pick[1], s.quran.translation]);

  if (!info) return <Screen title="Huda" />;
  const { today, tomorrow, next, current: cur } = info;
  const tz = cfg.tz;
  const t = (d) => fmtTime(d, tz, s.h24);
  const greeting = (() => {
    const hr = Number(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', hour12: false }).format(now));
    return hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  })();
  const toggleAdhan = (k) => update({ alerts: { ...s.alerts, [k]: { ...s.alerts[k], adhan: !s.alerts[k]?.adhan } } });
  const method = METHODS.find((m) => m.key === cfg.method);
  const dk = todayKey(cfg);
  const log = s.prayed?.[dk] || {};
  const hd = hadithOfDay(now);
  const events = eventsOn(now, s.hijriAdjust).filter((e) => e.home);
  const ad = s.adhkarLog?.[dk] || {};
  const pc = prayedCount(log);
  const read = s.readLog?.[dk] || 0;
  const goal = s.goals?.quranAyahs || 20;

  // ticking a prayer: on time while its time lasts, late after it ends
  const mark = (k) => {
    const ends = endOf(k, today, tomorrow);
    const status = log[k] ? log[k] : ends && now > ends ? 'late' : 'ontime';
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    update((x) => prayerPatch(x, dk, k, status));
  };
  // the latest prayer that has started today and isn't marked yet
  const ask = [...SALAH].reverse().find((k) => today[k] <= now && !log[k]);

  const goals = [
    { key: 'prayers', title: 'Pray the five prayers', meta: `${pc}/5`, done: pc === 5, go: () => push('tracker') },
    { key: 'morning', title: 'Morning adhkar', meta: ad.morning ? 'Done' : '', done: !!ad.morning, go: () => push('adhkar', { initial: 'morning' }) },
    { key: 'evening', title: 'Evening adhkar', meta: ad.evening ? 'Done' : '', done: !!ad.evening, go: () => push('adhkar', { initial: 'evening' }) },
    { key: 'quran', title: `Read ${goal} ayahs of Quran`, meta: `${Math.min(read, goal)}/${goal}`, done: read >= goal, go: () => (s.quran.last ? push('reader', { n: s.quran.last.s, start: s.quran.last.a }) : setTab('quran')) },
  ];
  const goalsDone = goals.filter((g) => g.done).length;
  // how far we are from the last prayer time to the next one
  const prevAt = [...PRAYERS].reverse().map((k) => today[k]).find((d) => d <= now);
  const windowPct = prevAt ? Math.min(1, Math.max(0, (now - prevAt) / (next.at - prevAt))) : 0;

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
      <Hero>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <LiveDot beat={Math.floor(now.getTime() / 60000)} />
          <Text style={{ fontFamily: F.m, color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>Next prayer</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 4 }}>
          <View>
            <Text style={{ fontFamily: F.x, color: '#fff', fontSize: 34, letterSpacing: -0.6 }}>{nameOf(next.name, next.at, tz)}</Text>
            <Text style={{ fontFamily: F.m, color: 'rgba(255,255,255,0.85)', fontSize: 15, marginTop: 2, ...NUM }}>{t(next.at)}</Text>
          </View>
          <Text style={{ fontFamily: F.a, color: 'rgba(255,255,255,0.9)', fontSize: 34 }}>{arabicOf(next.name, next.at, tz)}</Text>
        </View>
        <View style={{ height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.14)', marginVertical: 14, overflow: 'hidden' }}>
          <View style={{ width: `${Math.round(windowPct * 100)}%`, height: 5, borderRadius: 3, backgroundColor: '#E3C27A' }} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View>
            <Text style={{ fontFamily: F.r, color: 'rgba(255,255,255,0.7)', fontSize: 12 }}>Begins in</Text>
            <Text style={{ fontFamily: F.b, color: '#fff', fontSize: 18, ...NUM }}>{untilText(next.at - now)}</Text>
          </View>
          {cur && cur.name !== 'sunrise' && (
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ fontFamily: F.r, color: 'rgba(255,255,255,0.7)', fontSize: 12 }}>{cur.ended ? (cur.name === 'isha' ? 'Best time for Isha' : `${nameOf(cur.name, now, tz)} time`) : cur.name === 'isha' ? 'Best before' : `${nameOf(cur.name, now, tz)} ends`}</Text>
              <Text style={{ fontFamily: F.b, color: cur.ended ? '#FFD9A0' : '#fff', fontSize: 18, ...NUM }}>{cur.ended ? (cur.name === 'isha' ? `ended ${t(cur.ends)}` : 'has ended') : t(cur.ends)}</Text>
            </View>
          )}
        </View>
        {ask && (
          <Pressable onPress={() => mark(ask)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, backgroundColor: pressed ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.12)', borderRadius: 14, paddingVertical: 11, paddingHorizontal: 14 })}>
            <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: 'rgba(255,255,255,0.8)' }} />
            <Text style={{ flex: 1, fontFamily: F.s, fontSize: 14, color: '#fff' }}>Prayed {nameOf(ask, now, tz)}? Tap to mark it</Text>
            <Feather name="check" size={18} color="#fff" />
          </Pressable>
        )}
      </Hero>

      {/* battery saver can delay alerts on many Android phones */}
      {bat && !s.hints?.battery && (
        <Card style={{ backgroundColor: C.amberSoft, borderColor: '#F0D9BE' }}>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
            <Feather name="battery-charging" size={18} color={C.amber} style={{ marginTop: 1 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.s, fontSize: 14.5, color: C.text }}>Battery saver may delay your alerts</Text>
              <Text style={{ fontFamily: F.r, fontSize: 13, color: C.sub, marginTop: 3, lineHeight: 18 }}>Let Huda run in the background so the adhan always arrives on time.</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
            <Pressable onPress={openBatterySettings} style={({ pressed }) => ({ flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 12, backgroundColor: pressed ? '#B06D25' : C.amber })}>
              <Text style={{ fontFamily: F.s, fontSize: 13.5, color: '#fff' }}>Fix it</Text>
            </Pressable>
            <Pressable onPress={() => update((x) => ({ hints: { ...(x.hints || {}), battery: true } }))} style={{ paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: F.s, fontSize: 13.5, color: C.sub }}>Not now</Text>
            </Pressable>
          </View>
        </Card>
      )}

      {/* Ramadan mode: suhoor and iftar countdown */}
      {h.m === 9 && <RamadanCard info={info} now={now} day={h.d} t={t} />}

      <Hint s={s} update={update} id="home-tick" icon="check-circle" text="Tap the circle beside a prayer once you have prayed it. Hold it to open your prayer tracker." />

      {/* today's times, with a tick for each prayer */}
      <Card style={{ paddingVertical: 4 }}>
        {PRAYERS.map((k, i) => {
          const isNext = next.name === k && today[k] > now;
          const started = today[k] <= now;
          const past = started && !isNext;
          const alarm = k !== 'sunrise' && s.alerts[k]?.adhan;
          const st = log[k];
          return (
            <View key={k} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 11, borderBottomWidth: i < 5 ? 1 : 0, borderBottomColor: C.line }}>
              {k === 'sunrise' ? (
                <View style={{ width: 26, height: 26, alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                  <Feather name="sunrise" size={16} color={C.faint} />
                </View>
              ) : (
                <Pressable disabled={!started} onPress={() => mark(k)} onLongPress={() => push('tracker')} hitSlop={8} style={{ marginRight: 12 }}>
                  <View style={{ width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', borderWidth: st ? 0 : 2, borderColor: started ? (isNext ? C.primary : '#C9C3B5') : C.line, backgroundColor: st ? STATUS[st].color : 'transparent' }}>
                    {!!st && <Feather name={STATUS[st].icon} size={14} color="#fff" />}
                  </View>
                </Pressable>
              )}
              <Text style={{ flex: 1, fontFamily: isNext ? F.b : F.m, fontSize: 15.5, color: isNext ? C.text : past && k !== 'sunrise' && !st ? C.text : past ? C.faint : C.text }}>{nameOf(k, now, tz)}</Text>
              <Text style={{ fontFamily: F.a, fontSize: 17, color: past ? C.faint : C.sub, marginRight: 14 }}>{arabicOf(k, now, tz)}</Text>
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
        <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: C.line, marginTop: 2 }}>
          <Pressable onPress={() => push('prayer')} style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, opacity: pressed ? 0.6 : 1 })}>
            <Feather name="calendar" size={14} color={C.primary} />
            <Text style={{ fontFamily: F.s, fontSize: 13, color: C.primary }}>Other days</Text>
          </Pressable>
          <View style={{ width: 1, backgroundColor: C.line, marginVertical: 8 }} />
          <Pressable onPress={() => push('tracker')} style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, opacity: pressed ? 0.6 : 1 })}>
            <Feather name="bar-chart-2" size={14} color={C.primary} />
            <Text style={{ fontFamily: F.s, fontSize: 13, color: C.primary }}>Prayer tracker</Text>
          </Pressable>
        </View>
      </Card>
      <Text style={{ fontFamily: F.r, fontSize: 12, color: C.faint, textAlign: 'center', marginBottom: 14 }}>
        Times for {s.place.city || 'your area'} · {method?.label}
      </Text>

      {/* Friday: Jumu'ah sunnahs */}
      {isFriday(now, tz) && <FridayCard s={s} update={update} push={push} dk={dk} jumuah={t(today.dhuhr)} />}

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
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 10 }}>
          <Text style={{ flex: 1, fontFamily: F.s, fontSize: 12, color: C.sub, letterSpacing: 0.8 }}>TODAY’S GOALS</Text>
          <View style={{ width: 60, height: 6, borderRadius: 3, backgroundColor: C.line, overflow: 'hidden' }}>
            <View style={{ width: `${(goalsDone / goals.length) * 100}%`, height: 6, backgroundColor: C.primary }} />
          </View>
          <Text style={{ fontFamily: F.b, fontSize: 13, color: C.primary, ...NUM }}>
            {goalsDone}/{goals.length}
          </Text>
        </View>
        {goals.map((g) => (
          <Pressable key={g.key} onPress={g.go} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.line, opacity: pressed ? 0.7 : 1 })}>
            <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: g.done ? 0 : 2, borderColor: C.line, backgroundColor: g.done ? C.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              {g.done && <Feather name="check" size={14} color="#fff" />}
            </View>
            <Text style={{ flex: 1, fontFamily: F.m, fontSize: 15, color: g.done ? C.sub : C.text }}>{g.title}</Text>
            <Text style={{ fontFamily: F.s, fontSize: 13, color: g.done ? C.primary : C.faint, ...NUM }}>{g.meta}</Text>
            <Feather name="chevron-right" size={16} color={C.faint} />
          </Pressable>
        ))}
      </Card>

      {/* quick actions */}
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
        {[
          ['compass', 'Qibla', () => setTab('qibla'), C.teal, C.tealSoft],
          ['circle', 'Tasbih', () => push('tasbih'), C.indigo, C.indigoSoft],
          ['heart', 'Duas', () => push('duas'), C.rose, C.roseSoft],
          ['book-open', s.quran.last ? 'Continue' : 'Quran', () => (s.quran.last ? push('reader', { n: s.quran.last.s, start: s.quran.last.a }) : setTab('quran')), C.primary, C.primarySoft],
        ].map(([icon, label, on, col, soft]) => (
          <View key={label} style={{ flex: 1 }}>
            <Tap onPress={on} style={{ backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: '#EEEAE1', paddingVertical: 14, alignItems: 'center', gap: 7, ...shadow }}>
              <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: soft, alignItems: 'center', justifyContent: 'center' }}>
                <Feather name={icon} size={19} color={col} />
              </View>
              <Text style={{ fontFamily: F.s, fontSize: 12.5, color: C.text }}>{label}</Text>
            </Tap>
          </View>
        ))}
      </View>

      {/* daily inspiration: swipe between Ayah and Hadith of the day */}
      <Inspiration ayah={ayah} hd={hd} push={push} />
      <AdNative style={{ marginBottom: 6 }} />
    </Screen>
  );
}
