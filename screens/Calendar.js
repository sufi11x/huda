import React, { useMemo, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { C, F, NUM, Screen, Card, Label } from '../ui';
import { hijriMonth, upcoming, MONTH_NOTES, monthSource, addDaysDate } from '../calendar';
import { arabicNumber } from '../quran';
import { AdBanner } from '../ads';

const KIND = {
  eid: { color: '#1D6B56', bg: '#1D6B56', fg: '#fff', label: 'Eid' },
  fast: { color: '#B48A3C', bg: '#F6EEDC', fg: '#8A6A2C', label: 'Sunnah fast' },
  night: { color: '#4C5FA8', bg: '#E8EBF7', fg: '#3B4C8C', label: 'Special night' },
  season: { color: '#1D6B56', bg: '#E5F0EA', fg: '#1D6B56', label: 'Blessed days' },
  info: { color: '#9AA29E', bg: '#F1EEE6', fg: '#5E6A66', label: '' },
};
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const gFmt = (d, o) => d.toLocaleDateString('en-GB', o);

export default function Calendar({ s, now, onBack }) {
  const [anchor, setAnchor] = useState(now);
  const [sel, setSel] = useState(now);
  const adj = s.hijriAdjust || 0;
  const month = useMemo(() => hijriMonth(anchor, adj), [anchor.toDateString(), adj]);
  const up = useMemo(() => upcoming(now, adj, 7), [now.toDateString(), adj]);
  const first = month.days[0].g;
  const lead = first.getDay();
  const cells = [...Array(lead).fill(null), ...month.days];
  while (cells.length % 7) cells.push(null);
  const selDay = month.days.find((x) => sameDay(x.g, sel));
  const go = (dir) => setAnchor(addDaysDate(dir > 0 ? month.days[month.days.length - 1].g : first, dir > 0 ? 1 : -1));
  const gRange = `${gFmt(first, { month: 'short' })} – ${gFmt(month.days[month.days.length - 1].g, { month: 'short', year: 'numeric' })}`;
  const monthEvents = month.days.flatMap((x) => x.events.filter((e) => e.kind !== 'info').map((e) => ({ ...e, day: x })));
  const dedup = monthEvents.filter((e, i) => monthEvents.findIndex((y) => y.title === e.title) === i || e.kind === 'eid' || e.title.startsWith('White'));

  return (
    <Screen title="Hijri calendar" sub="Umm al-Qura · authentic occasions only" onBack={onBack}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
        <Pressable onPress={() => go(-1)} hitSlop={10} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="chevron-left" size={20} color={C.text} />
        </Pressable>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ fontFamily: F.b, fontSize: 20, color: C.text }}>
            {month.monthName} {month.y}
          </Text>
          <Text style={{ fontFamily: F.m, fontSize: 12.5, color: C.sub, marginTop: 1 }}>{gRange}</Text>
        </View>
        <Pressable onPress={() => go(1)} hitSlop={10} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="chevron-right" size={20} color={C.text} />
        </Pressable>
      </View>

      <Card style={{ paddingHorizontal: 8 }}>
        <View style={{ flexDirection: 'row', marginBottom: 6 }}>
          {WEEK.map((w) => (
            <Text key={w} style={{ flex: 1, textAlign: 'center', fontFamily: F.s, fontSize: 11.5, color: w === 'Fri' ? C.primary : C.faint }}>{w}</Text>
          ))}
        </View>
        {Array.from({ length: cells.length / 7 }).map((_, r) => (
          <View key={r} style={{ flexDirection: 'row' }}>
            {cells.slice(r * 7, r * 7 + 7).map((c, i) => {
              if (!c) return <View key={i} style={{ flex: 1, height: 54 }} />;
              const ev = c.events.find((e) => e.kind === 'eid') || c.events.find((e) => e.kind === 'fast') || c.events.find((e) => e.kind === 'night') || c.events.find((e) => e.kind === 'season');
              const K = ev ? KIND[ev.kind] : null;
              const isToday = sameDay(c.g, now);
              const isSel = sameDay(c.g, sel);
              return (
                <Pressable key={i} onPress={() => setSel(c.g)} style={{ flex: 1, height: 54, alignItems: 'center', justifyContent: 'center', padding: 2 }}>
                  <View style={{ width: '94%', height: '100%', borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: isSel ? C.text : K && ev.kind === 'eid' ? K.bg : K ? K.bg : 'transparent', borderWidth: isToday && !isSel ? 1.5 : 0, borderColor: C.primary }}>
                    <Text style={{ fontFamily: F.b, fontSize: 15, color: isSel ? '#fff' : K && ev.kind === 'eid' ? '#fff' : K ? K.fg : C.text, ...NUM }}>{c.h.d}</Text>
                    <Text style={{ fontFamily: F.m, fontSize: 10, color: isSel ? 'rgba(255,255,255,0.75)' : K && ev.kind === 'eid' ? 'rgba(255,255,255,0.8)' : C.faint, ...NUM }}>{c.g.getDate()}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginTop: 10 }}>
          {['eid', 'fast', 'night', 'season'].map((k) => (
            <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: KIND[k].color }} />
              <Text style={{ fontFamily: F.r, fontSize: 11.5, color: C.sub }}>{KIND[k].label}</Text>
            </View>
          ))}
        </View>
      </Card>

      {selDay && (
        <Card>
          <Text style={{ fontFamily: F.s, fontSize: 16, color: C.text }}>
            {selDay.h.d} {month.monthName} {month.y}
          </Text>
          <Text style={{ fontFamily: F.m, fontSize: 13, color: C.sub, marginTop: 2 }}>{gFmt(selDay.g, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</Text>
          {selDay.events.length ? (
            selDay.events.map((e) => (
              <View key={e.title} style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
                <View style={{ width: 4, borderRadius: 2, backgroundColor: KIND[e.kind].color }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: F.s, fontSize: 14.5, color: C.text }}>{e.title}</Text>
                  <Text style={{ fontFamily: F.r, fontSize: 13.5, color: C.sub, marginTop: 2, lineHeight: 19 }}>{e.note}</Text>
                  {!!e.src && <Text style={{ fontFamily: F.r, fontSize: 11.5, color: C.faint, marginTop: 3 }}>{e.src}</Text>}
                </View>
              </View>
            ))
          ) : (
            <Text style={{ fontFamily: F.r, fontSize: 13.5, color: C.faint, marginTop: 10 }}>No special occasion. Mondays and Thursdays are Sunnah fasting days.</Text>
          )}
        </Card>
      )}

      {!!MONTH_NOTES[month.m] && (
        <Card style={{ backgroundColor: C.goldSoft, borderColor: '#EADFC6' }}>
          <Text style={{ fontFamily: F.m, fontSize: 14, color: C.text, lineHeight: 20 }}>{MONTH_NOTES[month.m]}</Text>
          <Text style={{ fontFamily: F.r, fontSize: 11.5, color: C.sub, marginTop: 4 }}>{monthSource(month.m)}</Text>
        </Card>
      )}

      <Label>Coming up</Label>
      <Card style={{ paddingVertical: 4 }}>
        {up.map((e, i) => (
          <View key={e.title + i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, borderBottomWidth: i < up.length - 1 ? 1 : 0, borderBottomColor: C.line }}>
            <View style={{ width: 46, alignItems: 'center' }}>
              <Text style={{ fontFamily: F.b, fontSize: 17, color: KIND[e.kind].color, ...NUM }}>{e.h.d}</Text>
              <Text style={{ fontFamily: F.m, fontSize: 10.5, color: C.faint }} numberOfLines={1}>{e.h.monthName.split(' ')[0].slice(0, 8)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.s, fontSize: 14.5, color: C.text }}>{e.title}</Text>
              <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginTop: 1 }}>{gFmt(e.g, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</Text>
            </View>
            <Text style={{ fontFamily: F.s, fontSize: 12.5, color: C.sub, ...NUM }}>{e.inDays === 0 ? 'Today' : e.inDays === 1 ? 'Tomorrow' : `${e.inDays} days`}</Text>
          </View>
        ))}
      </Card>
      <Text style={{ fontFamily: F.r, fontSize: 12, color: C.faint, textAlign: 'center', marginTop: 8, lineHeight: 18, marginHorizontal: 8 }}>
        Only occasions established in the Quran and authentic Sunnah are shown. Dates follow the Umm al-Qura calendar; your local moon sighting may differ by a day. Adjust it in Settings.
      </Text>
      <AdBanner />
    </Screen>
  );
}
