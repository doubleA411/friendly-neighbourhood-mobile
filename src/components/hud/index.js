// HUD atoms — React Native ports of new design/src/atoms.jsx
// HUDFrame, Tag, UrgencyChip, Btn, Readout, StatusStrip, Eyebrow, SerifBigNumber, KeyValue, Screen

import React from 'react';
import {
  View, Text, Pressable, StyleSheet, ActivityIndicator,
} from 'react-native';
import { colors, fonts, spacing, URGENCY } from '../../theme';

// ── HUDFrame: panel with 4 corner brackets in crimson ─────────────────
export function HUDFrame({ children, style, color = colors.line2, bracketColor = colors.crimson }) {
  return (
    <View style={[hudStyles.frame, { borderColor: color }, style]}>
      {children}
      {['tl', 'tr', 'bl', 'br'].map((c) => (
        <View
          key={c}
          pointerEvents="none"
          style={[
            hudStyles.bracket,
            { borderColor: bracketColor },
            c === 'tl' && { top: -1, left: -1, borderTopWidth: 1, borderLeftWidth: 1 },
            c === 'tr' && { top: -1, right: -1, borderTopWidth: 1, borderRightWidth: 1 },
            c === 'bl' && { bottom: -1, left: -1, borderBottomWidth: 1, borderLeftWidth: 1 },
            c === 'br' && { bottom: -1, right: -1, borderBottomWidth: 1, borderRightWidth: 1 },
          ]}
        />
      ))}
    </View>
  );
}

const hudStyles = StyleSheet.create({
  frame: { borderWidth: 1, position: 'relative' },
  bracket: { position: 'absolute', width: 8, height: 8 },
});

// ── Tag: small uppercase mono chip ────────────────────────────────────
export function Tag({ children, color = colors.fgMuted, bg, style }) {
  return (
    <View
      style={[
        tagStyles.tag,
        { borderColor: color + '33', backgroundColor: bg ?? color + '14' },
        style,
      ]}
    >
      <Text style={[tagStyles.text, { color }]}>{children}</Text>
    </View>
  );
}

const tagStyles = StyleSheet.create({
  tag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontFamily: fonts.monoBold,
    fontSize: 9,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
});

// ── UrgencyChip: color dot + mono label (+ optional tamil) ────────────
export function UrgencyChip({ level = 'nearby', showTamil = false, filled = false }) {
  const u = URGENCY[level] || URGENCY.nearby;
  return (
    <View
      style={[
        chipStyles.chip,
        {
          backgroundColor: filled ? u.color : u.color + '1A',
          borderColor: u.color + '55',
        },
      ]}
    >
      <View style={[chipStyles.dot, { backgroundColor: filled ? colors.bg0 : u.color }]} />
      <Text style={[chipStyles.label, { color: filled ? colors.bg0 : u.color }]}>{u.label}</Text>
      {showTamil && (
        <Text style={[chipStyles.tamil, { color: filled ? colors.bg0 : u.color }]}>{u.tamil}</Text>
      )}
    </View>
  );
}

const chipStyles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 2,
    borderWidth: 1,
    alignSelf: 'flex-start',
    gap: 6,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  label: {
    fontFamily: fonts.monoBold,
    fontSize: 10,
    letterSpacing: 1.4,
  },
  tamil: {
    fontFamily: fonts.tamil,
    fontSize: 9,
    opacity: 0.85,
  },
});

// ── Btn: primary / ghost / outline / cobalt / jade variants ───────────
export function Btn({ children, kind = 'primary', full, icon, onPress, disabled, loading, style, textStyle }) {
  const variants = {
    primary: { bg: colors.crimson, fg: '#fff', border: colors.crimson },
    ghost:   { bg: 'transparent',  fg: colors.fg, border: colors.line2 },
    outline: { bg: 'transparent',  fg: colors.crimson, border: colors.crimson },
    cobalt:  { bg: colors.cobalt,  fg: '#fff', border: colors.cobalt },
    jade:    { bg: colors.jade,    fg: '#00241B', border: colors.jade },
  };
  const v = variants[kind] || variants.primary;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        btnStyles.btn,
        {
          backgroundColor: v.bg,
          borderColor: v.border,
          opacity: disabled ? 0.4 : pressed ? 0.8 : 1,
          alignSelf: full ? 'stretch' : 'flex-start',
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <>
          {icon ? <View style={{ marginRight: 8 }}>{icon}</View> : null}
          <Text style={[btnStyles.text, { color: v.fg }, textStyle]}>{children}</Text>
        </>
      )}
    </Pressable>
  );
}

const btnStyles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderRadius: 2,
  },
  text: {
    fontFamily: fonts.monoBold,
    fontSize: 12,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  },
});

// ── Readout: label over value (HUD key-value) ────────────────────────
export function Readout({ label, value, color = colors.fg, style }) {
  return (
    <View style={[readoutStyles.wrap, style]}>
      <Text style={readoutStyles.label}>{label}</Text>
      <Text style={[readoutStyles.value, { color }]}>{value}</Text>
    </View>
  );
}

const readoutStyles = StyleSheet.create({
  wrap: { gap: 2 },
  label: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.fgDim,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  value: {
    fontFamily: fonts.monoBold,
    fontSize: 13,
  },
});

// ── KeyValue (alias of Readout for legacy) ──────────────────────────
export const KeyValue = Readout;

// ── StatusStrip: top HUD bar with district, coords, radius ───────────
export function StatusStrip({ district = 'GUINDY', coords = '13.0827°N 80.2707°E', radius = '2.0 km' }) {
  return (
    <View style={stripStyles.strip}>
      <View style={stripStyles.leftWrap}>
        <View style={stripStyles.blip} />
        <Text style={stripStyles.text}>FNSM · {district}</Text>
      </View>
      <Text style={stripStyles.text}>{coords}</Text>
      <Text style={stripStyles.text}>R={radius}</Text>
    </View>
  );
}

const stripStyles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: 'rgba(255,46,77,0.03)',
  },
  leftWrap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  blip: {
    width: 6, height: 6, borderRadius: 3, backgroundColor: colors.crimson,
    shadowColor: colors.crimson, shadowOpacity: 0.8, shadowRadius: 3,
  },
  text: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.fgMuted,
    letterSpacing: 0.6,
  },
});

// ── Eyebrow: the "// TAG_LABEL" mono prefix above headings ──────────
export function Eyebrow({ children, color = colors.crimson, style }) {
  return (
    <Text style={[eyebrowStyles.text, { color }, style]}>{children}</Text>
  );
}

const eyebrowStyles = StyleSheet.create({
  text: {
    fontFamily: fonts.monoBold,
    fontSize: 10,
    letterSpacing: 2.2,
  },
});

// ── SerifBigNumber: italic serif display number + subtitle ──────────
export function SerifBigNumber({ count, suffix, color = colors.fg, suffixColor = colors.fgMuted, style }) {
  return (
    <View style={[serifStyles.row, style]}>
      <Text style={[serifStyles.number, { color }]}>{count}</Text>
      {suffix ? <Text style={[serifStyles.suffix, { color: suffixColor }]}> {suffix}</Text> : null}
    </View>
  );
}

const serifStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'baseline' },
  number: {
    fontFamily: fonts.serifItalic,
    fontSize: 32,
    lineHeight: 34,
  },
  suffix: {
    fontFamily: fonts.mono,
    fontSize: 13,
    letterSpacing: 0.6,
  },
});
