import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { C, F, NUM, Screen, Card, Label, Row, Hero, Tap, shadow, GOLD_GRAD } from '../ui';
import { todayKey, prayedCount, readStreak } from '../habits';
import { nowWhich, listFor } from './Adhkar';

function Tile({ icon, title, sub, onPress, tint = C.primary, soft = C.primarySoft }) {
  return (
    <View style={{ width: '48%', flexGrow: 1 }}>
    <Tap onPress={onPress} style={{ backgroundColor: C.card, borderRadius: 20, borderWidth: 1, borderColor: '#EEEAE1', padding: 16, ...shadow }}>
      <View style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: soft, alignItems: 'center', justifyContent: 'center' }}>
        <Feather name={icon} size={20} color={tint} />
      </View>
      <Text style={{ fontFamily: F.s, fontSize: 15.5, color: C.text, marginTop: 12 }}>{title}</Text>
      {!!sub && <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginTop: 2 }} numberOfLines={1}>{sub}</Text>}
    </Tap>
    </View>
  );
}

export default function Worship({ s, cfg, push }) {
  const dk = todayKey(cfg);
  const which = nowWhich(cfg);
  const log = s.adhkarLog?.[dk] || {};
  const counts = log[which === 'morning' ? 'm' : 'e'] || {};
  const list = listFor(which);
  const done = list.filter((d) => (counts[d.id] || 0) >= d.n).length;
  const finished = !!log[which];
  const pc = prayedCount(s.prayed?.[dk]);

  return (
    <Screen title="Worship" sub="Remember Allah, and He will remember you">
      {/* what to do right now */}
      <Hero onPress={() => push('adhkar', { initial: which })} colors={finished ? GOLD_GRAD : undefined}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Feather name={which === 'morning' ? 'sunrise' : 'sunset'} size={16} color={finished ? C.primary : '#E3C27A'} />
          <Text style={{ fontFamily: F.s, fontSize: 13, color: finished ? C.primary : '#E3C27A' }}>{finished ? 'Completed today' : 'Now is the time for'}</Text>
        </View>
        <Text style={{ fontFamily: F.x, fontSize: 26, color: finished ? C.text : '#fff', marginTop: 6 }}>{which === 'morning' ? 'Morning adhkar' : 'Evening adhkar'}</Text>
        <Text style={{ fontFamily: F.r, fontSize: 13.5, color: finished ? C.sub : 'rgba(255,255,255,0.8)', marginTop: 4 }}>
          {finished ? 'May Allah accept it. Read again any time.' : done ? `${done} of ${list.length} done. Tap to continue.` : `${list.length} adhkar · about 10 minutes`}
        </Text>
        {!finished && (
          <View style={{ height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.18)', marginTop: 14, overflow: 'hidden' }}>
            <View style={{ width: `${(done / list.length) * 100}%`, height: 6, backgroundColor: '#E3C27A' }} />
          </View>
        )}
      </Hero>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <Tile tint={C.amber} soft={C.amberSoft} icon={which === 'morning' ? 'sunset' : 'sunrise'} title={which === 'morning' ? 'Evening adhkar' : 'Morning adhkar'} sub={log[which === 'morning' ? 'evening' : 'morning'] ? 'Done today' : 'Tap to open'} onPress={() => push('adhkar', { initial: which === 'morning' ? 'evening' : 'morning' })} />
        <Tile icon="heart" title="Duas" sub="For every moment" onPress={() => push('duas')} tint={C.rose} soft={C.roseSoft} />
        <Tile icon="circle" title="Tasbih" sub={`${(s.tasbih?.total || 0).toLocaleString('en-US')} in total`} onPress={() => push('tasbih')} tint={C.indigo} soft={C.indigoSoft} />
        <Tile icon="check-square" title="Trackers" sub={`${pc}/5 prayers today`} onPress={() => push('tracker')} tint={C.teal} soft={C.tealSoft} />
        <Tile icon="star" title="99 Names" sub="Al-Asma’ al-Husna" onPress={() => push('names')} tint={C.gold} soft={C.goldSoft} />
        <Tile icon="message-square" title="Hadith" sub="Daily, Nawawi, Qudsi" onPress={() => push('hadith')} tint={C.gold} soft={C.goldSoft} />
      </View>

      <Label>Learn step by step</Label>
      <Card style={{ paddingVertical: 2 }}>
        <Row icon="droplet" iconColor={C.teal} iconBg={C.tealSoft} title="Learn Wudu" sub="With the duas" onPress={() => push('learn', { guide: 'wudu' })} />
        <Row icon="user" title="Learn Prayer" sub="Every position and recitation" onPress={() => push('learn', { guide: 'prayer' })} />
        <Row icon="moon" iconColor={C.indigo} iconBg={C.indigoSoft} title="Witr prayer" sub="The night prayer, with the qunut dua" onPress={() => push('learn', { guide: 'witr' })} />
        <Row icon="users" iconColor={C.teal} iconBg={C.tealSoft} title="Jumu‘ah prayer" sub="Friday: the khutbah, two rakahs and its Sunnahs" onPress={() => push('learn', { guide: 'jumuah' })} />
        <Row icon="gift" iconColor={C.gold} iconBg={C.goldSoft} title="Eid prayer" sub="Eid al-Fitr and Eid al-Adha" onPress={() => push('learn', { guide: 'eid' })} />
        <Row icon="rotate-ccw" iconColor={C.amber} iconBg={C.amberSoft} title="Umrah guide" sub="Ihram, tawaf, sa‘i" onPress={() => push('learn', { guide: 'umrah' })} />
        <Row icon="map" iconColor={C.rose} iconBg={C.roseSoft} title="Hajj guide" sub="Day by day" onPress={() => push('learn', { guide: 'hajj' })} last />
      </Card>
    </Screen>
  );
}
