// QRGenerateScreen — show a rotating proof code with HUD corner brackets.
// Ported from new design/src/screens-qr.jsx (generate stage).

import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn, Eyebrow } from '../../components/hud';
import { Icon } from '../../components/icons';
import { generateQR } from '../../services/api';
import { colors, fonts, spacing } from '../../theme';

export default function QRGenerateScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { ping_id } = route.params || {};
  const [code, setCode] = useState(null);
  const [tick, setTick] = useState(15);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { data } = await generateQR(ping_id);
        if (mounted) setCode(data.token || 'FN·' + (ping_id || 'R01') + '·' + short() + '·' + nowHHMM());
      } catch {
        if (mounted) setCode('FN·' + (ping_id || 'R01') + '·' + short() + '·' + nowHHMM());
      }
    })();
    return () => { mounted = false; };
  }, [ping_id]);

  useEffect(() => {
    const id = setInterval(() => {
      setTick((t) => (t <= 1 ? 15 : t - 1));
      if (tick === 1) setCode((c) => c ? c.replace(/·[^·]+$/, '·' + nowHHMM()) : c);
    }, 1000);
    return () => clearInterval(id);
  }, [tick]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} style={{ padding: 4 }}>
          <Icon.close size={20} color={colors.fgMuted} />
        </Pressable>
        <Text style={styles.topTitle}>QR HANDSHAKE</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.inner}>
        <Eyebrow color={colors.fgDim}>PROOF OF HELP · PHYSICAL VERIFY</Eyebrow>
        <Text style={styles.title}>Have them scan this</Text>
        <Text style={styles.titleItalic}>to close the ping.</Text>

        <View style={styles.qrWrap}>
          <QRMock size={200} />
          {['tl', 'tr', 'bl', 'br'].map((c) => (
            <View
              key={c}
              style={[
                styles.corner,
                c === 'tl' && { top: -7, left: -7, borderTopWidth: 2, borderLeftWidth: 2 },
                c === 'tr' && { top: -7, right: -7, borderTopWidth: 2, borderRightWidth: 2 },
                c === 'bl' && { bottom: -7, left: -7, borderBottomWidth: 2, borderLeftWidth: 2 },
                c === 'br' && { bottom: -7, right: -7, borderBottomWidth: 2, borderRightWidth: 2 },
              ]}
            />
          ))}
        </View>

        <Text style={styles.code}>
          CODE · <Text style={{ color: colors.crimson }}>{code || 'GENERATING...'}</Text>
        </Text>
        <Text style={styles.rotate}>ROTATES EVERY {String(tick).padStart(2, '0')}s</Text>

        <View style={{ flex: 1 }} />

        <Btn full kind="cobalt" onPress={() => navigation.replace('QRScan', { ping_id, token: code })}>
          I'll scan theirs instead
        </Btn>
        <Text style={styles.foot}>// BOTH AADHAAR HASHES MUST MATCH THIS CHANNEL</Text>
      </View>
    </View>
  );
}

// 21x21 pseudo-random matrix with proper corner finder squares.
function QRMock({ size = 200 }) {
  const n = 21;
  const cells = useMemo(() => {
    const out = [];
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const corner =
          (x < 7 && y < 7) || (x > n - 8 && y < 7) || (x < 7 && y > n - 8);
        const inner =
          (x > 1 && x < 5 && y > 1 && y < 5) ||
          (x > n - 6 && x < n - 2 && y > 1 && y < 5) ||
          (x > 1 && x < 5 && y > n - 6 && y < n - 2);
        const edge =
          ((x === 0 || x === 6 || y === 0 || y === 6) && x < 7 && y < 7) ||
          ((x === n - 1 || x === n - 7 || y === 0 || y === 6) && x > n - 8 && y < 7) ||
          ((x === 0 || x === 6 || y === n - 1 || y === n - 7) && x < 7 && y > n - 8);
        let on = false;
        if (corner) on = inner || edge;
        else on = ((x * 7 + y * 13 + x * y) % 5) < 2;
        if (on) out.push({ x, y });
      }
    }
    return out;
  }, []);
  const c = size / n;
  return (
    <Svg width={size} height={size} style={{ backgroundColor: '#fff' }}>
      {cells.map((p, i) => (
        <Rect key={i} x={p.x * c} y={p.y * c} width={c} height={c} fill="#000" />
      ))}
    </Svg>
  );
}

function nowHHMM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
function short() {
  return Math.random().toString(16).slice(2, 6).toUpperCase();
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg0 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  topTitle: { fontFamily: fonts.monoBold, fontSize: 11, color: colors.crimson, letterSpacing: 2.4 },
  inner: { flex: 1, paddingHorizontal: spacing.lg, paddingVertical: spacing.lg, alignItems: 'center' },
  title: { fontFamily: fonts.serif, fontSize: 28, color: colors.fg, lineHeight: 32, marginTop: 6, textAlign: 'center' },
  titleItalic: { fontFamily: fonts.serifItalic, fontSize: 28, color: colors.crimson, lineHeight: 32, textAlign: 'center' },
  qrWrap: {
    marginTop: spacing.xl,
    padding: 18,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.crimson,
    shadowColor: colors.crimson,
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
  },
  corner: {
    position: 'absolute',
    width: 14, height: 14,
    borderColor: colors.crimson,
  },
  code: {
    fontFamily: fonts.monoBold,
    fontSize: 11,
    color: colors.fg,
    letterSpacing: 1.4,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  rotate: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.fgDim,
    letterSpacing: 1.2,
    marginTop: 4,
  },
  foot: { fontFamily: fonts.mono, fontSize: 9, color: colors.fgDim, letterSpacing: 1.4, textAlign: 'center', marginTop: 10 },
});
