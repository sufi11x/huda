import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Platform } from 'react-native';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';
import { C, F, NUM, Screen, Card } from '../ui';
import { qibla, kaabaDistance } from '../prayer';
import { AdBanner } from '../ads';

const SIZE = 290;
const norm = (d) => ((d % 360) + 360) % 360;

export default function Qibla({ s }) {
  const bearing = qibla(s.place.lat, s.place.lng);
  const km = kaabaDistance(s.place.lat, s.place.lng);
  const [heading, setHeading] = useState(null);
  const [accuracy, setAccuracy] = useState(3);
  const [err, setErr] = useState('');
  const smooth = useRef(null);
  const wasAligned = useRef(false);

  useEffect(() => {
    let sub;
    (async () => {
      try {
        const p = await Location.getForegroundPermissionsAsync();
        if (!p.granted) {
          const r = await Location.requestForegroundPermissionsAsync();
          if (!r.granted) return setErr('The compass needs location permission to find true north.');
        }
        sub = await Location.watchHeadingAsync((h) => {
          const raw = h.trueHeading >= 0 ? h.trueHeading : h.magHeading;
          // smooth the needle (shortest path around 360°)
          const prev = smooth.current;
          let next = raw;
          if (prev != null) {
            let d = norm(raw - prev);
            if (d > 180) d -= 360;
            next = norm(prev + d * 0.25);
          }
          smooth.current = next;
          setHeading(next);
          setAccuracy(h.accuracy ?? 3);
        });
      } catch (e) {
        setErr("This phone doesn't have a compass sensor, or it isn't available.");
      }
    })();
    return () => sub?.remove();
  }, []);

  let diff = heading == null ? null : norm(bearing - heading);
  if (diff != null && diff > 180) diff -= 360;
  const aligned = diff != null && Math.abs(diff) <= 4;
  useEffect(() => {
    if (aligned && !wasAligned.current) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    wasAligned.current = aligned;
  }, [aligned]);

  const turn = diff == null ? '' : aligned ? 'You are facing the Qibla' : diff > 0 ? `Turn right ${Math.round(Math.abs(diff))}°` : `Turn left ${Math.round(Math.abs(diff))}°`;
  const ring = aligned ? C.primary : C.line;

  return (
    <Screen title="Qibla" sub={`${s.place.city || 'Your location'} → Makkah · ${Math.round(km).toLocaleString()} km`}>
      <View style={{ alignItems: 'center', marginTop: 10 }}>
        <Text style={{ fontFamily: F.b, fontSize: 20, color: aligned ? C.primary : C.text, marginBottom: 4 }}>{err ? 'Compass unavailable' : heading == null ? 'Finding direction…' : turn}</Text>
        <Text style={{ fontFamily: F.r, fontSize: 13, color: C.sub, marginBottom: 22, ...NUM }}>Qibla is {Math.round(bearing)}° from true north</Text>

        <View style={{ width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' }}>
          {/* fixed pointer at the top = where the phone points */}
          <View style={{ position: 'absolute', top: -14, zIndex: 3, alignItems: 'center' }}>
            <Feather name="triangle" size={22} color={aligned ? C.primary : C.text} style={{ transform: [{ rotate: '180deg' }] }} />
          </View>
          {/* rotating dial */}
          <View style={{ width: SIZE, height: SIZE, borderRadius: SIZE / 2, backgroundColor: C.card, borderWidth: 6, borderColor: ring, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: `${-(heading || 0)}deg` }] }}>
            {Array.from({ length: 72 }).map((_, i) => (
              <View key={i} style={{ position: 'absolute', width: SIZE - 12, height: SIZE - 12, alignItems: 'center', transform: [{ rotate: `${i * 5}deg` }] }}>
                <View style={{ marginTop: 4, width: 2, height: i % 18 === 0 ? 16 : i % 2 === 0 ? 9 : 5, backgroundColor: i % 18 === 0 ? C.text : C.faint, borderRadius: 1 }} />
              </View>
            ))}
            {['N', 'E', 'S', 'W'].map((d, i) => (
              <View key={d} style={{ position: 'absolute', width: SIZE - 12, height: SIZE - 12, alignItems: 'center', transform: [{ rotate: `${i * 90}deg` }] }}>
                <Text style={{ marginTop: 30, fontFamily: F.b, fontSize: 15, color: d === 'N' ? C.danger : C.sub }}>{d}</Text>
              </View>
            ))}
            {/* Kaaba marker at the Qibla bearing */}
            <View style={{ position: 'absolute', width: SIZE - 12, height: SIZE - 12, alignItems: 'center', transform: [{ rotate: `${bearing}deg` }] }}>
              <View style={{ marginTop: 52, alignItems: 'center' }}>
                <View style={{ width: 34, height: 34, borderRadius: 8, backgroundColor: '#1F2421', borderTopWidth: 6, borderTopColor: C.gold, alignItems: 'center', justifyContent: 'center' }} />
                <View style={{ width: 3, height: SIZE / 2 - 104, backgroundColor: aligned ? C.primary : C.gold, marginTop: 4, borderRadius: 2 }} />
              </View>
            </View>
            <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: C.text }} />
          </View>
        </View>

        {heading != null && (
          <Text style={{ fontFamily: F.m, fontSize: 13, color: C.sub, marginTop: 22, ...NUM }}>Your phone points {Math.round(heading)}°</Text>
        )}
      </View>

      {(accuracy < 2 || !!err) && (
        <Card style={{ marginTop: 18, flexDirection: 'row', gap: 12, backgroundColor: C.goldSoft, borderColor: '#EADFC6' }}>
          <Feather name="info" size={18} color={C.gold} />
          <Text style={{ flex: 1, fontFamily: F.r, fontSize: 13.5, color: C.text, lineHeight: 20 }}>
            {err || 'The compass needs calibrating: move your phone in a figure-8 a few times, away from metal and magnets.'}
          </Text>
        </Card>
      )}
      <Card style={{ marginTop: 14 }}>
        <Text style={{ fontFamily: F.s, fontSize: 14, color: C.text }}>For the best result</Text>
        <Text style={{ fontFamily: F.r, fontSize: 13, color: C.sub, lineHeight: 19, marginTop: 6 }}>
          Hold your phone flat, away from metal, magnets and electronics. Turn until the Kaaba lines up with the pointer at the top and the ring turns green.
        </Text>
      </Card>
      <AdBanner />
    </Screen>
  );
}
