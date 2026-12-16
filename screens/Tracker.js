import React, { useState } from 'react';
import { View, Text, Pressable, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { C, F, NUM, Screen, Card, Label, Segmented, Button, Toggle } from '../ui';
import { SALAH, LABEL, ARABIC, timesFor } from '../prayer';
import { SURAHS } from '../quran';
import { addDays, trimLog } from '../store';
import { STATUS, prayedCount, prayerStreak, lastDays, monthStats, readStreak, khatmStatus, todayKey } from '../habits';
import { globalIndex } from '../quran';
import { AdBanner } from '../ads';

const shortDay = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' }).slice(0, 2);
};
const longDay = (key, today) => {
  if (key === today) return 'Today';
  if (key === addDays(today, -1)) return 'Yesterday';
  const [y, m, d] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' });
};

function Stat({ value, label, color = C.text }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={{ fontFamily: F.x, fontSize: 24, color, ...NUM }}>{value}</Text>
      <Text style={{ fontFamily: F.m, fontSize: 12, color: C.sub, marginTop: 2, textAlign: 'center' }}>{label}</Text>
    </View>
  );
}

function Prayers({ s, update, cfg }) {
  const today = todayKey(cfg);
  const [day, setDay] = useState(today);
  const log = s.prayed?.[day] || {};
  const t = day === today && cfg ? timesFor(cfg, new Date()) : null;
  const started = (k) => !t || new Date() >= t[k];

  const set = (k, v) => {
    Haptics.selectionAsync().catch(() => {});
    update((x) => {
      const cur = x.prayed?.[day]?.[k];
      const next = cur === v ? undefined : v;
      const dayLog = { ...(x.prayed?.[day] || {}) };
      if (next) dayLog[k] = next;
      else delete dayLog[k];
      const qada = { ...x.qada };
      if (cur === 'missed' && next !== 'missed') qada[k] = Math.max(0, (qada[k] || 0) - 1);
      if (next === 'missed' && cur !== 'missed') qada[k] = (qada[k] || 0) + 1;
      return { prayed: trimLog({ ...(x.prayed || {}), [day]: dayLog }), qada };
    });
  };
  const week = lastDays(today, 7);
  const streak = prayerStreak(s.prayed, today);
  const m = monthStats(s.prayed, today);

  return (
    <>
      <Card style={{ flexDirection: 'row', paddingVertical: 18 }}>
        <Stat value={streak} label={streak === 1 ? 'day streak' : 'days streak'} color={C.primary} />
        <View style={{ width: 1, backgroundColor: C.line }} />
        <Stat value={`${m.pct}%`} label="on time, 30 days" />
        <View style={{ width: 1, backgroundColor: C.line }} />
        <Stat value={Object.values(s.qada || {}).reduce((a, b) => a + b, 0)} label="qada to make up" color={C.gold} />
      </Card>

      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, marginBottom: 8 }}>
        <Pressable onPress={() => setDay(addDays(day, -1))} hitSlop={10} style={{ padding: 6 }}>
          <Feather name="chevron-left" size={22} color={C.text} />
        </Pressable>
        <Text style={{ flex: 1, textAlign: 'center', fontFamily: F.s, fontSize: 16, color: C.text }}>{longDay(day, today)}</Text>
        <Pressable onPress={() => day < today && setDay(addDays(day, 1))} hitSlop={10} style={{ padding: 6, opacity: day < today ? 1 : 0.25 }}>
          <Feather name="chevron-right" size={22} color={C.text} />
        </Pressable>
      </View>
      <Card style={{ paddingVertical: 4 }}>
        {SALAH.map((k, i) => {
          const v = log[k];
          const can = started(k);
          return (
            <View key={k} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: i < 4 ? 1 : 0, borderBottomColor: C.line, opacity: can ? 1 : 0.45 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.s, fontSize: 15.5, color: C.text }}>{LABEL[k]}</Text>
                <Text style={{ fontFamily: F.a, fontSize: 14, color: C.faint }}>{ARABIC[k]}</Text>
              </View>
              {can ? (
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  {['ontime', 'late', 'missed'].map((st) => {
                    const on = v === st;
                    const S = STATUS[st];
                    return (
                      <Pressable key={st} onPress={() => set(k, st)} hitSlop={4} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 999, backgroundColor: on ? S.color : C.card2 }}>
                        <Feather name={S.icon} size={13} color={on ? '#fff' : C.sub} />
                        <Text style={{ fontFamily: F.s, fontSize: 12, color: on ? '#fff' : C.sub }}>{S.label}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : (
                <Text style={{ fontFamily: F.m, fontSize: 13, color: C.faint }}>Not yet time</Text>
              )}
            </View>
          );
        })}
      </Card>

      <Label>This week</Label>
      <Card>
        <View style={{ flexDirection: 'row' }}>
          <View style={{ width: 66 }} />
          {week.map((d) => (
            <Text key={d} style={{ flex: 1, textAlign: 'center', fontFamily: d === today ? F.b : F.m, fontSize: 12, color: d === today ? C.primary : C.sub }}>{shortDay(d)}</Text>
          ))}
        </View>
        {SALAH.map((k) => (
          <View key={k} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
            <Text style={{ width: 66, fontFamily: F.m, fontSize: 13, color: C.text }}>{LABEL[k]}</Text>
            {week.map((d) => {
              const v = s.prayed?.[d]?.[k];
              return (
                <View key={d} style={{ flex: 1, alignItems: 'center' }}>
                  <View style={{ width: 18, height: 18, borderRadius: 6, backgroundColor: v ? STATUS[v].color : C.line, opacity: v === 'late' ? 0.9 : 1 }} />
                </View>
              );
            })}
          </View>
        ))}
        <View style={{ flexDirection: 'row', gap: 14, marginTop: 14, justifyContent: 'center' }}>
          {['ontime', 'late', 'missed'].map((st) => (
            <View key={st} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: STATUS[st].color }} />
              <Text style={{ fontFamily: F.r, fontSize: 12, color: C.sub }}>{STATUS[st].label}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Label>Qada (prayers to make up)</Label>
      <Card style={{ paddingVertical: 4 }}>
        {[...SALAH, 'witr'].map((k, i) => (
          <View key={k} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: i < 5 ? 1 : 0, borderBottomColor: C.line }}>
            <Text style={{ flex: 1, fontFamily: F.m, fontSize: 15, color: C.text }}>{LABEL[k] || 'Witr'}</Text>
            <Pressable onPress={() => update((x) => ({ qada: { ...x.qada, [k]: Math.max(0, (x.qada[k] || 0) - 1) } }))} hitSlop={6} style={{ width: 34, height: 32, borderRadius: 9, backgroundColor: C.card2, alignItems: 'center', justifyContent: 'center' }}>
              <Feather name="minus" size={15} color={C.text} />
            </Pressable>
            <Text style={{ width: 52, textAlign: 'center', fontFamily: F.b, fontSize: 16, color: (s.qada?.[k] || 0) ? C.gold : C.faint, ...NUM }}>{s.qada?.[k] || 0}</Text>
            <Pressable onPress={() => update((x) => ({ qada: { ...x.qada, [k]: (x.qada[k] || 0) + 1 } }))} hitSlop={6} style={{ width: 34, height: 32, borderRadius: 9, backgroundColor: C.card2, alignItems: 'center', justifyContent: 'center' }}>
              <Feather name="plus" size={15} color={C.text} />
            </Pressable>
          </View>
        ))}
      </Card>
      <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginHorizontal: 6, lineHeight: 18 }}>
        Marking a prayer as missed adds it here. Tap minus each time you make one up.
      </Text>
    </>
  );
}

