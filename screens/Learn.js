import React, { useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { C, F, NUM, Screen, Card, Label, Button, fs, Hero } from '../ui';
import { GUIDES } from '../data/learn';
import { reportMistake } from '../report';
import { maybeShowInterstitial } from '../ads';

const POSTURE_ICON = { Standing: 'arrow-up', Bowing: 'corner-right-down', Prostrating: 'corner-left-down', Sitting: 'pause' };

function Chip({ icon, text, gold }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: gold ? C.goldSoft : C.primarySoft }}>
      {!!icon && <Feather name={icon} size={12} color={gold ? C.gold : C.primary} />}
      <Text style={{ fontFamily: F.s, fontSize: 12, color: gold ? C.gold : C.primary }}>{text}</Text>
    </View>
  );
}

// Arabic, transliteration and meaning of one recitation
function Recite({ arabic, translit, meaning, source }) {
  return (
    <View style={{ backgroundColor: C.card2, borderRadius: 16, padding: 16, marginTop: 14 }}>
      <Text style={{ fontFamily: F.q, fontSize: fs(24), lineHeight: fs(52), color: C.text, textAlign: 'right', writingDirection: 'rtl' }}>{arabic}</Text>
      {!!translit && <Text style={{ fontFamily: F.m, fontStyle: 'italic', fontSize: fs(14.5), lineHeight: fs(22), color: C.primary, marginTop: 10 }}>{translit}</Text>}
      {!!meaning && <Text style={{ fontFamily: F.r, fontSize: fs(14.5), lineHeight: fs(22), color: C.sub, marginTop: 8 }}>{meaning}</Text>}
      {!!source && <Text style={{ fontFamily: F.r, fontSize: 12, color: C.faint, marginTop: 8 }}>{source}</Text>}
    </View>
  );
}

function StepBody({ st, guideTitle }) {
  return (
    <>
      <Text style={{ fontFamily: F.r, fontSize: fs(16), lineHeight: fs(25), color: C.text }}>{st.body}</Text>
      {!!st.arabic && <Recite arabic={st.arabic} translit={st.translit} meaning={st.meaning} />}
      {!!st.after && <Text style={{ fontFamily: F.m, fontSize: 15, color: C.text, marginTop: 12 }}>{st.after}</Text>}
      {!!st.extra && (
        <>
          <Text style={{ fontFamily: F.s, fontSize: 13, color: C.sub, marginTop: 16 }}>{st.extraLabel || 'It is also narrated to add:'}</Text>
          <Recite {...st.extra} />
        </>
      )}
      {!!st.note && (
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 14 }}>
          <Feather name="check-circle" size={15} color={C.primary} />
          <Text style={{ fontFamily: F.s, fontSize: 14, color: C.primary }}>{st.note}</Text>
        </View>
      )}
      {!!st.source && (
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 16, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line }}>
          <Feather name="book" size={13} color={C.faint} style={{ marginTop: 2 }} />
          <Text style={{ flex: 1, fontFamily: F.r, fontSize: 12.5, lineHeight: 18, color: C.sub }}>{st.source}</Text>
          <Pressable onPress={() => reportMistake(guideTitle || 'Guide', st.title, `${st.body}${st.arabic ? `\n${st.arabic}` : ''}`)} hitSlop={10} accessibilityLabel="Report a mistake">
            <Feather name="flag" size={14} color={C.faint} />
          </Pressable>
        </View>
      )}
    </>
  );
}

