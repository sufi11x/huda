// Light, calm theme: warm off-white paper, deep emerald accent, soft gold. Easy on the eyes.
import React from 'react';
import { View, Text, Pressable, StyleSheet, Modal, ScrollView, Switch, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const C = {
  bg: '#F6F4EE',
  card: '#FFFFFF',
  card2: '#F1EEE6',
  line: '#E6E1D6',
  text: '#1C2925',
  sub: '#5E6A66',
  faint: '#9AA29E',
  primary: '#1D6B56',
  primaryDark: '#155443',
  primarySoft: '#E5F0EA',
  gold: '#B48A3C',
  goldSoft: '#F6EEDC',
  danger: '#B5453A',
  dangerSoft: '#F8E6E3',
  onPrimary: '#FFFFFF',
};
export const F = { r: 'Inter_400Regular', m: 'Inter_500Medium', s: 'Inter_600SemiBold', b: 'Inter_700Bold', x: 'Inter_800ExtraBold', q: 'AmiriQuran_400Regular', a: 'Amiri_400Regular', ab: 'Amiri_700Bold' };
export const NUM = { fontVariant: ['tabular-nums'] };

export function Screen({ title, sub, right, children, scroll = true, onBack, pad = true }) {
  const insets = useSafeAreaInsets();
  const Body = scroll ? ScrollView : View;
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        {onBack && (
          <Pressable onPress={onBack} hitSlop={12} style={s.backBtn}>
            <Feather name="chevron-left" size={24} color={C.text} />
          </Pressable>
        )}
        <View style={{ flex: 1 }}>
          {!!title && <Text style={[s.title, onBack && { fontSize: 20 }]} numberOfLines={1}>{title}</Text>}
          {!!sub && <Text style={s.sub} numberOfLines={1}>{sub}</Text>}
        </View>
        {right}
      </View>
      <Body style={{ flex: 1 }} contentContainerStyle={scroll ? { paddingHorizontal: pad ? 16 : 0, paddingBottom: 110 } : undefined} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {children}
      </Body>
    </View>
  );
}

export const Card = ({ style, children, onPress }) =>
  onPress ? (
    <Pressable onPress={onPress} style={({ pressed }) => [s.card, style, pressed && { opacity: 0.85 }]}>
      {children}
    </Pressable>
  ) : (
    <View style={[s.card, style]}>{children}</View>
  );

export const Label = ({ children, style }) => <Text style={[s.label, style]}>{children}</Text>;

export function Row({ icon, title, sub, right, onPress, danger, last, iconColor }) {
  const inner = (
    <View style={[s.row, !last && s.rowLine]}>
      {!!icon && (
        <View style={[s.rowIcon, danger && { backgroundColor: C.dangerSoft }]}>
          <Feather name={icon} size={17} color={danger ? C.danger : iconColor || C.primary} />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={[s.rowTitle, danger && { color: C.danger }]}>{title}</Text>
        {!!sub && <Text style={s.rowSub}>{sub}</Text>}
      </View>
      {right !== undefined ? right : onPress ? <Feather name="chevron-right" size={18} color={C.faint} /> : null}
    </View>
  );
  return onPress ? (
    <Pressable onPress={onPress} android_ripple={{ color: C.card2 }}>
      {inner}
    </Pressable>
  ) : (
    inner
  );
}

export const Toggle = ({ value, onChange }) => (
  <Switch value={!!value} onValueChange={onChange} trackColor={{ false: '#D9D5CB', true: '#9CC7B6' }} thumbColor={value ? C.primary : '#FFFFFF'} />
);

export function Button({ title, onPress, kind = 'primary', icon, style, disabled }) {
  const prim = kind === 'primary';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [s.btn, prim ? { backgroundColor: C.primary } : kind === 'ghost' ? { backgroundColor: 'transparent' } : { backgroundColor: C.card, borderWidth: 1, borderColor: C.line }, pressed && { opacity: 0.85 }, disabled && { opacity: 0.45 }, style]}
    >
      {!!icon && <Feather name={icon} size={18} color={prim ? C.onPrimary : C.primary} style={{ marginRight: 8 }} />}
      <Text style={[s.btnTxt, { color: prim ? C.onPrimary : C.primary }]}>{title}</Text>
    </Pressable>
  );
}

