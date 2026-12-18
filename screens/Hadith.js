import React, { useState } from 'react';
import { View, Text, Pressable, Share, Linking } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { C, F, NUM, Screen, Card, Label, Segmented, fs, Hero } from '../ui';
import { DAILY_HADITH, NAWAWI_TITLES } from '../data/hadith';
import NAWAWI from '../data/nawawi.json';
import QUDSI from '../data/qudsi.json';
import { reportMistake } from '../report';

export const dayIndex = (n, date = new Date()) => Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000) % n;
export const hadithOfDay = (date) => DAILY_HADITH[dayIndex(DAILY_HADITH.length, date)];

// first words after the chain of narration, for the list preview
const preview = (t) => {
  const m = t.match(/(?:قَالَ|قال)[^:"“]*[:"“]\s*(.+)/);
  return (m ? m[1] : t).replace(/["“”]/g, '').slice(0, 90);
};

function BookList({ book, onOpen }) {
  const list = book === 'nawawi' ? NAWAWI : QUDSI;
  return (
    <Card style={{ paddingVertical: 4 }}>
      {list.map((t, i) => (
        <Pressable key={i} onPress={() => onOpen(i)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: i < list.length - 1 ? 1 : 0, borderBottomColor: C.line, opacity: pressed ? 0.7 : 1 })}>
          <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: F.b, fontSize: 13, color: C.primary, ...NUM }}>{i + 1}</Text>
          </View>
          <View style={{ flex: 1 }}>
            {book === 'nawawi' && <Text style={{ fontFamily: F.m, fontSize: 15, color: C.text }}>{NAWAWI_TITLES[i]}</Text>}
            <Text style={{ fontFamily: F.a, fontSize: book === 'nawawi' ? 14 : 16, color: book === 'nawawi' ? C.sub : C.text, textAlign: 'right', writingDirection: 'rtl' }} numberOfLines={1}>
              {preview(t)}
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={C.faint} />
        </Pressable>
      ))}
    </Card>
  );
}