function Stepper({ g, start, onClose }) {
  const insets = useSafeAreaInsets();
  const [i, setI] = useState(start);
  const ref = useRef(null);
  const st = g.steps[i];
  const last = i === g.steps.length - 1;
  const go = (n) => {
    Haptics.selectionAsync().catch(() => {});
    setI(n);
    ref.current?.scrollTo({ y: 0, animated: false });
  };
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 16, paddingBottom: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Pressable onPress={onClose} hitSlop={12} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
            <Feather name="x" size={18} color={C.text} />
          </Pressable>
          <Text style={{ flex: 1, fontFamily: F.s, fontSize: 15, color: C.sub }}>{g.title}</Text>
          <Text style={{ fontFamily: F.s, fontSize: 14, color: C.sub, ...NUM }}>
            {i + 1} / {g.steps.length}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 4, marginTop: 14 }}>
          {g.steps.map((_, k) => (
            <View key={k} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: k <= i ? C.primary : C.line }} />
          ))}
        </View>
      </View>
      <ScrollView ref={ref} style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 6 }}>
          <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: F.x, fontSize: 22, color: '#fff', ...NUM }}>{i + 1}</Text>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, flex: 1 }}>
            {!!st.posture && <Chip icon={POSTURE_ICON[st.posture]} text={st.posture} />}
            {!!st.times && <Chip icon="repeat" text={st.times === 1 ? 'Once' : `${st.times} times`} gold />}
          </View>
        </View>
        <Text style={{ fontFamily: F.b, fontSize: 26, lineHeight: 32, color: C.text, marginTop: 16, marginBottom: 10 }}>{st.title}</Text>
        <StepBody st={st} guideTitle={g.title} />
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingTop: 10, paddingBottom: insets.bottom + 12, borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.bg }}>
        <View style={{ flex: 1 }}>
          <Button title="Back" kind="secondary" icon="chevron-left" onPress={() => go(i - 1)} disabled={i === 0} />
        </View>
        <View style={{ flex: 1.4 }}>
          <Button title={last ? 'Done' : 'Next step'} icon={last ? 'check' : undefined} onPress={() => (last ? onClose(true) : go(i + 1))} />
        </View>
      </View>
    </View>
  );
}

