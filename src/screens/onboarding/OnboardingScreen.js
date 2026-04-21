// OnboardingScreen — intro before auth. Sets "onboarded" in SecureStore and hands off to Auth stack.
import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusStrip, Eyebrow, HUDFrame, Btn, Tag } from '../../components/hud';
import HeroAvatar from '../../components/HeroAvatar';
import { colors, fonts, spacing } from '../../theme';

export default function OnboardingScreen({ onDone }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusStrip district="ONBOARDING" radius="—" />
      <ScrollView contentContainerStyle={[styles.inner, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Eyebrow>// FRIENDLY_NEIGHBOURHOOD · CHENNAI · PHASE_01</Eyebrow>
        <Text style={styles.title}>
          The tingle <Text style={styles.titleAccent}>finds</Text> you
        </Text>
        <Text style={styles.titleMuted}>before the headline does.</Text>
        <Text style={styles.tamil}>அருகில் உள்ள உதவி. பெயரில்லாத ஹீரோக்கள்.</Text>

        <View style={{ alignItems: 'center', marginVertical: spacing.xl }}>
          <HeroAvatar size={120} color={colors.crimson} alias="Karunai-Guindy" />
        </View>

        <HUDFrame style={styles.card} color={colors.line2}>
          <Text style={styles.cardLine}>{'>'} NO NAME · NO PHOTO · NO GENDER</Text>
          <Text style={styles.cardLine}>{'>'} ALL USERS APPEAR AS HERO SILHOUETTES</Text>
          <Text style={styles.cardLine}>{'>'} VERIFIED ONCE. FACELESS FOREVER.</Text>
        </HUDFrame>

        <View style={{ marginTop: spacing.md, flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
          <Tag color={colors.jade}>AADHAAR · SHA-256</Tag>
          <Tag color={colors.cobalt}>2KM GEOFENCE</Tag>
          <Tag color={colors.amber}>ALIAS · 90-DAY ROLL</Tag>
        </View>

        <View style={{ height: spacing.xl }} />

        <Btn full kind="primary" onPress={onDone}>Begin Identity Verify</Btn>
        <Text style={styles.foot}>// IDENTITY LINKED INTERNALLY · NEVER SHOWN TO OTHERS</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg0 },
  inner: { padding: spacing.lg, gap: 6 },
  title: {
    fontFamily: fonts.serif,
    fontSize: 38,
    lineHeight: 42,
    color: colors.fg,
    fontStyle: 'italic',
    letterSpacing: -0.5,
    marginTop: 6,
  },
  titleAccent: { color: colors.crimson },
  titleMuted: {
    fontFamily: fonts.serifItalic,
    fontSize: 28,
    color: colors.fgMuted,
    lineHeight: 32,
  },
  tamil: {
    fontFamily: fonts.tamil,
    fontSize: 15,
    color: colors.fgMuted,
    marginTop: 8,
  },
  card: {
    padding: spacing.md,
    backgroundColor: colors.bg1,
    marginTop: spacing.md,
    gap: 6,
  },
  cardLine: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.fgMuted,
    letterSpacing: 0.8,
    lineHeight: 16,
  },
  foot: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.fgDim,
    letterSpacing: 1.4,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});
