import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, TextInput, FlatList, Alert, Linking } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { C, F, NUM, Screen, Card, Label, Row, Toggle, Sheet, Segmented } from '../ui';
import { METHODS, HIGH_LAT, SALAH, LABEL, methodForCountry, deviceTz, hijri } from '../prayer';
import * as Loc from '../loc';
import { CityPicker } from './Onboarding';
import { exactAlarmAllowed, askExactAlarms, notifPermission, batteryRestricted, openBatterySettings, testAlert } from '../notify';
import { AppState, Platform } from 'react-native';
import { privacyOptionsRequired, openPrivacyOptions } from '../ads';

function Stepper({ value, onChange, min = -30, max = 30, suffix = '' }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Pressable onPress={() => onChange(Math.max(min, value - 1))} hitSlop={6} style={st.step}>
        <Feather name="minus" size={15} color={C.text} />
      </Pressable>
      <Text style={{ width: 54, textAlign: 'center', fontFamily: F.s, fontSize: 14, color: value ? C.primary : C.sub, ...NUM }}>
        {value > 0 ? `+${value}` : value}
        {suffix}
      </Text>
      <Pressable onPress={() => onChange(Math.min(max, value + 1))} hitSlop={6} style={st.step}>
        <Feather name="plus" size={15} color={C.text} />
      </Pressable>
    </View>
  );
}
const st = { step: { width: 34, height: 32, borderRadius: 9, backgroundColor: C.card2, alignItems: 'center', justifyContent: 'center' } };

function Choice({ visible, onClose, title, options, value, onPick }) {
  return (
    <Sheet visible={visible} onClose={onClose} title={title}>
      <FlatList
        data={options}
        keyExtractor={(o) => String(o.key)}
        renderItem={({ item }) => {
          const on = item.key === value;
          return (
            <Pressable onPress={() => (onPick(item.key), onClose())} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.line, gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: on ? F.s : F.m, fontSize: 15, color: on ? C.primary : C.text }}>{item.label}</Text>
                {!!item.note && <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginTop: 2 }}>{item.note}</Text>}
              </View>
              {on && <Feather name="check" size={18} color={C.primary} />}
            </Pressable>
          );
        }}
      />
    </Sheet>
  );
}

function TimeZones({ visible, onClose, value, onPick }) {
  const [q, setQ] = useState('');
  const all = useMemo(() => {
    let z = [];
    try {
      z = Intl.supportedValuesOf ? Intl.supportedValuesOf('timeZone') : [];
    } catch (e) {}
    if (!z.length) z = [...new Set(Loc.CITIES.map((c) => c.tz))].sort();
    return z;
  }, []);
  const t = q.trim().toLowerCase().replace(/\s/g, '_');
  const list = [{ key: 'auto', label: `Automatic (phone: ${deviceTz().replace(/_/g, ' ')})` }, ...all.filter((z) => !t || z.toLowerCase().includes(t)).map((z) => ({ key: z, label: z.replace(/_/g, ' ') }))];
  return (
    <Sheet visible={visible} onClose={onClose} title="Time zone" full>
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 12, borderWidth: 1, borderColor: C.line, paddingHorizontal: 10, marginBottom: 8 }}>
        <Feather name="search" size={16} color={C.faint} />
        <TextInput value={q} onChangeText={setQ} placeholder="Search, e.g. London or Asia" placeholderTextColor={C.faint} style={{ flex: 1, fontFamily: F.m, fontSize: 14.5, color: C.text, paddingVertical: 10, paddingHorizontal: 8 }} />
      </View>
      <FlatList
        data={list}
        keyExtractor={(o) => o.key}
        initialNumToRender={20}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <Pressable onPress={() => (onPick(item.key), onClose())} style={{ flexDirection: 'row', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.line }}>
            <Text style={{ flex: 1, fontFamily: item.key === value ? F.s : F.m, fontSize: 14.5, color: item.key === value ? C.primary : C.text }}>{item.label}</Text>
            {item.key === value && <Feather name="check" size={17} color={C.primary} />}
          </Pressable>
        )}
      />
    </Sheet>
  );
}