const PLAN_DAYS = [7, 15, 30, 60, 90];

function QuranHabit({ s, update, cfg, push }) {
  const today = todayKey(cfg);
  const read = s.readLog?.[today] || 0;
  const goal = s.goals?.quranAyahs || 20;
  const week = lastDays(today, 7);
  const max = Math.max(goal, ...week.map((d) => s.readLog?.[d] || 0));
  const k = khatmStatus(s.khatm, s.quran?.last, today);
  const last = s.quran?.last;
  const startPlan = (days) =>
    update((x) => {
      const l = x.quran?.last;
      const fromStart = !l || (l.s === 114 && l.a >= 6);
      return { khatm: { start: today, days, startIndex: fromStart ? 0 : globalIndex(l.s, l.a) } };
    });

  return (
    <>
      <Card style={{ flexDirection: 'row', paddingVertical: 18 }}>
        <Stat value={read} label="ayahs today" color={C.primary} />
        <View style={{ width: 1, backgroundColor: C.line }} />
        <Stat value={goal} label="daily goal" />
        <View style={{ width: 1, backgroundColor: C.line }} />
        <Stat value={readStreak(s.readLog, today)} label="day streak" color={C.gold} />
      </Card>

      <Label>Last 7 days</Label>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 110, gap: 8 }}>
          {week.map((d) => {
            const v = s.readLog?.[d] || 0;
            return (
              <View key={d} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                {v > 0 && <Text style={{ fontFamily: F.s, fontSize: 10.5, color: C.sub, marginBottom: 3, ...NUM }}>{v}</Text>}
                <View style={{ width: '70%', height: Math.max(4, (v / max) * 80), borderRadius: 5, backgroundColor: v >= goal ? C.primary : v > 0 ? C.primary + '66' : C.line }} />
              </View>
            );
          })}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
          {week.map((d) => (
            <Text key={d} style={{ flex: 1, textAlign: 'center', fontFamily: d === today ? F.b : F.m, fontSize: 12, color: d === today ? C.primary : C.sub }}>{shortDay(d)}</Text>
          ))}
        </View>
      </Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: 6, marginBottom: 4 }}>
        <Text style={{ flex: 1, fontFamily: F.m, fontSize: 14, color: C.text }}>Daily goal (ayahs)</Text>
        {[10, 20, 50, 100].map((g) => (
          <Pressable key={g} onPress={() => update((x) => ({ goals: { ...x.goals, quranAyahs: g } }))} style={{ paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999, marginLeft: 6, backgroundColor: goal === g ? C.primary : C.card2 }}>
            <Text style={{ fontFamily: F.s, fontSize: 12.5, color: goal === g ? '#fff' : C.sub }}>{g}</Text>
          </Pressable>
        ))}
      </View>

      <Label>Khatm planner</Label>
      {!k ? (
        <Card>
          <Text style={{ fontFamily: F.s, fontSize: 16, color: C.text }}>Complete the Quran</Text>
          <Text style={{ fontFamily: F.r, fontSize: 14, color: C.sub, marginTop: 4, lineHeight: 20 }}>
            Choose how many days. Huda shows exactly where to read to each day and tracks you from the reader.
            {last ? ` Your plan starts from where you are now: ${SURAHS[last.s - 1].name}, ayah ${last.a}.` : ''}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
            {PLAN_DAYS.map((d) => (
              <Pressable key={d} onPress={() => startPlan(d)} style={({ pressed }) => ({ paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, backgroundColor: pressed ? C.primary : C.primarySoft })}>
                <Text style={{ fontFamily: F.s, fontSize: 14, color: C.primary }}>{d} days</Text>
              </Pressable>
            ))}
          </View>
          <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.faint, marginTop: 10 }}>30 days is about 20 pages, one juz, a day.</Text>
        </Card>
      ) : (
        <Card>
          {k.finished ? (
            <>
              <Text style={{ fontFamily: F.b, fontSize: 18, color: C.primary }}>Khatm complete, MashaAllah!</Text>
              <Text style={{ fontFamily: F.r, fontSize: 14, color: C.sub, marginTop: 4 }}>May Allah accept it from you. Start a new one whenever you are ready.</Text>
            </>
          ) : (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ flex: 1, fontFamily: F.s, fontSize: 15.5, color: C.text }}>
                  Day {k.dayNo} of {s.khatm.days}
                </Text>
                <Text style={{ fontFamily: F.b, fontSize: 15, color: C.primary, ...NUM }}>{k.pct}%</Text>
              </View>
              <View style={{ height: 8, borderRadius: 4, backgroundColor: C.line, marginTop: 10, overflow: 'hidden' }}>
                <View style={{ width: `${k.pct}%`, height: 8, backgroundColor: C.primary }} />
              </View>
              <View style={{ marginTop: 14, backgroundColor: C.card2, borderRadius: 12, padding: 12 }}>
                <Text style={{ fontFamily: F.m, fontSize: 13, color: C.sub }}>Read today until</Text>
                <Text style={{ fontFamily: F.s, fontSize: 16, color: C.text, marginTop: 2 }}>
                  {SURAHS[k.target.s - 1].name}, ayah {k.target.a}
                </Text>
                <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginTop: 2 }}>
                  About {k.perDay} ayahs (≈ {k.pages} pages) a day
                </Text>
              </View>
              <Text style={{ fontFamily: F.s, fontSize: 13.5, marginTop: 10, color: k.diff >= 0 ? C.primary : C.danger }}>
                {k.overdue ? 'The planned days have passed. Keep going, you are close.' : k.diff >= 0 ? `On track${k.diff > 0 ? `, ${k.diff} ayahs ahead` : ''}` : `${-k.diff} ayahs behind today’s target`}
              </Text>
            </>
          )}
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
            {!k.finished && (
              <View style={{ flex: 1.4 }}>
                <Button title="Continue reading" icon="book-open" onPress={() => (last ? push('reader', { n: last.s, start: last.a }) : push('reader', { n: 1, start: 1 }))} />
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Button
                title={k.finished ? 'New khatm' : 'End plan'}
                kind="secondary"
                onPress={() =>
                  k.finished
                    ? update({ khatm: null, quran: { ...s.quran, last: null } })
                    : Alert.alert('End this plan?', 'Your reading position stays saved.', [{ text: 'Cancel', style: 'cancel' }, { text: 'End plan', style: 'destructive', onPress: () => update({ khatm: null }) }])
                }
              />
            </View>
          </View>
        </Card>
      )}
    </>
  );
}

export default function Tracker(props) {
  const [tab, setTab] = useState(props.initial || 'prayers');
  return (
    <Screen title="Trackers" sub="Small steps, every day" onBack={props.onBack}>
      <Segmented
        options={[
          { key: 'prayers', label: 'Prayers' },
          { key: 'quran', label: 'Quran' },
        ]}
        value={tab}
        onChange={setTab}
        style={{ marginBottom: 12 }}
      />
      {tab === 'prayers' ? <Prayers {...props} /> : <QuranHabit {...props} />}
      <AdBanner />
    </Screen>
  );
}
