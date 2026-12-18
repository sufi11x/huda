import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, TextInput, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { C, F, NUM, Screen, Card, Label, Segmented, Button } from '../ui';
import { maybeShowInterstitial } from '../ads';

const GOLD_NISAB_G = 85; // 20 mithqal
const SILVER_NISAB_G = 595; // 200 dirham

const num = (v) => {
  const n = parseFloat(String(v || '').replace(/,/g, ''));
  return isFinite(n) && n > 0 ? n : 0;
};
const money = (n, cur) => `${cur ? cur + ' ' : ''}${Math.round(n).toLocaleString('en-US')}`;

function Field({ label, hint, value, onChange, suffix }) {
  return (
    <View style={{ paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.line }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1, paddingRight: 10 }}>
          <Text style={{ fontFamily: F.m, fontSize: 14.5, color: C.text }}>{label}</Text>
          {!!hint && <Text style={{ fontFamily: F.r, fontSize: 12, color: C.sub, marginTop: 1 }}>{hint}</Text>}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.card2, borderRadius: 10, paddingHorizontal: 10, width: 138 }}>
          <TextInput value={value} onChangeText={onChange} keyboardType="decimal-pad" placeholder="0" placeholderTextColor={C.faint} style={{ flex: 1, fontFamily: F.s, fontSize: 15, color: C.text, paddingVertical: 8, textAlign: 'right', ...NUM }} />
          {!!suffix && <Text style={{ fontFamily: F.m, fontSize: 12.5, color: C.sub, marginLeft: 4 }}>{suffix}</Text>}
        </View>
      </View>
    </View>
  );
}

