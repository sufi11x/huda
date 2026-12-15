import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, FlatList, ActivityIndicator, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { C, F, Button, Card } from '../ui';
import * as Loc from '../loc';
import { MADHABS, methodForCountry, madhabForCountry, METHODS } from '../prayer';
import { notifPermission, askExactAlarms, setupChannels } from '../notify';

const Wrap = ({ children, footer }) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 16, paddingHorizontal: 22 }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      <View style={{ gap: 10, paddingTop: 12 }}>{footer}</View>
    </View>
  );
};
const Dots = ({ i, n = 3 }) => (
  <View style={{ flexDirection: 'row', gap: 6, marginBottom: 26 }}>
    {Array.from({ length: n }).map((_, k) => (
      <View key={k} style={{ height: 6, width: k === i ? 22 : 6, borderRadius: 3, backgroundColor: k <= i ? C.primary : C.line }} />
    ))}
  </View>
);
const H = ({ children }) => <Text style={{ fontFamily: F.x, fontSize: 28, color: C.text, letterSpacing: -0.5, lineHeight: 34 }}>{children}</Text>;
const P = ({ children, style }) => <Text style={[{ fontFamily: F.r, fontSize: 15.5, color: C.sub, lineHeight: 23, marginTop: 10 }, style]}>{children}</Text>;

export function CityPicker({ onPick, onCancel }) {
  const [q, setQ] = useState('');
  const [found, setFound] = useState(null);
  const [busy, setBusy] = useState(false);
  const t = q.trim().toLowerCase();
  const list = t ? Loc.CITIES.filter((c) => c.city.toLowerCase().includes(t) || c.country.toLowerCase().includes(t)) : Loc.CITIES;
  const search = async () => {
    if (!q.trim()) return;
    setBusy(true);
    try {
      setFound(await Loc.searchPlace(q.trim()));
    } catch (e) {
      setFound([]);
    }
    setBusy(false);
  };
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.line, paddingHorizontal: 12 }}>
        <Feather name="search" size={18} color={C.faint} />
        <TextInput value={q} onChangeText={(v) => (setQ(v), setFound(null))} onSubmitEditing={search} placeholder="Search city or country" placeholderTextColor={C.faint} style={{ flex: 1, fontFamily: F.m, fontSize: 15, color: C.text, paddingVertical: 12, paddingHorizontal: 8 }} returnKeyType="search" />
        {busy && <ActivityIndicator color={C.primary} />}
      </View>
      <FlatList
        style={{ marginTop: 10 }}
        data={[...(found || []), ...list]}
        keyExtractor={(c, i) => `${c.city}-${c.lat}-${i}`}
        keyboardShouldPersistTaps="handled"
        ListFooterComponent={
          t && !found ? (
            <Pressable onPress={search} style={{ padding: 14, alignItems: 'center' }}>
              <Text style={{ fontFamily: F.s, color: C.primary }}>Search “{q.trim()}” everywhere</Text>
            </Pressable>
          ) : null
        }
        renderItem={({ item }) => (
          <Pressable onPress={() => onPick({ city: item.city, country: item.country, cc: item.cc, lat: item.lat, lng: item.lng, tz: item.tz, source: 'city', at: Date.now() })} style={{ paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.line, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Feather name="map-pin" size={16} color={C.faint} />
            <Text style={{ fontFamily: F.m, fontSize: 15, color: C.text, flex: 1 }}>
              {item.city}
              <Text style={{ color: C.sub, fontFamily: F.r }}>{item.country ? `, ${item.country}` : ''}</Text>
            </Text>
          </Pressable>
        )}
      />
      {!!onCancel && <Button title="Back" kind="ghost" onPress={onCancel} />}
    </View>
  );
}

function useLocationStep({ onDone, onCity }) {
  const [state, setState] = useState('idle'); // idle | busy | off | denied | error
  const [err, setErr] = useState('');
  const go = async () => {
    setState('busy');
    let p = await Loc.permission();
    if (!p.granted) p = await Loc.ask();
    if (!p.granted) return setState('denied');
    if (!(await Loc.servicesOn())) return setState('off');
    try {
      onDone(await Loc.locate());
    } catch (e) {
      setErr(e.message);
      setState('error');
    }
  };
  return { state, err, go };
}

