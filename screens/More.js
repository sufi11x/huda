import React from 'react';
import { Share, Linking } from 'react-native';
import { C, Screen, Card, Label, Row } from '../ui';
import { AdNative } from '../ads';

const PLAY = 'https://play.google.com/store/apps/details?id=com.bluecrestlabs.huda';

export default function More({ push, setTab }) {
  return (
    <Screen title="More">
      <Label>Prayer</Label>
      <Card style={{ paddingVertical: 2 }}>
        <Row icon="clock" title="Prayer times" sub="Any day, Islamic midnight, last third" onPress={() => push('prayer')} />
        <Row icon="compass" iconColor={C.teal} iconBg={C.tealSoft} title="Qibla" sub="Compass to the Kaaba" onPress={() => setTab('qibla')} last />
      </Card>

      <Label>Tools</Label>
      <Card style={{ paddingVertical: 2 }}>
        <Row icon="calendar" iconColor={C.indigo} iconBg={C.indigoSoft} title="Hijri calendar" sub="Ramadan, Eid, Arafah, White Days and more" onPress={() => push('calendar')} />
        <Row icon="percent" iconColor={C.gold} iconBg={C.goldSoft} title="Zakat and sadaqah" sub="Calculator and charity log" onPress={() => push('zakat')} last />
      </Card>

      <Label>App</Label>
      <Card style={{ paddingVertical: 2 }}>
        <Row icon="settings" title="Settings" sub="Location, alerts, reminders, text size" onPress={() => push('settings')} />
        <Row icon="share-2" iconColor={C.rose} iconBg={C.roseSoft} title="Share Huda" sub="Every person you guide is reward for you" onPress={() => Share.share({ message: `Huda: prayer times, Qibla, Quran with Tafsir, adhkar and duas.\n${PLAY}` }).catch(() => {})} />
        <Row icon="star" iconColor={C.amber} iconBg={C.amberSoft} title="Rate Huda" sub="It helps others find the app" onPress={() => Linking.openURL(PLAY).catch(() => {})} />
        <Row icon="mail" title="Contact and feedback" sub="sufyansadiq2008@gmail.com" onPress={() => Linking.openURL('mailto:sufyansadiq2008@gmail.com?subject=Huda%20feedback').catch(() => {})} last />
      </Card>
      <AdNative />
    </Screen>
  );
}