function Calculator({ s, update }) {
  const z = s.zakat || {};
  const set = (k) => (v) => update((x) => ({ zakat: { ...(x.zakat || {}), [k]: v.replace(/[^0-9.,]/g, '') } }));
  const cur = z.currency ?? '';
  const goldPrice = num(z.goldPrice);
  const silverPrice = num(z.silverPrice);
  const goldValue = num(z.goldGrams) * goldPrice;
  const silverValue = num(z.silverGrams) * silverPrice;
  const assets = num(z.cash) + goldValue + silverValue + num(z.business) + num(z.receivable) + num(z.investments) + num(z.other);
  const net = Math.max(0, assets - num(z.debts));
  const basis = z.basis || 'silver';
  const nisab = basis === 'silver' ? SILVER_NISAB_G * silverPrice : GOLD_NISAB_G * goldPrice;
  const priced = basis === 'silver' ? silverPrice > 0 : goldPrice > 0;
  const due = priced && net >= nisab && net > 0;
  const zakat = due ? net * 0.025 : 0;

  return (
    <>
      <Card style={{ backgroundColor: due ? C.primary : C.card, borderColor: due ? C.primary : C.line, paddingVertical: 20 }}>
        <Text style={{ fontFamily: F.m, fontSize: 13, color: due ? 'rgba(255,255,255,0.8)' : C.sub }}>Zakat due (2.5%)</Text>
        <Text style={{ fontFamily: F.x, fontSize: 34, color: due ? '#fff' : C.text, marginTop: 2, ...NUM }}>{money(zakat, cur)}</Text>
        <Text style={{ fontFamily: F.r, fontSize: 13, color: due ? 'rgba(255,255,255,0.85)' : C.sub, marginTop: 6, lineHeight: 19 }}>
          {!priced
            ? `Enter today’s ${basis} price per gram below to work out the nisab.`
            : due
              ? `Your zakatable wealth of ${money(net, cur)} is above the nisab of ${money(nisab, cur)}.`
              : `Your zakatable wealth of ${money(net, cur)} is below the nisab of ${money(nisab, cur)}, so no zakat is due.`}
        </Text>
      </Card>

      <Label>Prices today</Label>
      <Card style={{ paddingVertical: 2 }}>
        <View style={{ paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.line, flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ flex: 1, fontFamily: F.m, fontSize: 14.5, color: C.text }}>Currency</Text>
          <TextInput value={cur} onChangeText={(v) => update((x) => ({ zakat: { ...(x.zakat || {}), currency: v.toUpperCase().slice(0, 4) } }))} placeholder="e.g. PKR" placeholderTextColor={C.faint} autoCapitalize="characters" style={{ width: 138, backgroundColor: C.card2, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8, fontFamily: F.s, fontSize: 15, color: C.text, textAlign: 'right' }} />
        </View>
        <Field label="Gold price" hint="Per gram, 24 carat" value={z.goldPrice || ''} onChange={set('goldPrice')} suffix={cur} />
        <Field label="Silver price" hint="Per gram" value={z.silverPrice || ''} onChange={set('silverPrice')} suffix={cur} />
        <View style={{ paddingVertical: 12 }}>
          <Text style={{ fontFamily: F.m, fontSize: 14.5, color: C.text, marginBottom: 8 }}>Nisab based on</Text>
          <Segmented
            options={[
              { key: 'silver', label: `Silver (${SILVER_NISAB_G} g)` },
              { key: 'gold', label: `Gold (${GOLD_NISAB_G} g)` },
            ]}
            value={basis}
            onChange={(v) => update((x) => ({ zakat: { ...(x.zakat || {}), basis: v } }))}
          />
          <Text style={{ fontFamily: F.r, fontSize: 12, color: C.sub, marginTop: 8, lineHeight: 17 }}>
            Silver gives a lower nisab, so more people pay and the poor benefit more. Many scholars recommend it for cash savings.
          </Text>
        </View>
      </Card>

      <Label>What you own</Label>
      <Card style={{ paddingVertical: 2 }}>
        <Field label="Cash and bank" hint="Savings, current accounts, cash at home" value={z.cash || ''} onChange={set('cash')} suffix={cur} />
        <Field label="Gold" hint="Jewellery and gold you own, in grams" value={z.goldGrams || ''} onChange={set('goldGrams')} suffix="g" />
        <Field label="Silver" hint="In grams" value={z.silverGrams || ''} onChange={set('silverGrams')} suffix="g" />
        <Field label="Business stock" hint="Goods held for sale, at sale value" value={z.business || ''} onChange={set('business')} suffix={cur} />
        <Field label="Money owed to you" hint="Loans you expect to be repaid" value={z.receivable || ''} onChange={set('receivable')} suffix={cur} />
        <Field label="Investments" hint="Shares and funds held for trade" value={z.investments || ''} onChange={set('investments')} suffix={cur} />
        <Field label="Other" hint="Any other zakatable wealth" value={z.other || ''} onChange={set('other')} suffix={cur} />
      </Card>
      <Label>What you owe</Label>
      <Card style={{ paddingVertical: 2 }}>
        <Field label="Debts due now" hint="Payments due now, like loans and bills" value={z.debts || ''} onChange={set('debts')} suffix={cur} />
      </Card>
      {(goldValue > 0 || silverValue > 0) && (
        <Text style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginHorizontal: 6, marginBottom: 6 }}>
          Gold worth {money(goldValue, cur)} · Silver worth {money(silverValue, cur)}
        </Text>
      )}

      <Card style={{ backgroundColor: C.goldSoft, borderColor: '#EADFC6', gap: 8 }}>
        <Text style={{ fontFamily: F.s, fontSize: 14, color: C.text }}>Good to know</Text>
        {[
          'Zakat is due when your wealth stays above the nisab for one full lunar year.',
          'Your home, car, clothes and things for personal use are not counted.',
          'Scholars differ on some details, such as gold jewellery worn regularly. If unsure, ask a scholar you trust.',
          'Zakat al-Fitr is separate: one sa‘ of staple food (about 2.5 kg) for each family member, given before the Eid al-Fitr prayer (Sahih al-Bukhari 1503).',
        ].map((t) => (
          <View key={t} style={{ flexDirection: 'row', gap: 8 }}>
            <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: C.gold, marginTop: 8 }} />
            <Text style={{ flex: 1, fontFamily: F.r, fontSize: 13.5, color: C.text, lineHeight: 20 }}>{t}</Text>
          </View>
        ))}
      </Card>
      <Pressable onPress={() => Alert.alert('Clear all amounts?', '', [{ text: 'Cancel', style: 'cancel' }, { text: 'Clear', style: 'destructive', onPress: () => update((x) => ({ zakat: { currency: x.zakat?.currency, basis: x.zakat?.basis } })) }])} style={{ alignSelf: 'center', padding: 10 }}>
        <Text style={{ fontFamily: F.s, fontSize: 13.5, color: C.danger }}>Clear amounts</Text>
      </Pressable>
    </>
  );
}