export default function Hadith({ onBack }) {
  const [tab, setTab] = useState('today');
  const [open, setOpen] = useState(null);
  const [h, src] = hadithOfDay();

  if (open) {
    const list = open.book === 'nawawi' ? NAWAWI : QUDSI;
    const text = list[open.i];
    return (
      <Screen title={open.book === 'nawawi' ? `Nawawi ${open.i + 1}` : `Hadith Qudsi ${open.i + 1}`} sub={open.book === 'nawawi' ? NAWAWI_TITLES[open.i] : 'Forty Hadith Qudsi'} onBack={() => setOpen(null)}>
        <Card>
          <Text style={{ fontFamily: F.a, fontSize: fs(22), lineHeight: fs(44), color: C.text, textAlign: 'right', writingDirection: 'rtl' }}>{text}</Text>
        </Card>
        <Pressable
          onPress={() => Linking.openURL(`https://sunnah.com/${open.book === 'nawawi' ? 'nawawi40' : 'qudsi40'}:${open.i + 1}`).catch(() => {})}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.primarySoft, borderRadius: 16, padding: 14, marginBottom: 14, opacity: pressed ? 0.8 : 1 })}
        >
          <Feather name="globe" size={18} color={C.primary} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.s, fontSize: 14.5, color: C.primary }}>Read in English on Sunnah.com</Text>
            <Text style={{ fontFamily: F.r, fontSize: 12, color: C.sub, marginTop: 1 }}>
              Translation and reference for {open.book === 'nawawi' ? `Nawawi ${open.i + 1}` : `Hadith Qudsi ${open.i + 1}`}
            </Text>
          </View>
          <Feather name="external-link" size={16} color={C.primary} />
        </Pressable>
        <Pressable onPress={() => reportMistake(open.book === 'nawawi' ? 'Forty Hadith of an-Nawawi' : 'Forty Hadith Qudsi', `No. ${open.i + 1}`, text.slice(0, 400))} hitSlop={6} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'center', marginBottom: 14 }}>
          <Feather name="flag" size={13} color={C.faint} />
          <Text style={{ fontFamily: F.m, fontSize: 12.5, color: C.faint }}>Report a mistake</Text>
        </Pressable>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Pressable disabled={open.i === 0} onPress={() => setOpen({ ...open, i: open.i - 1 })} style={{ flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, opacity: open.i === 0 ? 0.4 : 1 }}>
            <Text style={{ fontFamily: F.s, color: C.text }}>Previous</Text>
          </Pressable>
          <Pressable disabled={open.i === list.length - 1} onPress={() => setOpen({ ...open, i: open.i + 1 })} style={{ flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 14, backgroundColor: C.primary, opacity: open.i === list.length - 1 ? 0.4 : 1 }}>
            <Text style={{ fontFamily: F.s, color: '#fff' }}>Next</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  return (
    <Screen title="Hadith" sub="Sayings of the Prophet ﷺ" onBack={onBack}>
      <Segmented
        options={[
          { key: 'today', label: 'Daily' },
          { key: 'nawawi', label: '40 Nawawi' },
          { key: 'qudsi', label: 'Qudsi' },
        ]}
        value={tab}
        onChange={setTab}
        style={{ marginBottom: 12 }}
      />
      {tab === 'today' ? (
        <>
          <Hero style={{ paddingVertical: 22 }}>
            <Text style={{ fontFamily: F.s, fontSize: 12.5, color: 'rgba(255,255,255,0.75)', letterSpacing: 0.5 }}>HADITH OF THE DAY</Text>
            <Text style={{ fontFamily: F.m, fontSize: fs(18), lineHeight: fs(28), color: '#fff', marginTop: 10 }}>“{h}”</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 14 }}>
              <Text style={{ flex: 1, fontFamily: F.r, fontSize: 12.5, color: 'rgba(255,255,255,0.8)' }}>{src}</Text>
              <Pressable onPress={() => Share.share({ message: `The Prophet ﷺ said: “${h}”\n${src}\n\nShared from Huda` }).catch(() => {})} hitSlop={10}>
                <Feather name="share-2" size={18} color="#fff" />
              </Pressable>
              <Pressable onPress={() => reportMistake('Hadith of the Day', src, h)} hitSlop={10} style={{ marginLeft: 14 }} accessibilityLabel="Report a mistake">
                <Feather name="flag" size={17} color="rgba(255,255,255,0.85)" />
              </Pressable>
            </View>
          </Hero>
          <Label>More hadith</Label>
          {DAILY_HADITH.filter(([t]) => t !== h).slice(0, 59).map(([t, s2]) => (
            <Card key={t}>
              <Text style={{ fontFamily: F.r, fontSize: fs(15), lineHeight: fs(23), color: C.text }}>“{t}”</Text>
              <Text style={{ fontFamily: F.r, fontSize: 12, color: C.faint, marginTop: 6 }}>{s2}</Text>
            </Card>
          ))}
          <Text style={{ fontFamily: F.r, fontSize: 12, color: C.faint, textAlign: 'center', marginTop: 6 }}>Translations are our own.</Text>
        </>
      ) : (
        <>
          <Text style={{ fontFamily: F.r, fontSize: 13, color: C.sub, marginHorizontal: 6, marginBottom: 10, lineHeight: 19 }}>
            {tab === 'nawawi'
              ? 'Imam an-Nawawi’s collection of the core hadith of the religion, in the original Arabic. Open any hadith for its English translation on Sunnah.com.'
              : 'Hadith in which the Prophet ﷺ relates the words of Allah, in the original Arabic. Open any hadith for its English translation on Sunnah.com.'}
          </Text>
          <BookList book={tab} onOpen={(i) => setOpen({ book: tab, i })} />
        </>
      )}
    </Screen>
  );
}
