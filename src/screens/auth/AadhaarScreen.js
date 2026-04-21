// AadhaarScreen — step 1 of identity verify. HUD frame around Aadhaar input.
import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, KeyboardAvoidingView, Platform, Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusStrip, Eyebrow, HUDFrame, Btn, Tag } from '../../components/hud';
import { initAadhaar } from '../../services/api';
import { colors, fonts, spacing } from '../../theme';

export default function AadhaarScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [aadhaar, setAadhaar] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleContinue() {
    if (!/^\d{12}$/.test(aadhaar)) {
      setError('Enter a valid 12-digit Aadhaar number.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const { data } = await initAadhaar(aadhaar);
      navigation.navigate('OTP', { aadhaar_number: aadhaar, transaction_id: data.transaction_id });
    } catch (err) {
      setError(err.response?.data?.error || 'Could not connect.');
    } finally {
      setLoading(false);
    }
  }

  const formatted = aadhaar.replace(/(\d{4})/g, '$1 ').trim();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusStrip district="ONBOARDING · IDENTITY" radius="—" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.inner}>
          <Eyebrow>// PHASE_01 · IDENTITY_VERIFY</Eyebrow>
          <Text style={styles.title}>Verified once.</Text>
          <Text style={styles.titleMuted}>Faceless forever.</Text>
          <Text style={styles.tamil}>ஒருமுறை சரிபார்க்கப்பட்டவர். எப்போதும் அநாமதேய.</Text>

          <HUDFrame style={styles.card} color={colors.line2}>
            <Text style={styles.cardLabel}>AADHAAR e-KYC · DIGIO</Text>
            <TextInput
              style={styles.input}
              placeholder="XXXX XXXX XXXX"
              placeholderTextColor={colors.fgDim}
              keyboardType="numeric"
              maxLength={12}
              value={aadhaar}
              onChangeText={setAadhaar}
              autoFocus
            />
            {formatted ? <Text style={styles.preview}>→ {formatted}</Text> : null}
            <View style={styles.cardRow}>
              <Tag color={colors.jade}>HASH-ENCRYPTED</Tag>
              <Text style={styles.cardMeta}>SHA-256 · no plaintext stored</Text>
            </View>
          </HUDFrame>

          {error ? <Text style={styles.error}>⚠  {error}</Text> : null}

          <View style={{ flex: 1 }} />

          <Btn full kind="primary" loading={loading} onPress={handleContinue}>
            Send OTP
          </Btn>
          <Pressable style={styles.altBtn} onPress={() => navigation.navigate('Phone')}>
            <Text style={styles.altText}>USE PHONE NUMBER INSTEAD →</Text>
          </Pressable>
          <Text style={styles.foot}>// IDENTITY LINKED INTERNALLY · NEVER SHOWN TO OTHERS</Text>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg0 },
  inner: { flex: 1, padding: spacing.lg, gap: 6, paddingBottom: spacing.xl },
  title: { fontFamily: fonts.serif, fontSize: 34, color: colors.fg, lineHeight: 36, letterSpacing: -0.5, marginTop: 6 },
  titleMuted: { fontFamily: fonts.serifItalic, fontSize: 28, color: colors.fgMuted, lineHeight: 32 },
  tamil: { fontFamily: fonts.tamil, fontSize: 14, color: colors.fgDim, marginTop: 4, marginBottom: spacing.md },
  card: { padding: spacing.md, backgroundColor: colors.bg1, marginTop: spacing.md },
  cardLabel: { fontFamily: fonts.mono, fontSize: 9, color: colors.fgDim, letterSpacing: 1.6, marginBottom: 10 },
  input: {
    fontFamily: fonts.mono,
    fontSize: 20,
    color: colors.fg,
    letterSpacing: 3,
    paddingVertical: 6,
  },
  preview: { fontFamily: fonts.monoBold, fontSize: 11, color: colors.cobalt, letterSpacing: 1.4, marginTop: 2 },
  cardRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10,
  },
  cardMeta: { fontFamily: fonts.mono, fontSize: 9, color: colors.fgDim, letterSpacing: 0.6 },
  error: { fontFamily: fonts.monoBold, fontSize: 11, color: colors.crimson, letterSpacing: 0.8, marginTop: 10 },
  altBtn: { padding: 10, alignItems: 'center', marginTop: 6 },
  altText: { fontFamily: fonts.monoBold, fontSize: 10, color: colors.fgMuted, letterSpacing: 2 },
  foot: {
    fontFamily: fonts.mono, fontSize: 9, color: colors.fgDim, letterSpacing: 1.4,
    textAlign: 'center', marginTop: 8,
  },
});