export default function Learn({ guide, onBack, push, setTab }) {
  const g = GUIDES[guide];
  const [run, setRun] = useState(null); // index of step shown in step-by-step mode
  const [done, setDone] = useState(false);
  if (run !== null) return <Stepper g={g} start={run} onClose={(finished) => (setRun(null), finished && (setDone(true), setTimeout(() => maybeShowInterstitial(), 900)))} />;

  return (
    <Screen title={g.title} onBack={onBack}>
      <Hero style={{ paddingVertical: 22 }}>
        <Text style={{ fontFamily: F.a, fontSize: 34, color: '#fff', textAlign: 'right' }}>{g.arabic}</Text>
        <Text style={{ fontFamily: F.r, fontSize: 15, lineHeight: 23, color: 'rgba(255,255,255,0.92)', marginTop: 6 }}>{g.intro}</Text>
        <View style={{ marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)' }}>
          <Text style={{ fontFamily: F.m, fontSize: 14, fontStyle: 'italic', color: '#fff' }}>“{g.hadith.text}”</Text>
          <Text style={{ fontFamily: F.r, fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 3 }}>{g.hadith.source}</Text>
        </View>
      </Hero>

      {done && (
        <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: C.goldSoft, borderColor: '#EADFC6' }}>
          <Feather name="award" size={20} color={C.gold} />
          <Text style={{ flex: 1, fontFamily: F.m, fontSize: 14, color: C.text, lineHeight: 20 }}>
            MashaAllah, you went through every step. Practise it a few times and it will become natural.
          </Text>
        </Card>
      )}

      <Button title={done ? 'Go through it again' : 'Start step by step'} icon="play" onPress={() => (setDone(false), setRun(0))} style={{ marginBottom: 6 }} />

      {g.before && (
        <>
          <Label>{g.before.title}</Label>
          <Card style={{ gap: 10 }}>
            {g.before.items.map((t) => (
              <View key={t} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                <Feather name="check" size={16} color={C.primary} />
                <Text style={{ flex: 1, fontFamily: F.m, fontSize: 14.5, color: C.text }}>{t}</Text>
              </View>
            ))}
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
              <Pressable onPress={() => push('learn', { guide: 'wudu' })} style={{ flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 12, backgroundColor: C.primarySoft }}>
                <Feather name="droplet" size={15} color={C.primary} />
                <Text style={{ fontFamily: F.s, fontSize: 13.5, color: C.primary }}>Learn wudu</Text>
              </Pressable>
              <Pressable onPress={() => setTab('qibla')} style={{ flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 12, backgroundColor: C.primarySoft }}>
                <Feather name="compass" size={15} color={C.primary} />
                <Text style={{ fontFamily: F.s, fontSize: 13.5, color: C.primary }}>Find Qibla</Text>
              </Pressable>
            </View>
          </Card>
        </>
      )}

      {g.rakahs && (
        <>
          <Label>Rakahs of the five daily prayers</Label>
          <Card style={{ paddingVertical: 4 }}>
            {g.rakahs.map(([name, n, how], k) => (
              <View key={name} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 11, borderBottomWidth: k < g.rakahs.length - 1 ? 1 : 0, borderBottomColor: C.line }}>
                <Text style={{ width: 82, fontFamily: F.s, fontSize: 15, color: C.text }}>{name}</Text>
                <View style={{ flexDirection: 'row', gap: 4, width: 74 }}>
                  {Array.from({ length: n }).map((_, j) => (
                    <View key={j} style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: C.primary }} />
                  ))}
                </View>
                <Text style={{ fontFamily: F.b, fontSize: 15, color: C.primary, width: 22, ...NUM }}>{n}</Text>
                <Text style={{ flex: 1, fontFamily: F.r, fontSize: 12.5, color: C.sub, textAlign: 'right' }}>Recited {how}</Text>
              </View>
            ))}
          </Card>
          <Card onPress={() => push('learn', { guide: 'witr' })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.indigoSoft, borderColor: '#D9DEF2' }}>
            <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' }}>
              <Feather name="moon" size={19} color={C.indigo} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.s, fontSize: 15, color: C.text }}>After Isha: Witr</Text>
              <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginTop: 2 }}>1 or 3 rakahs, with the qunut dua. Learn step by step</Text>
            </View>
            <Feather name="chevron-right" size={18} color={C.indigo} />
          </Card>
          <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginHorizontal: 6, lineHeight: 18 }}>
            These are the obligatory (fard) rakahs. “Aloud” applies when leading or praying alone; behind an imam you listen.
          </Text>
        </>
      )}

      <Label>All steps</Label>
      <Card style={{ paddingVertical: 4 }}>
        {g.steps.map((st, k) => (
          <Pressable key={st.title} onPress={() => setRun(k)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: k < g.steps.length - 1 ? 1 : 0, borderBottomColor: C.line, opacity: pressed ? 0.7 : 1 })}>
            <View style={{ width: 30, height: 30, borderRadius: 10, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: F.b, fontSize: 13, color: C.primary, ...NUM }}>{k + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.m, fontSize: 15, color: C.text }}>{st.title}</Text>
              {(st.posture || st.times) && (
                <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginTop: 2 }}>
                  {[st.posture, st.times ? (st.times === 1 ? 'once' : `${st.times} times`) : null].filter(Boolean).join(' · ')}
                </Text>
              )}
            </View>
            <Feather name="chevron-right" size={18} color={C.faint} />
          </Pressable>
        ))}
      </Card>

      {g.extras.map((x) => (
        <View key={x.title}>
          <Label>{x.title}</Label>
          <Card style={{ gap: 12 }}>
            {x.items.map((t) => (
              <View key={t} style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: C.gold, marginTop: 8 }} />
                <Text style={{ flex: 1, fontFamily: F.r, fontSize: 14.5, lineHeight: 22, color: C.text }}>{t}</Text>
              </View>
            ))}
            {!!x.note && <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, lineHeight: 18 }}>{x.note}</Text>}
            {x.tasbih && (
              <Pressable onPress={() => push('tasbih')} style={{ flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 12, backgroundColor: C.primarySoft }}>
                <Feather name="circle" size={15} color={C.primary} />
                <Text style={{ fontFamily: F.s, fontSize: 13.5, color: C.primary }}>Count with Tasbih</Text>
              </Pressable>
            )}
          </Card>
        </View>
      ))}

      <Text style={{ fontFamily: F.r, fontSize: 12, color: C.faint, textAlign: 'center', marginTop: 18, lineHeight: 18, marginHorizontal: 10 }}>
        Each step follows the Prophet’s ﷺ practice as narrated in the Sahih collections and the Sunan. Small details differ between local traditions; follow what you were taught by a trusted teacher.
      </Text>
    </Screen>
  );
}
