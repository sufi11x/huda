import React from 'react';
import { View, Text } from 'react-native';
import { C, F, Screen, Card, Label, Row } from '../ui';

export default function More({ push, setTab }) {
  return (
    <Screen title="More">
      <Label>Learn</Label>
      <Card style={{ paddingVertical: 2 }}>
        <Row icon="droplet" title="Learn Wudu" sub="Step by step, with the duas" onPress={() => push('learn', { guide: 'wudu' })} />
        <Row icon="user" title="Learn Prayer" sub="Every position and recitation, step by step" onPress={() => push('learn', { guide: 'prayer' })} last />
      </Card>
      <Label>Worship</Label>
      <Card style={{ paddingVertical: 2 }}>
        <Row icon="circle" title="Tasbih" sub="Dhikr counter with targets" onPress={() => push('tasbih')} />
        <Row icon="compass" title="Qibla" sub="Compass to the Kaaba" onPress={() => setTab('qibla')} />
        <Row icon="book-open" title="Quran" sub="Arabic, translations and Tafsir Ibn Kathir" onPress={() => setTab('quran')} last />
      </Card>
      <Label>App</Label>
      <Card style={{ paddingVertical: 2 }}>
        <Row icon="settings" title="Settings" sub="Location, time zone, alerts, prayer times" onPress={() => push('settings')} last />
      </Card>
      <Label>Coming in the next updates</Label>
      <Card>
        <Text style={{ fontFamily: F.r, fontSize: 13.5, color: C.sub, lineHeight: 21 }}>
          Morning and evening adhkar with reminders · Duas for every occasion · Prayer and qada tracker · Quran habit tracker and khatm planner · Daily goals · 99 Names of Allah · Hadith · Hijri calendar with authentic events · Zakat and sadaqah · Eid prayer · Hajj and Umrah guide
        </Text>
      </Card>
    </Screen>
  );
}