function Sadaqah({ s, update }) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const cur = s.zakat?.currency || '';
  const list = s.sadaqah || [];
  const nowD = new Date();
  const monthTotal = list.filter((x) => new Date(x.at).getMonth() === nowD.getMonth() && new Date(x.at).getFullYear() === nowD.getFullYear()).reduce((a, x) => a + x.amount, 0);
  const yearTotal = list.filter((x) => new Date(x.at).getFullYear() === nowD.getFullYear()).reduce((a, x) => a + x.amount, 0);
  const add = () => {
    const v = num(amount);
    if (!v) return;
    update((x) => ({ sadaqah: [{ at: Date.now(), amount: v, note: note.trim() }, ...(x.sadaqah || [])].slice(0, 500) }));
    setAmount('');
    setNote('');
  };
  return (
    <>
      <Card style={{ backgroundColor: C.primary, borderColor: C.primary }}>
        <Text style={{ fontFamily: F.m, fontSize: 14, fontStyle: 'italic', color: '#fff', lineHeight: 21 }}>“Charity does not decrease wealth.”</Text>
        <Text style={{ fontFamily: F.r, fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 4 }}>Sahih Muslim 2588</Text>
      </Card>
      <Card style={{ flexDirection: 'row', paddingVertical: 16 }}>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ fontFamily: F.x, fontSize: 22, color: C.primary, ...NUM }}>{money(monthTotal, '')}</Text>
          <Text style={{ fontFamily: F.m, fontSize: 12, color: C.sub }}>this month {cur}</Text>
        </View>
        <View style={{ width: 1, backgroundColor: C.line }} />
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ fontFamily: F.x, fontSize: 22, color: C.text, ...NUM }}>{money(yearTotal, '')}</Text>
          <Text style={{ fontFamily: F.m, fontSize: 12, color: C.sub }}>this year {cur}</Text>
        </View>
      </Card>
      <Card style={{ gap: 10 }}>
        <Text style={{ fontFamily: F.s, fontSize: 15, color: C.text }}>Record a sadaqah</Text>
        <TextInput value={amount} onChangeText={(v) => setAmount(v.replace(/[^0-9.]/g, ''))} keyboardType="decimal-pad" placeholder={`Amount${cur ? ` in ${cur}` : ''}`} placeholderTextColor={C.faint} style={{ backgroundColor: C.card2, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 11, fontFamily: F.s, fontSize: 15, color: C.text }} />
        <TextInput value={note} onChangeText={setNote} placeholder="Note (optional), e.g. masjid, orphan, neighbour" placeholderTextColor={C.faint} style={{ backgroundColor: C.card2, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 11, fontFamily: F.m, fontSize: 14.5, color: C.text }} />
        <Button title="Add" icon="plus" onPress={add} disabled={!num(amount)} />
        <Text style={{ fontFamily: F.r, fontSize: 12, color: C.faint }}>Only you can see this. It stays on your phone.</Text>
      </Card>
      {list.length > 0 && <Label>History</Label>}
      {list.length > 0 && (
        <Card style={{ paddingVertical: 4 }}>
          {list.slice(0, 50).map((x, i) => (
            <Pressable key={x.at} onLongPress={() => Alert.alert('Delete this entry?', '', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => update((y) => ({ sadaqah: y.sadaqah.filter((e) => e.at !== x.at) })) }])} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 11, borderBottomWidth: i < Math.min(list.length, 50) - 1 ? 1 : 0, borderBottomColor: C.line }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.m, fontSize: 14.5, color: C.text }}>{x.note || 'Sadaqah'}</Text>
                <Text style={{ fontFamily: F.r, fontSize: 12, color: C.sub }}>{new Date(x.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
              </View>
              <Text style={{ fontFamily: F.b, fontSize: 15, color: C.primary, ...NUM }}>{money(x.amount, cur)}</Text>
            </Pressable>
          ))}
        </Card>
      )}
      {list.length > 0 && <Text style={{ fontFamily: F.r, fontSize: 12, color: C.faint, textAlign: 'center' }}>Hold an entry to delete it.</Text>}
    </>
  );
}

export default function Zakat(props) {
  const [tab, setTab] = useState('zakat');
  // leaving the calculator is a natural break; the ad only shows if its limits allow
  useEffect(() => () => void maybeShowInterstitial(), []);
  return (
    <Screen title="Zakat and sadaqah" onBack={props.onBack}>
      <Segmented
        options={[
          { key: 'zakat', label: 'Zakat calculator' },
          { key: 'sadaqah', label: 'Sadaqah log' },
        ]}
        value={tab}
        onChange={setTab}
        style={{ marginBottom: 12 }}
      />
      {tab === 'zakat' ? <Calculator {...props} /> : <Sadaqah {...props} />}
    </Screen>
  );
}
