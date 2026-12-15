import React from 'react';
import { View, Text } from 'react-native';
import { C, F, Screen, Card, Label, Row } from '../ui';

export default function More({ push, setTab }) {
  return (
    <Screen title="More">
      <Label>Worship</Label>
      <Card style={{ paddingVertical: 2 }}>
        <Row icon="circle" title="Tasbih" sub="Dhikr counter with targets" onPress={() => push('tasbih')} />
        <Row icon="compass" title="Qibla" sub="Compass to the Kaaba" onPress={() => setTab('qibla')} />
        <Row icon="book-open" title="Quran" sub="Arabic, translations and Tafsir Ibn Kathir" onPress={() => setTab('quran')} last />
      </Card>
      <Label>App</Label>
      <Card style={{ paddingVertical: 2 }}>
        <Row icon="settings" title="Settings" sub="Location, madhab, method, alerts, time zone" onPress={() => push('settings')} last />
      </Card>
      <Label>Coming in the next updates</Label>
      <Card>
        <Text style={{ fontFamily: F.r, fontSize: 13.5, color: C.sub, lineHeight: 21 }}>
          Morning and evening adhkar with reminders · Duas for every occasion · Prayer and qada tracker · Quran habit tracker and khatm planner · Daily goals · 99 Names of Allah · Hadith · Hijri calendar with authentic events · Zakat and sadaqah · Step-by-step salah for all four madhabs · Eid prayer · Hajj and Umrah guide
        </Text>
      </Card>
    </Screen>
  );
}