export function Sheet({ visible, onClose, title, children, full }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={s.scrim} onPress={onClose} />
      <View style={[s.sheet, { paddingBottom: insets.bottom + 16 }, full && { maxHeight: '92%', minHeight: '70%' }]}>
        <View style={s.grab} />
        {!!title && (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
            <Text style={[s.title, { fontSize: 19, flex: 1 }]}>{title}</Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Feather name="x" size={22} color={C.sub} />
            </Pressable>
          </View>
        )}
        {children}
      </View>
    </Modal>
  );
}

export function Segmented({ options, value, onChange, style }) {
  return (
    <View style={[s.seg, style]}>
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable key={o.key} onPress={() => onChange(o.key)} style={[s.segItem, on && s.segOn]}>
            <Text style={[s.segTxt, on && { color: C.primary, fontFamily: F.s }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export const Pill = ({ text, color = C.primary, bg = C.primarySoft }) => (
  <View style={{ backgroundColor: bg, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' }}>
    <Text style={{ fontFamily: F.s, color, fontSize: 12 }}>{text}</Text>
  </View>
);

// 8-point star medallion for ayah numbers
export function AyahMark({ n, size = 30 }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ position: 'absolute', width: size * 0.78, height: size * 0.78, borderWidth: 1.4, borderColor: C.gold, transform: [{ rotate: '45deg' }], borderRadius: 4 }} />
      <View style={{ position: 'absolute', width: size * 0.78, height: size * 0.78, borderWidth: 1.4, borderColor: C.gold, borderRadius: 4 }} />
      <Text style={{ fontFamily: F.s, fontSize: size * 0.34, color: C.text }}>{n}</Text>
    </View>
  );
}

export const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingBottom: 12, gap: 8, backgroundColor: C.bg },
  backBtn: { marginLeft: -6, marginRight: 2 },
  title: { fontFamily: F.x, fontSize: 26, color: C.text, letterSpacing: -0.4 },
  sub: { fontFamily: F.m, fontSize: 13, color: C.sub, marginTop: 2 },
  card: { backgroundColor: C.card, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: C.line, marginBottom: 12 },
  label: { fontFamily: F.s, fontSize: 12, color: C.sub, letterSpacing: 0.8, textTransform: 'uppercase', marginTop: 14, marginBottom: 8, marginLeft: 4 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12 },
  rowLine: { borderBottomWidth: 1, borderBottomColor: C.line },
  rowIcon: { width: 34, height: 34, borderRadius: 10, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontFamily: F.m, fontSize: 15, color: C.text },
  rowSub: { fontFamily: F.r, fontSize: 12.5, color: C.sub, marginTop: 2, lineHeight: 17 },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 14, paddingVertical: 15, paddingHorizontal: 18 },
  btnTxt: { fontFamily: F.s, fontSize: 15.5 },
  scrim: { flex: 1, backgroundColor: 'rgba(20,30,26,0.35)' },
  sheet: { backgroundColor: C.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 18, paddingTop: 8, maxHeight: '88%' },
  grab: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: C.line, marginBottom: 12 },
  seg: { flexDirection: 'row', backgroundColor: C.card2, borderRadius: 12, padding: 3 },
  segItem: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 10 },
  segOn: { backgroundColor: C.card, ...Platform.select({ android: { elevation: 1 }, default: { shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } } }) },
  segTxt: { fontFamily: F.m, fontSize: 13.5, color: C.sub },
});

// ── reading text size (Settings → Text size). Screens call fs(16) instead of a fixed 16.
let SCALE = 1;
export const setTextScale = (v) => (SCALE = v || 1);
export const fs = (n) => Math.round(n * SCALE * 10) / 10;

// ── one-time tips: shown until the person closes them
export function Hint({ s, update, id, text, icon = 'info', style }) {
  if (!s || s.hints?.[id]) return null;
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.goldSoft, borderRadius: 14, paddingVertical: 10, paddingLeft: 12, paddingRight: 8, marginBottom: 12, borderWidth: 1, borderColor: '#EADFC6' }, style]}>
      <Feather name={icon} size={16} color={C.gold} />
      <Text style={{ flex: 1, fontFamily: F.m, fontSize: 13, lineHeight: 18, color: C.text }}>{text}</Text>
      <Pressable onPress={() => update((x) => ({ hints: { ...(x.hints || {}), [id]: true } }))} hitSlop={10} style={{ padding: 4 }}>
        <Feather name="x" size={16} color={C.sub} />
      </Pressable>
    </View>
  );
}
