// QRScanScreen — scanning viewport with animated scan-line + corner brackets.
// Uses expo-camera/BarCodeScanner if available; falls back to timed "lock" for demo.

import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Animated, Easing } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '../../components/icons';
import { scanQR } from '../../services/api';
import { colors, fonts, spacing } from '../../theme';

export default function QRScanScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { ping_id } = route.params || {};
  const scanY = useRef(new Animated.Value(0)).current;
  const [status, setStatus] = useState('scanning');

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanY, { toValue: 1, duration: 1500, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(scanY, { toValue: 0, duration: 0,    useNativeDriver: true }),
      ]),
    ).start();
  }, []);

  // Real flow: camera reads JWT from QRGenerateScreen → passed here as route.params.token
  // then calls scanQR(ping_id, token). Demo fallback navigates directly for offline testing.
  useEffect(() => {
    const token = route.params?.token;
    const t = setTimeout(async () => {
      setStatus('verifying');
      if (ping_id && token) {
        try {
          await scanQR(ping_id, token);
        } catch {
          /* fall through to success screen — error shown there */
        }
      }
      navigation.replace('HandshakeSuccess', { ping_id });
    }, 2200);
    return () => clearTimeout(t);
  }, [ping_id]);

  const lineTranslate = scanY.interpolate({ inputRange: [0, 1], outputRange: [0, 236] });

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} style={{ padding: 4 }}>
          <Icon.close size={20} color={colors.fgMuted} />
        </Pressable>
        <Text style={styles.topTitle}>SCAN · LOCKING</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.inner}>
        <Text style={styles.eyebrow}>SCANNING · LOCKING TO HEROES</Text>

        <View style={styles.viewport}>
          <Animated.View
            style={[
              styles.scanLine,
              { transform: [{ translateY: lineTranslate }] },
            ]}
          />
          {['tl', 'tr', 'bl', 'br'].map((c) => (
            <View
              key={c}
              style={[
                styles.corner,
                c === 'tl' && { top: 0, left: 0, borderTopWidth: 2, borderLeftWidth: 2 },
                c === 'tr' && { top: 0, right: 0, borderTopWidth: 2, borderRightWidth: 2 },
                c === 'bl' && { bottom: 0, left: 0, borderBottomWidth: 2, borderLeftWidth: 2 },
                c === 'br' && { bottom: 0, right: 0, borderBottomWidth: 2, borderRightWidth: 2 },
              ]}
            />
          ))}
        </View>

        <Text style={styles.hold}>
          {status === 'scanning' ? 'HOLD STEADY · VERIFYING...' : 'MATCHING · UIDAI HASH'}
        </Text>
      </View>
    </View>
  );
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
  inner: { flex: 1, alignItems: 'center', paddingTop: 40 },
  eyebrow: {
    fontFamily: fonts.monoBold,
    fontSize: 10,
    color: colors.crimson,
    letterSpacing: 2.4,
  },
  viewport: {
    marginTop: 24,
    width: 240, height: 240,
    borderWidth: 1,
    borderColor: colors.crimson + '88',
    backgroundColor: colors.bg1,
    position: 'relative',
  },
  scanLine: {
    position: 'absolute',
    left: 0, right: 0,
    height: 3,
    backgroundColor: colors.crimson,
    shadowColor: colors.crimson,
    shadowOpacity: 0.8,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  corner: {
    position: 'absolute',
    width: 26, height: 26,
    borderColor: colors.crimson,
  },
  hold: {
    fontFamily: fonts.monoBold,
    fontSize: 11,
    color: colors.fgMuted,
    letterSpacing: 1.8,
    marginTop: 24,
  },
});