export default function Onboarding({ s, update }) {
  const [step, setStep] = useState(0);
  const [place, setPlace] = useState(null);
  const [madhab, setMadhab] = useState(null);
  const [picking, setPicking] = useState(false);
  const [alertsBusy, setAlertsBusy] = useState(false);
  const loc = useLocationStep({
    onDone: (p) => (setPlace(p), setMadhab(madhabForCountry(p.cc)), setStep(2)),
  });

  if (picking)
    return (
      <Wrap>
        <H>Choose your city</H>
        <P style={{ marginBottom: 14 }}>Prayer times will be calculated for this place. You can switch to live location later in Settings.</P>
        <View style={{ height: 520 }}>
          <CityPicker onPick={(p) => (setPlace(p), setMadhab(madhabForCountry(p.cc)), setPicking(false), setStep(2))} onCancel={() => setPicking(false)} />
        </View>
      </Wrap>
    );

  if (step === 0)
    return (
      <Wrap footer={<Button title="Begin" onPress={() => setStep(1)} />}>
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <View style={{ width: 84, height: 84, borderRadius: 26, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 26 }}>
            <Text style={{ fontFamily: F.ab, fontSize: 40, color: '#fff', marginTop: -6 }}>هُدى</Text>
          </View>
          <Text style={{ fontFamily: F.q, fontSize: 30, color: C.primary, textAlign: 'left', marginBottom: 14 }}>بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</Text>
          <H>Welcome to Huda</H>
          <P>Accurate prayer times, the Qibla, the Quran with Tafsir Ibn Kathir, and daily worship. All in one calm place.</P>
        </View>
      </Wrap>
    );

  if (step === 1) {
    const st = loc.state;
    return (
      <Wrap
        footer={
          <>
            {st === 'off' ? (
              <Button title="Turn on location" icon="settings" onPress={Loc.openLocationSettings} />
            ) : st === 'denied' ? (
              <Button title="Open settings to allow" icon="settings" onPress={Loc.openAppSettings} />
            ) : (
              <Button title={st === 'busy' ? 'Finding you…' : 'Allow location'} icon="map-pin" onPress={loc.go} disabled={st === 'busy'} />
            )}
            {(st === 'off' || st === 'denied' || st === 'error') && <Button title="I've turned it on, try again" kind="secondary" onPress={loc.go} />}
            <Button title="Choose a city instead" kind="ghost" onPress={() => setPicking(true)} />
          </>
        }
      >
        <Dots i={0} />
        <H>Your location</H>
        <P>Prayer times and the Qibla depend on exactly where you are. Huda uses your location to calculate them, and updates them automatically when you travel.</P>
        <Card style={{ marginTop: 22, flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
          <Feather name="shield" size={20} color={C.primary} />
          <Text style={{ flex: 1, fontFamily: F.r, fontSize: 14, color: C.sub, lineHeight: 20 }}>Your location never leaves your phone. It isn't sent to any server and isn't shared with anyone.</Text>
        </Card>
        {st === 'off' && <P style={{ color: C.danger }}>Location is switched off on your phone. Turn it on, then come back.</P>}
        {st === 'denied' && <P style={{ color: C.danger }}>Location permission is off for Huda. Allow it in Settings → Permissions → Location, or choose a city instead.</P>}
        {st === 'error' && <P style={{ color: C.danger }}>{loc.err}</P>}
      </Wrap>
    );
  }

  if (step === 2)
    return (
      <Wrap footer={<Button title="Continue" onPress={() => setStep(3)} disabled={!madhab} />}>
        <Dots i={1} />
        <H>Your madhab</H>
        <P>The four schools differ on when Asr begins. Choose the one you follow.</P>
        <View style={{ marginTop: 18 }}>
          {MADHABS.map((m) => {
            const on = madhab === m.key;
            return (
              <Pressable key={m.key} onPress={() => setMadhab(m.key)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 16, borderWidth: 1.5, borderColor: on ? C.primary : C.line, backgroundColor: on ? C.primarySoft : C.card, marginBottom: 10 }}>
                <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: on ? C.primary : C.faint, alignItems: 'center', justifyContent: 'center' }}>{on && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: C.primary }} />}</View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: F.s, fontSize: 16, color: C.text }}>{m.label}</Text>
                  <Text style={{ fontFamily: F.r, fontSize: 13, color: C.sub, marginTop: 2 }}>{m.asr}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
        {!!place && (
          <Text style={{ fontFamily: F.r, fontSize: 13, color: C.sub, marginTop: 6, lineHeight: 19 }}>
            Calculation method for {place.city || 'your area'}: <Text style={{ fontFamily: F.s, color: C.text }}>{METHODS.find((x) => x.key === methodForCountry(place.cc))?.label}</Text>. You can change it in Settings.
          </Text>
        )}
      </Wrap>
    );

  // step 3: alerts
  const finish = async (withAlerts) => {
    setAlertsBusy(true);
    if (withAlerts) {
      await setupChannels().catch(() => {});
      const ok = await notifPermission(true);
      if (ok) await askExactAlarms();
    }
    update({ onboarded: true, place, madhab, tz: place?.tz && place.source === 'city' ? place.tz : 'auto' });
  };
  return (
    <Wrap
      footer={
        <>
          <Button title={alertsBusy ? 'Setting up…' : 'Turn on prayer alerts'} icon="bell" onPress={() => finish(true)} disabled={alertsBusy} />
          <Button title="Not now" kind="ghost" onPress={() => finish(false)} disabled={alertsBusy} />
        </>
      }
    >
      <Dots i={2} />
      <H>Never miss a prayer</H>
      <P>Huda alerts you when each prayer begins, and warns you before Fajr and Asr time runs out. You can change every alert later.</P>
      <Card style={{ marginTop: 22, gap: 12 }}>
        {[
          ['bell', 'Adhan alert at every prayer time'],
          ['alert-circle', '“Time ending” warning for Fajr and Asr'],
          ['refresh-cw', 'Updates itself every day and when you travel'],
        ].map(([i, t]) => (
          <View key={t} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <Feather name={i} size={18} color={C.primary} />
            <Text style={{ fontFamily: F.m, fontSize: 14.5, color: C.text, flex: 1 }}>{t}</Text>
          </View>
        ))}
      </Card>
      <P style={{ fontSize: 13.5 }}>Your phone will ask two things: to allow notifications, and to allow “Alarms & reminders”, which keeps the alerts exactly on time.</P>
    </Wrap>
  );
}

