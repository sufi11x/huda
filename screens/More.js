import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { C, F, Screen, Card, Label, Row } from '../ui';
import { AdBanner } from '../ads';

const Tile = ({ icon, title, onPress }) => (
  <Pressable onPress={onPress} style={({ pressed }) => ({ width: '31%', flexGrow: 1, backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.line, paddingVertical: 16, alignItems: 'center', gap: 8, opacity: pressed ? 0.8 : 1 })}>
    <View style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
      <Feather name={icon} size={20} color={C.primary} />
    </View>
    <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text, textAlign: 'center' }}>{title}</Text>
  </Pressable>
);

export default function More({ push, setTab }) {
  return (
    <Screen title="More">
      <Label>Daily worship</Label>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <Tile icon="sunrise" title="Adhkar" onPress={() => push('adhkar')} />
        <Tile icon="heart" title="Duas" onPress={() => push('duas')} />
        <Tile icon="circle" title="Tasbih" onPress={() => push('tasbih')} />
        <Tile icon="check-square" title="Trackers" onPress={() => push('tracker')} />
        <Tile icon="star" title="99 Names" onPress={() => push('names')} />
        <Tile icon="message-square" title="Hadith" onPress={() => push('hadith')} />
      </View>

      <Label>Learn</Label>
      <Card style={{ paddingVertical: 2 }}>
        <Row icon="droplet" title="Learn Wudu" sub="Step by step, with the duas" onPress={() => push('learn', { guide: 'wudu' })} />
        <Row icon="user" title="Learn Prayer" sub="Every position and recitation" onPress={() => push('learn', { guide: 'prayer' })} />
        <Row icon="gift" title="Eid prayer" sub="Eid al-Fitr and Eid al-Adha" onPress={() => push('learn', { guide: 'eid' })} />
        <Row icon="rotate-ccw" title="Umrah guide" sub="Ihram, tawaf, sa‘i, step by step" onPress={() => push('learn', { guide: 'umrah' })} />
        <Row icon="map" title="Hajj guide" sub="Day by day, 8th to 13th Dhul Hijjah" onPress={() => push('learn', { guide: 'hajj' })} last />
      </Card>

      <Label>Tools</Label>
      <Card style={{ paddingVertical: 2 }}>
        <Row icon="calendar" title="Hijri calendar" sub="Ramadan, Eid, Arafah, White Days and more" onPress={() => push('calendar')} />
        <Row icon="percent" title="Zakat and sadaqah" sub="Calculator and charity log" onPress={() => push('zakat')} />
        <Row icon="compass" title="Qibla" sub="Compass to the Kaaba" onPress={() => setTab('qibla')} last />
      </Card>

      <Label>App</Label>
      <Card style={{ paddingVertical: 2 }}>
        <Row icon="settings" title="Settings" sub="Location, time zone, alerts, reminders" onPress={() => push('settings')} last />
      </Card>
      <AdBanner />
    </Screen>
  );
}
