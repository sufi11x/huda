// Light, calm theme: warm off-white paper, deep emerald accent, soft gold. Easy on the eyes.
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, Modal, ScrollView, Switch, Platform, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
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
  // accent hues for icons, tiles and calendar
  teal: '#1F7A8C',
  tealSoft: '#E1F0F3',
  indigo: '#4C5FA8',
  indigoSoft: '#E8EBF7',
  rose: '#B5566B',
  roseSoft: '#F7E6EA',
  amber: '#C77D2E',
  amberSoft: '#F9ECDD',
};
// hero gradient: deep emerald into teal-green
export const GRAD = ['#1F7A60', '#16564A', '#123F38'];
export const GOLD_GRAD = ['#F8EFDA', '#F2E3C1'];
const SHADOW = Platform.select({
  android: { elevation: 2 },
  default: { shadowColor: '#1C2925', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 3 } },
});
export const shadow = SHADOW;

// ── motion: mild, quick and on the native thread
let staggerAt = 0;
let staggerN = 0;
// fade-and-rise when a card first appears; cards mounted together appear one after another
export function useEntrance() {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const now = Date.now();
    if (now - staggerAt > 350) staggerN = 0;
    staggerAt = now;
    const delay = Math.min(staggerN++, 8) * 45;
    Animated.timing(v, { toValue: 1, duration: 320, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, []);
  return { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] };
}
// press feedback: a gentle squeeze plus an optional light tap of the motor
export function usePress(scaleTo = 0.97, haptic = true) {
  const sc = useRef(new Animated.Value(1)).current;
  const onPressIn = () => {
    Animated.spring(sc, { toValue: scaleTo, useNativeDriver: true, speed: 40, bounciness: 0 }).start();
  };
  const onPressOut = () => {
    Animated.spring(sc, { toValue: 1, useNativeDriver: true, speed: 22, bounciness: 5 }).start();
  };
  const tick = () => haptic && Haptics.selectionAsync().catch(() => {});
  return { scale: sc, onPressIn, onPressOut, tick };
}
// a Pressable that squeezes when pressed
export function Tap({ onPress, onLongPress, style, children, scaleTo = 0.97, haptic = true, disabled, hitSlop }) {
  const p = usePress(scaleTo, haptic);
  return (
    <Pressable onPress={onPress && (() => (p.tick(), onPress()))} onLongPress={onLongPress} onPressIn={p.onPressIn} onPressOut={p.onPressOut} disabled={disabled} hitSlop={hitSlop}>
      <Animated.View style={[style, { transform: [{ scale: p.scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}
// gradient hero card
export function Hero({ children, style, colors = GRAD, onPress }) {
  const body = (
    <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[{ borderRadius: 24, padding: 20, overflow: 'hidden' }, style]}>
      <View pointerEvents="none" style={{ position: 'absolute', right: -50, top: -50, width: 180, height: 180, borderRadius: 90, borderWidth: 28, borderColor: 'rgba(255,255,255,0.06)' }} />
      <View pointerEvents="none" style={{ position: 'absolute', left: -30, bottom: -60, width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.04)' }} />
      {children}
    </LinearGradient>
  );
  const ent = useEntrance();
  return (
    <Animated.View style={[{ marginBottom: 14, borderRadius: 24 }, SHADOW, ent]}>
      {onPress ? <Tap onPress={onPress} scaleTo={0.985}>{body}</Tap> : body}
    </Animated.View>
  );
}
// pulsing live dot: a few soft pulses each minute (beat), then still, to save battery
export function LiveDot({ color = '#7FE0B5', beat = 0 }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    v.setValue(0);
    const loop = Animated.loop(Animated.timing(v, { toValue: 1, duration: 1800, easing: Easing.out(Easing.quad), useNativeDriver: true }), { iterations: 3 });
    loop.start();
    return () => loop.stop();
  }, [beat]);
  return (
    <View style={{ width: 10, height: 10, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={{ position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: color, opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 2.6] }) }] }} />
      <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: color }} />
    </View>
  );
}
export const F = { r: 'Inter_400Regular', m: 'Inter_500Medium', s: 'Inter_600SemiBold', b: 'Inter_700Bold', x: 'Inter_800ExtraBold', q: 'AmiriQuran_400Regular', a: 'Amiri_400Regular', ab: 'Amiri_700Bold' };
export const NUM = { fontVariant: ['tabular-nums'] };

