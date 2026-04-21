// HandshakeSuccessScreen — reads real karma_xp from GET /karma/me after QR match.

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HUDFrame, Btn, Readout } from '../../components/hud';
import { successPulse } from '../../services/haptics';
import { getKarma } from '../../services/api';
import useAuthStore from '../../store/useAuthStore';
import { colors, fonts, spacing } from '../../theme';

export default function HandshakeSuccessScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const setKarmaXP = useAuthStore((s) => s.setKarmaXP);
  const prevXP = useAuthStore((s) => s.karmaXP) || 0;

  const [xp, setXp] = useState(prevXP);
  const [delta, setDelta] = useState(null);

  useEffect(() => {
    successPulse();
    (async () => {
      try {
        const { data } = await getKarma();
        if (data?.karma_xp != null) {
          setXp(data.karma_xp);
          setKarmaXP(data.karma_xp);
          setDelta(data.karma_xp - prevXP);
        }
      } catch {
        /* still show confirmation screen */
      }
    })();
  }, []);

  const pct = Math.min(100, Math.max(0, ((xp % 1000) / 1000) * 100));
  const nextMilestone = Math.ceil((xp + 1) / 1000) * 1000;

  return (
    <View style={[styles.container, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 16 }]}>
      <Text style={styles.eyebrow}>✓ MATCH CONFIRMED</Text>
      <Text style={styles.title}>Help logged.</Text>
      {delta != null && delta > 0 && (
        <Text style={styles.titleAccent}>Karma +{delta}</Text>
      )}
      <Text style={styles.tamil}>நன்றி, உதவியாளரே.</Text>

      <HUDFrame style={styles.xpCard}>
        <View style={styles.xpTopRow}>
          <Text style={styles.xpLabel}>TOTAL XP</Text>
          <Text style={styles.xpLabel}>
            {xp} → <Text style={{ color: colors.crimson }}>{nextMilestone}</Text>
          </Text>
        </View>
        <View style={styles.xpTrack}>
          <View style={[styles.xpFill, { width: `${pct}%` }]} />
        </View>
        <View style={styles.readRow}>
          <Readout label="KARMA" value={`${xp} XP`} color={colors.jade} />
          <Readout label="TIER BAR" value={`${pct.toFixed(0)}%`} color={colors.amber} />
        </View>
      </HUDFrame>

      <View style={{ flex: 1 }} />

      <Btn full kind="primary" onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Tabs' }] })}>
        Return to Pulse
      </Btn>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg0, paddingHorizontal: spacing.lg, alignItems: 'center' },
  eyebrow: { fontFamily: fonts.monoBold, fontSize: 10, color: colors.jade, letterSpacing: 2.4 },
  title: { fontFamily: fonts.serifItalic, fontSize: 38, color: colors.fg, lineHeight: 42, marginTop: 14, letterSpacing: -0.4 },
  titleAccent: { fontFamily: fonts.serifItalic, fontSize: 38, color: colors.crimson, lineHeight: 42, letterSpacing: -0.4 },
  tamil: { fontFamily: fonts.tamil, fontSize: 14, color: colors.fgMuted, marginTop: 10 },

  xpCard: { width: '100%', padding: 16, backgroundColor: colors.bg1, marginTop: 28 },
  xpTopRow: { flexDirection: 'row', justifyContent: 'space-between' },
  xpLabel: { fontFamily: fonts.mono, fontSize: 10, color: colors.fgMuted, letterSpacing: 1.4 },
  xpTrack: { height: 6, backgroundColor: colors.bg3, marginTop: 10 },
  xpFill: { height: 6, backgroundColor: colors.crimson, shadowColor: colors.crimson, shadowOpacity: 0.6, shadowRadius: 6, shadowOffset: { width: 0, height: 0 } },
  readRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
});