// Shown on launch when live location is required but switched off.
export function LocationGate({ kind, onRetry, onCity }) {
  const [picking, setPicking] = useState(false);
  if (picking)
    return (
      <Wrap>
        <H>Choose your city</H>
        <P style={{ marginBottom: 14 }}>Huda will use this city until you turn location back on.</P>
        <View style={{ height: 540 }}>
          <CityPicker onPick={onCity} onCancel={() => setPicking(false)} />
        </View>
      </Wrap>
    );
  return (
    <Wrap
      footer={
        <>
          <Button title={kind === 'off' ? 'Turn on location' : 'Allow location in Settings'} icon="settings" onPress={kind === 'off' ? Loc.openLocationSettings : Loc.openAppSettings} />
          <Button title="I've turned it on" kind="secondary" onPress={onRetry} />
          <Button title="Use a city instead" kind="ghost" onPress={() => setPicking(true)} />
        </>
      }
    >
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <View style={{ width: 72, height: 72, borderRadius: 22, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 22 }}>
          <Feather name="map-pin" size={32} color={C.primary} />
        </View>
        <H>{kind === 'off' ? 'Location is off' : 'Location permission needed'}</H>
        <P>{kind === 'off' ? 'Huda needs your location to calculate accurate prayer times and the Qibla for where you are now. Please turn location on.' : 'Huda needs permission to use your location for accurate prayer times and the Qibla. It never leaves your phone.'}</P>
      </View>
    </Wrap>
  );
}