export function Screen({ title, sub, right, children, scroll = true, onBack, pad = true }) {
  const insets = useSafeAreaInsets();
  const Body = scroll ? ScrollView : View;
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        {onBack && (
          <Tap onPress={onBack} hitSlop={12} scaleTo={0.88} style={[s.backBtn, { width: 38, height: 38, borderRadius: 19, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }]}>
            <Feather name="chevron-left" size={22} color={C.text} />
          </Tap>
        )}
        <View style={{ flex: 1 }}>
          {!!title && <Text style={[s.title, onBack && { fontSize: 20 }]} numberOfLines={1}>{title}</Text>}
          {!!sub && <Text style={s.sub} numberOfLines={1}>{sub}</Text>}
        </View>
        {right}
      </View>
      <Body style={{ flex: 1 }} contentContainerStyle={scroll ? { paddingHorizontal: pad ? 16 : 0, paddingBottom: 150 } : undefined} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {children}
      </Body>
    </View>
  );
}

export function Card({ style, children, onPress, still }) {
  const ent = useEntrance();
  const p = usePress(0.985);
  if (onPress)
    return (
      <Pressable onPress={() => (p.tick(), onPress())} onPressIn={p.onPressIn} onPressOut={p.onPressOut}>
        <Animated.View style={[s.card, style, !still && ent, { transform: [...(still ? [] : ent.transform), { scale: p.scale }] }]}>{children}</Animated.View>
      </Pressable>
    );
  return <Animated.View style={[s.card, style, !still && ent]}>{children}</Animated.View>;
}

export const Label = ({ children, style }) => <Text style={[s.label, style]}>{children}</Text>;

export function Row({ icon, title, sub, right, onPress, danger, last, iconColor, iconBg }) {
  const inner = (
    <View style={[s.row, !last && s.rowLine]}>
      {!!icon && (
        <View style={[s.rowIcon, danger && { backgroundColor: C.dangerSoft }, iconBg && { backgroundColor: iconBg }]}>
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
    <Pressable onPress={() => (Haptics.selectionAsync().catch(() => {}), onPress())} android_ripple={{ color: C.primarySoft }} style={({ pressed }) => pressed && Platform.OS !== 'android' && { backgroundColor: C.card2, marginHorizontal: -16, paddingHorizontal: 16 }}>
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
  const p = usePress(0.97);
  const content = (
    <>
      {!!icon && <Feather name={icon} size={18} color={prim ? C.onPrimary : C.primary} style={{ marginRight: 8 }} />}
      <Text style={[s.btnTxt, { color: prim ? C.onPrimary : C.primary }]}>{title}</Text>
    </>
  );
  return (
    <Pressable onPress={onPress && (() => (p.tick(), onPress()))} onPressIn={p.onPressIn} onPressOut={p.onPressOut} disabled={disabled}>
      <Animated.View style={[{ borderRadius: 14, transform: [{ scale: p.scale }] }, prim && !disabled && SHADOW, disabled && { opacity: 0.45 }, style]}>
        {prim ? (
          <LinearGradient colors={['#24836A', '#1A5F4E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.btn}>
            {content}
          </LinearGradient>
        ) : (
          <View style={[s.btn, kind === 'ghost' ? { backgroundColor: 'transparent' } : { backgroundColor: C.card, borderWidth: 1, borderColor: C.line }]}>{content}</View>
        )}
      </Animated.View>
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
  const [w, setW] = useState(0);
  const idx = Math.max(0, options.findIndex((o) => o.key === value));
  const x = useRef(new Animated.Value(idx)).current;
  useEffect(() => {
    Animated.spring(x, { toValue: idx, useNativeDriver: true, speed: 18, bounciness: 4 }).start();
  }, [idx]);
  const itemW = w ? (w - 6) / options.length : 0;
  return (
    <View style={[s.seg, style]} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {itemW > 0 && <Animated.View pointerEvents="none" style={[s.segOn, { position: 'absolute', top: 3, bottom: 3, left: 3, width: itemW, borderRadius: 10, transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, itemW] }) }] }]} />}
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable key={String(o.key)} onPress={() => (Haptics.selectionAsync().catch(() => {}), onChange(o.key))} style={s.segItem}>
            <Text style={[s.segTxt, on && { color: C.primary, fontFamily: F.s }]} numberOfLines={1}>{o.label}</Text>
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
  backBtn: { marginLeft: -4, marginRight: 4 },
  title: { fontFamily: F.x, fontSize: 26, color: C.text, letterSpacing: -0.4 },
  sub: { fontFamily: F.m, fontSize: 13, color: C.sub, marginTop: 2 },
  card: { backgroundColor: C.card, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#EEEAE1', marginBottom: 12, ...SHADOW },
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
  segOn: { backgroundColor: C.card, ...Platform.select({ android: { elevation: 2 }, default: { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 5, shadowOffset: { width: 0, height: 1 } } }) },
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