export default function Settings({ s, update, cfg, onBack }) {
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState(false);
  const [adChoices, setAdChoices] = useState(false);
  useEffect(() => {
    privacyOptionsRequired().then(setAdChoices);
  }, []);
  const [exact, setExact] = useState(true);
  const [notifs, setNotifs] = useState(true);
  const [battery, setBattery] = useState(false);
  const [tested, setTested] = useState(false);
  // re-check whenever the person returns from the phone's settings
  useEffect(() => {
    const check = () => {
      exactAlarmAllowed().then(setExact);
      notifPermission(false).then(setNotifs);
      batteryRestricted().then(setBattery);
    };
    check();
    const sub = AppState.addEventListener('change', (st) => st === 'active' && check());
    return () => sub.remove();
  }, []);
  useEffect(() => {
    exactAlarmAllowed().then(setExact);
    notifPermission(false).then(setNotifs);
  }, [open]);

  const useLive = async () => {
    setBusy(true);
    try {
      let p = await Loc.permission();
      if (!p.granted) p = await Loc.ask();
      if (!p.granted) {
        setBusy(false);
        return Alert.alert('Location permission is off', 'Allow location for Huda in your phone settings.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Open settings', onPress: Loc.openAppSettings }]);
      }
      if (!(await Loc.servicesOn())) {
        setBusy(false);
        return Alert.alert('Location is off', 'Turn on location on your phone first.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Turn on', onPress: Loc.openLocationSettings }]);
      }
      const here = await Loc.locate();
      update({ place: here, tz: 'auto' });
    } catch (e) {
      Alert.alert('Location', e.message);
    }
    setBusy(false);
  };
  const fixPerms = async () => {
    if (!notifs) {
      const ok = await notifPermission(true);
      if (!ok) Linking.openSettings().catch(() => {});
    } else await askExactAlarms();
    setNotifs(await notifPermission(false));
    setExact(await exactAlarmAllowed());
  };
  const alerts = s.alerts;
  const setAlert = (k, key, v) => update({ alerts: { ...alerts, [k]: { ...alerts[k], [key]: v } } });
  const method = METHODS.find((m) => m.key === cfg.method);
  const auto = !s.method;
  const h = hijri(new Date(), s.hijriAdjust);

  return (
    <Screen title="Settings" onBack={onBack}>
      <Label>Location</Label>
      <Card style={{ paddingVertical: 2 }}>
        <Row
          icon={s.place.source === 'gps' ? 'navigation' : 'map-pin'}
          title={`${s.place.city || 'Unknown place'}${s.place.country ? `, ${s.place.country}` : ''}`}
          sub={s.place.source === 'gps' ? 'Live location · updates automatically when you travel' : 'Chosen city · times don’t follow you when you travel'}
          right={null}
        />
        <Row icon="crosshair" title={busy ? 'Finding you…' : s.place.source === 'gps' ? 'Refresh location now' : 'Use my live location'} onPress={useLive} />
        <Row icon="search" title="Choose a city instead" onPress={() => setOpen('city')} />
        <Row icon="globe" title="Time zone" sub={s.tz === 'auto' ? `Automatic · ${deviceTz().replace(/_/g, ' ')}` : s.tz.replace(/_/g, ' ')} onPress={() => setOpen('tz')} last />
      </Card>

      <Label>Prayer calculation</Label>
      <Card style={{ paddingVertical: 2 }}>
        <Row icon="sliders" title="Calculation method" sub={`${method?.label}${auto ? ' · automatic for your country' : ''}`} onPress={() => setOpen('method')} />
        <Row icon="moon" title="High-latitude rule" sub={HIGH_LAT.find((x) => x.key === (s.highLat || 'auto'))?.label} onPress={() => setOpen('highlat')} last />
      </Card>
      <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginHorizontal: 6, marginBottom: 4, lineHeight: 18 }}>
        Prayer times follow the method used in your region, including Asr. If your local mosque differs by a few minutes, use Fine-tune below.
      </Text>

      <Label>Fine-tune (minutes)</Label>
      <Card style={{ paddingVertical: 4 }}>
        {['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].map((k, i) => (
          <View key={k} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: i < 5 ? 1 : 0, borderBottomColor: C.line }}>
            <Text style={{ flex: 1, fontFamily: F.m, fontSize: 15, color: C.text }}>{LABEL[k]}</Text>
            <Stepper value={s.adjust?.[k] || 0} onChange={(v) => update({ adjust: { ...s.adjust, [k]: v } })} />
          </View>
        ))}
      </Card>
      <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginHorizontal: 6, lineHeight: 18 }}>Only adjust to match your local mosque's timetable.</Text>

      <Label>Prayer alerts</Label>
      <Card style={{ paddingVertical: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 }}>
          <Feather name={notifs && exact && !battery ? 'shield' : 'alert-triangle'} size={18} color={notifs && exact && !battery ? C.primary : C.amber} />
          <Text style={{ flex: 1, fontFamily: F.s, fontSize: 15, color: C.text }}>{notifs && exact && !battery ? 'Alerts will arrive on time' : 'Fix these so alerts arrive on time'}</Text>
        </View>
        {[
          ['bell', 'Notifications', notifs, 'Allowed', 'Off: tap to allow', async () => ((await notifPermission(true)) || Linking.openSettings().catch(() => {}), setNotifs(await notifPermission(false)))],
          ['clock', 'Exact alarms', exact, 'Allowed', 'Off: tap to allow', async () => (await askExactAlarms(), setExact(await exactAlarmAllowed()))],
          ...(Platform.OS === 'android' ? [['battery-charging', 'Battery saver', !battery, 'Not restricting Huda', 'Restricting Huda: tap to fix', () => openBatterySettings()]] : []),
        ].map(([icon, title, good, okText, badText, fix], i) => (
          <Pressable key={title} disabled={good} onPress={fix} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, borderTopWidth: 1, borderTopColor: C.line }}>
            <View style={{ width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: good ? C.primarySoft : C.amberSoft }}>
              <Feather name={icon} size={16} color={good ? C.primary : C.amber} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.m, fontSize: 14.5, color: C.text }}>{title}</Text>
              <Text style={{ fontFamily: F.r, fontSize: 12.5, color: good ? C.sub : C.amber, marginTop: 1 }}>{good ? okText : badText}</Text>
            </View>
            <Feather name={good ? 'check-circle' : 'chevron-right'} size={18} color={good ? C.primary : C.amber} />
          </Pressable>
        ))}
        {battery && (
          <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, lineHeight: 18, paddingBottom: 8 }}>
            In the list that opens, choose “All apps”, find Huda and pick “Don’t optimise” (or “Unrestricted”). On Xiaomi, Oppo, Vivo, Realme, Infinix and Tecno phones, also allow Huda to auto-start.
          </Text>
        )}
        <Pressable
          onPress={async () => setTested(await testAlert())}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, marginTop: 4, marginBottom: 8, borderRadius: 12, backgroundColor: pressed ? C.primary : C.primarySoft })}
        >
          <Feather name="send" size={15} color={C.primary} />
          <Text style={{ fontFamily: F.s, fontSize: 14, color: C.primary }}>{tested ? 'Test alert coming in 10 seconds…' : 'Send a test alert'}</Text>
        </Pressable>
      </Card>
      <Card style={{ paddingVertical: 6 }}>
        <View style={{ flexDirection: 'row', paddingVertical: 6 }}>
          <Text style={{ flex: 1 }} />
          {['Adhan', 'Before', 'Ending'].map((h) => (
            <Text key={h} style={{ width: 62, textAlign: 'center', fontFamily: F.s, fontSize: 11.5, color: C.sub }}>{h}</Text>
          ))}
        </View>
        {SALAH.map((k, i) => (
          <View key={k} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 6, borderTopWidth: 1, borderTopColor: C.line }}>
            <Text style={{ flex: 1, fontFamily: F.m, fontSize: 15, color: C.text }}>{LABEL[k]}</Text>
            {['adhan', 'before', 'ending'].map((key) => (
              <View key={key} style={{ width: 62, alignItems: 'center' }}>
                <Toggle value={alerts[k]?.[key]} onChange={(v) => setAlert(k, key, v)} />
              </View>
            ))}
          </View>
        ))}
      </Card>
      <Card style={{ paddingVertical: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.line }}>
          <Text style={{ flex: 1, fontFamily: F.m, fontSize: 15, color: C.text }}>“Before” reminder</Text>
          <Stepper value={alerts.beforeMin ?? 15} min={5} max={60} suffix="m" onChange={(v) => update({ alerts: { ...alerts, beforeMin: v } })} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
          <Text style={{ flex: 1, fontFamily: F.m, fontSize: 15, color: C.text }}>“Ending” warning</Text>
          <Stepper value={alerts.endingMin ?? 20} min={5} max={60} suffix="m" onChange={(v) => update({ alerts: { ...alerts, endingMin: v } })} />
        </View>
      </Card>

      <Label>Reminders</Label>
      <Card style={{ paddingVertical: 2 }}>
        {[
          ['morning', 'sunrise', 'Morning adhkar', '20 minutes after Fajr'],
          ['evening', 'sunset', 'Evening adhkar', '30 minutes after Asr'],
          ['quran', 'book-open', 'Daily Quran', '45 minutes after Isha'],
          ['kahf', 'sun', 'Surah Al-Kahf on Friday', 'Friday morning'],
          ['jumuah', 'users', 'Jumu‘ah reminders', '1 hour before Jumu‘ah, and the hour of dua before Maghrib'],
        ].map(([k, icon, title, sub], i) => (
          <Row key={k} icon={icon} title={title} sub={sub} last={i === 4} right={<Toggle value={k === 'jumuah' ? s.reminders?.[k] !== false : !!s.reminders?.[k]} onChange={(v) => update({ reminders: { ...s.reminders, [k]: v } })} />} />
        ))}
      </Card>

      <Label>Display</Label>
      <Card>
        <Text style={{ fontFamily: F.m, fontSize: 15, color: C.text }}>Text size</Text>
        <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginTop: 2, marginBottom: 10 }}>For duas, adhkar, guides and hadith. The Quran has its own size in the reader.</Text>
        <Segmented
          options={[
            { key: 0.9, label: 'Small' },
            { key: 1, label: 'Default' },
            { key: 1.15, label: 'Large' },
            { key: 1.3, label: 'Largest' },
          ]}
          value={s.textScale || 1}
          onChange={(v) => update({ textScale: v })}
        />
        <Text style={{ fontFamily: F.r, fontSize: 15 * (s.textScale || 1), color: C.text, marginTop: 12, lineHeight: 22 * (s.textScale || 1) }}>
          “Whoever believes in Allah and the Last Day, let him speak good or remain silent.”
        </Text>
      </Card>
      <Card style={{ paddingVertical: 2 }}>
        <Row icon="clock" title="24-hour clock" right={<Toggle value={s.h24} onChange={(v) => update({ h24: v })} />} />
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 12 }}>
          <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
            <Feather name="calendar" size={17} color={C.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.m, fontSize: 15, color: C.text }}>Hijri date</Text>
            <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginTop: 2 }}>
              Today: {h.d} {h.monthName} {h.y} · adjust if your country's moon sighting differs
            </Text>
          </View>
          <Stepper value={s.hijriAdjust || 0} min={-2} max={2} onChange={(v) => update({ hijriAdjust: v })} />
        </View>
      </Card>

      <Label>About</Label>
      <Card style={{ paddingVertical: 2 }}>
        <Row icon="info" title="Sources and credits" onPress={() => setOpen('about')} />
        {adChoices && <Row icon="shield" title="Ad privacy choices" sub="Change how ads use your data" onPress={() => openPrivacyOptions()} />}
        <Row icon="tag" title="Version" right={<Text style={{ fontFamily: F.m, color: C.sub }}>{Constants.expoConfig?.version || '1.0.0'}</Text>} last />
      </Card>

      <Choice
        visible={open === 'method'}
        onClose={() => setOpen(null)}
        title="Calculation method"
        options={[{ key: 'auto', label: 'Automatic', note: `Uses ${METHODS.find((m) => m.key === methodForCountry(s.place.cc))?.label} for ${s.place.country || 'your country'}` }, ...METHODS.map((m) => ({ key: m.key, label: m.label, note: m.note }))]}
        value={s.method || 'auto'}
        onPick={(v) => update({ method: v === 'auto' ? null : v })}
      />
      <Choice visible={open === 'highlat'} onClose={() => setOpen(null)} title="High-latitude rule" options={HIGH_LAT.map((x) => ({ ...x, note: x.key === 'auto' ? 'Recommended. Only matters far north or south, e.g. UK or Scandinavia in summer.' : '' }))} value={s.highLat || 'auto'} onPick={(v) => update({ highLat: v })} />
      <TimeZones visible={open === 'tz'} onClose={() => setOpen(null)} value={s.tz} onPick={(v) => update({ tz: v })} />
      <Sheet visible={open === 'city'} onClose={() => setOpen(null)} title="Choose a city" full>
        <View style={{ height: 540 }}>
          <CityPicker onPick={(p) => (update({ place: p, tz: p.tz || 'auto' }), setOpen(null))} />
        </View>
      </Sheet>
      <Sheet visible={open === 'about'} onClose={() => setOpen(null)} title="Sources and credits" full>
        <FlatList
          data={[
            ['Quran text', 'Hafs ‘an ‘Asim, King Fahd Glorious Quran Printing Complex, Madinah (Uthmani script).'],
            ['Translations', 'Marmaduke Pickthall, “The Meaning of the Glorious Koran” (1930). Abdullah Yusuf Ali, original 1934 edition. Both public domain.'],
            ['Tafsir', 'Tafsir al-Qur’an al-‘Azim by Imam Isma‘il ibn Kathir (d. 774 AH), original Arabic, from the Quran.com digital edition.'],
            ['Prayer times', 'Calculated on your phone with the Adhan library (MIT licence), using the standard astronomical methods of each authority.'],
            ['Hijri calendar', 'Umm al-Qura calendar (MIT licensed library). Local moon sighting may differ by a day; adjust it in Settings.'],
            ['Fonts', 'Amiri Quran and Amiri by Khaled Hosny (SIL Open Font Licence). Inter (SIL Open Font Licence).'],
            ['Adhkar and duas', 'Morning and evening adhkar from the Morning and Evening Adhkar database by Seen Arabic (MIT licence). Duas from the Sunnah as gathered in Hisn al-Muslim; meanings are our own translations.'],
            ['Hadith', 'Arabic text of the Forty Hadith of an-Nawawi and Forty Hadith Qudsi from the Hadith API by Fawaz Ahmed. Hadith of the Day translations are our own.'],
            ['Guides', 'Wudu, prayer, Eid, Umrah and Hajj guides follow narrations in the Sahih collections and the Sunan, keeping to what Muslims agree on. Please learn the details from a trusted scholar.'],
            ['Privacy', 'Your location, prayer log, reading and sadaqah history stay on your phone. Huda has no account. Huda shows ads from Google AdMob, which uses your device’s advertising ID; you can reset or delete it in your phone’s Google settings.'],
          ]}
          keyExtractor={(x) => x[0]}
          renderItem={({ item }) => (
            <View style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.line }}>
              <Text style={{ fontFamily: F.s, fontSize: 14.5, color: C.text }}>{item[0]}</Text>
              <Text style={{ fontFamily: F.r, fontSize: 13.5, color: C.sub, marginTop: 4, lineHeight: 19 }}>{item[1]}</Text>
            </View>
          )}
        />
      </Sheet>
    </Screen>
  );
}
