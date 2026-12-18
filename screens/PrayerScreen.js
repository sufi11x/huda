import React, { useMemo, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { C, F, NUM, Screen, Card, Label } from '../ui';
import { timesFor, endOf, hijri, fmtTime, fmtDate, PRAYERS, LABEL, ARABIC, METHODS, nameOf, arabicOf } from '../prayer';
import { AdBanner } from '../ads';

export default function PrayerScreen({ s, cfg, now, push, onBack }) {
  const [offset, setOffset] = useState(0);
  const day = new Date(now.getTime() + offset * 86400000);
  const dayKey = fmtDate(day, cfg.tz, { year: 'numeric', month: 'numeric', day: 'numeric' });
  const t = useMemo(() => timesFor(cfg, day), [cfg, dayKey]);
  const t2 = useMemo(() => timesFor(cfg, new Date(day.getTime() + 86400000)), [cfg, dayKey]);
  const h = hijri(day, s.hijriAdjust);
  const f = (d) => fmtTime(d, cfg.tz, s.h24);
  const method = METHODS.find((m) => m.key === cfg.method);

  return (
    <Screen onBack={onBack} title="Prayer times" sub={`${s.place.city || 'Your location'}${s.place.country ? `, ${s.place.country}` : ''}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 6, marginBottom: 12 }}>
        <Pressable onPress={() => setOffset(offset - 1)} hitSlop={10} style={{ padding: 10 }}>
          <Feather name="chevron-left" size={22} color={C.text} />
        </Pressable>
        <Pressable onPress={() => setOffset(0)} style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ fontFamily: F.b, fontSize: 16, color: C.text }}>{offset === 0 ? 'Today' : offset === 1 ? 'Tomorrow' : offset === -1 ? 'Yesterday' : fmtDate(day, cfg.tz, { weekday: 'long' })}</Text>
          <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginTop: 2 }}>
            {fmtDate(day, cfg.tz, { day: 'numeric', month: 'long', year: 'numeric' })} · {h.d} {h.monthName} {h.y}
          </Text>
        </Pressable>
        <Pressable onPress={() => setOffset(offset + 1)} hitSlop={10} style={{ padding: 10 }}>
          <Feather name="chevron-right" size={22} color={C.text} />
        </Pressable>
      </View>

      <Card style={{ paddingVertical: 2 }}>
        {PRAYERS.map((k, i) => {
          const ends = endOf(k, t, t2);
          const live = offset === 0 && t[k] <= now && ends && ends > now && k !== 'sunrise';
          return (
            <View key={k} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 13, borderBottomWidth: i < 5 ? 1 : 0, borderBottomColor: C.line }}>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={{ fontFamily: F.s, fontSize: 16, color: C.text }}>{nameOf(k, day, cfg.tz)}</Text>
                  {live && (
                    <View style={{ backgroundColor: C.primarySoft, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>
                      <Text style={{ fontFamily: F.s, fontSize: 10.5, color: C.primary }}>NOW</Text>
                    </View>
                  )}
                </View>
                <Text style={{ fontFamily: F.r, fontSize: 12, color: C.sub, marginTop: 2, ...NUM }}>{k === 'sunrise' ? 'Fajr time ends' : k === 'isha' ? `Best before ${f(ends)} (midnight)` : `Until ${f(ends)}`}</Text>
              </View>
              <Text style={{ fontFamily: F.a, fontSize: 18, color: C.sub, marginRight: 14 }}>{arabicOf(k, day, cfg.tz)}</Text>
              <Text style={{ fontFamily: F.b, fontSize: 17, color: k === 'sunrise' ? C.sub : C.text, width: 84, textAlign: 'right', ...NUM }}>{f(t[k])}</Text>
            </View>
          );
        })}
      </Card>

      <Label>Night</Label>
      <Card style={{ paddingVertical: 4 }}>
        <View style={{ flexDirection: 'row', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: C.line }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.m, fontSize: 15, color: C.text }}>Islamic midnight</Text>
            <Text style={{ fontFamily: F.r, fontSize: 12, color: C.sub, marginTop: 2 }}>Preferred end of Isha time</Text>
          </View>
          <Text style={{ fontFamily: F.s, fontSize: 15.5, color: C.text, ...NUM }}>{f(t.midnight)}</Text>
        </View>
        <View style={{ flexDirection: 'row', paddingVertical: 11 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.m, fontSize: 15, color: C.text }}>Last third of the night</Text>
            <Text style={{ fontFamily: F.r, fontSize: 12, color: C.sub, marginTop: 2 }}>The best time for Tahajjud</Text>
          </View>
          <Text style={{ fontFamily: F.s, fontSize: 15.5, color: C.text, ...NUM }}>{f(t.lastThird)}</Text>
        </View>
      </Card>

      <Card onPress={() => push('settings')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Feather name="sliders" size={18} color={C.primary} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.s, fontSize: 14.5, color: C.text }}>{method?.label}</Text>
          <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginTop: 2 }}>
            Follows your region · {cfg.tz.replace(/_/g, ' ')}
          </Text>
        </View>
        <Text style={{ fontFamily: F.s, fontSize: 13, color: C.primary }}>Change</Text>
      </Card>
      <AdBanner />
    </Screen>
  );
}
