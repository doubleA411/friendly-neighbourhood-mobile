// TingleScreen — incoming ping notification overlay.
// Three expanding rings around HeroAvatar + serif italic title + accept/dismiss.
// Ported from new design/src/screens-tingle.jsx.

import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Pressable, Animated, Easing,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import HeroAvatar from '../../components/HeroAvatar';
import { UrgencyChip, Btn } from '../../components/hud';
import { acceptPing } from '../../services/api';
import { doublePulse } from '../../services/haptics';
import { colors, fonts, spacing, URGENCY } from '../../theme';

function PulseRing({ color, delay }) {
  const scale = useRef(new Animated.Value(0.85)).current;
  const opacity = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(scale, { toValue: 1.8, duration: 1800, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0, duration: 1800, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        ]),
        Animated.timing(scale, { toValue: 0.85, duration: 0, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.9, duration: 0, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return (
    <Animated.View
      style={[
        styles.ring,
        { borderColor: color, transform: [{ scale }], opacity },
      ]}
    />
  );
}

export default function TingleScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { ping } = route.params || {};
  const urgency = ping?.urgency || 'urgent';
  const u = URGENCY[urgency] || URGENCY.urgent;

  const bannerOpacity = useRef(new Animated.Value(0.5)).current;
  const acceptGlow    = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    doublePulse();
    Animated.loop(
      Animated.sequence([
        Animated.timing(bannerOpacity, { toValue: 1,   duration: 600, useNativeDriver: true }),
        Animated.timing(bannerOpacity, { toValue: 0.5, duration: 600, useNativeDriver: true }),
      ]),
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(acceptGlow, { toValue: 1,   duration: 800, useNativeDriver: true }),
        Animated.timing(acceptGlow, { toValue: 0.6, duration: 800, useNativeDriver: true }),
      ]),
    ).start();
  }, []);

  async function handleAccept() {
    if (!ping?.id) { navigation.goBack(); return; }
    try {
      await acceptPing(ping.id);
      navigation.replace('Chat', { ping_id: ping.id, is_requester: false, ping_title: ping.title });
    } catch {
      navigation.replace('PingDetail', { ping });
    }
  }

  if (!ping) {
    return (
      <View style={styles.container}>
        <Text style={styles.missing}>NO INCOMING PING</Text>
        <Pressable style={styles.dismissBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.dismissText}>DISMISS</Text>
        </Pressable>
      </View>
    );
  }

  const alias = ping.requester_alias || ping.alias || 'Anonymous';
  const dist = ping.distance_meters != null ? Math.round(ping.distance_meters) : ping.dist;
  const walkMin = dist ? Math.max(1, Math.round(dist / 80)) : null;

  return (
    <View style={[styles.container, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 16 }]}>
      <View style={[styles.glow, { backgroundColor: u.color + '22' }]} />

      <Animated.Text style={[styles.banner, { color: u.color, opacity: bannerOpacity }]}>
        ⌇ INCOMING · TINGLE ⌇
      </Animated.Text>

      <View style={styles.avatarWrap}>
        <PulseRing color={u.color} delay={0} />
        <PulseRing color={u.color} delay={600} />
        <PulseRing color={u.color} delay={1200} />
        <View style={styles.avatarInner}>
          <HeroAvatar size={80} color={u.color} alias={alias} />
        </View>
      </View>

      <View style={{ marginTop: spacing.md }}>
        <UrgencyChip level={urgency} showTamil />
      </View>

      <Text style={styles.title} numberOfLines={3}>{ping.title}</Text>

      <View style={styles.metaRow}>
        <Text style={styles.metaItem}>@{alias}</Text>
        {dist != null && <Text style={[styles.metaItem, { color: u.color }]}>{dist}m {ping.dir || ''}</Text>}
        {walkMin != null && <Text style={styles.metaItem}>{walkMin} min walk</Text>}
      </View>

      <View style={styles.ctaWrap}>
        <Animated.View style={{ opacity: acceptGlow, width: '100%' }}>
          <Pressable
            style={[styles.acceptBtn, { backgroundColor: u.color }]}
            onPress={handleAccept}
          >
            <Text style={styles.acceptText}>I'LL RESPOND</Text>
          </Pressable>
        </Animated.View>
        <Pressable style={styles.dismissBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.dismissText}>DISMISS — SOMEONE ELSE WILL</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(7,8,11,0.93)',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  glow: {
    position: 'absolute',
    top: -120, left: -40, right: -40, height: 320,
    borderRadius: 999, opacity: 0.85,
  },
  banner: {
    fontFamily: fonts.monoBold,
    fontSize: 11,
    letterSpacing: 2.6,
    marginBottom: spacing.sm,
  },
  avatarWrap: {
    width: 160, height: 160,
    alignItems: 'center', justifyContent: 'center',
    marginTop: spacing.sm,
  },
  ring: {
    position: 'absolute',
    width: 120, height: 120,
    borderRadius: 60,
    borderWidth: 2,
  },
  avatarInner: { width: 120, height: 120, alignItems: 'center', justifyContent: 'center' },
  title: {
    fontFamily: fonts.serifItalic,
    fontSize: 24, lineHeight: 30,
    color: colors.fg,
    textAlign: 'center',
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
  },
  metaRow: {
    flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  metaItem: { color: colors.fgMuted, fontFamily: fonts.mono, fontSize: 11, letterSpacing: 0.8 },
  ctaWrap: {
    marginTop: 'auto',
    width: '100%',
    gap: spacing.sm,
  },
  acceptBtn: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  acceptText: {
    color: colors.bg0,
    fontFamily: fonts.sansBlack,
    fontSize: 14,
    letterSpacing: 2.2,
  },
  dismissBtn: {
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.line2,
  },
  dismissText: {
    color: colors.fgMuted,
    fontFamily: fonts.monoBold,
    fontSize: 11,
    letterSpacing: 1.6,
  },
  missing: {
    color: colors.fgMuted,
    fontFamily: fonts.monoBold,
    fontSize: 12,
    letterSpacing: 2.2,
    marginTop: spacing.xxl,
    textAlign: 'center',
  },
});
