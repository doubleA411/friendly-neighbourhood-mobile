// OTPScreen — 6-digit OTP box grid. Crimson HUD frame. Verify via /auth/aadhaar/verify.
import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, KeyboardAvoidingView, Platform, Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusStrip, Eyebrow, HUDFrame, Btn } from '../../components/hud';
import { verifyAadhaar } from '../../services/api';
import useAuthStore from '../../store/useAuthStore';
import { colors, fonts, spacing } from '../../theme';

export default function OTPScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { aadhaar_number, transaction_id } = route.params;
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const login = useAuthStore((s) => s.login);

  async function handleVerify() {
    if (otp.length < 6) {
      setError('Enter the 6-digit OTP sent to your mobile.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const { data } = await verifyAadhaar(aadhaar_number, otp, transaction_id);
      await login(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Verification failed.');
    } finally {
      setLoading(false);
    }
  }

  const boxes = Array.from({ length: 6 }, (_, i) => otp[i] || '');

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusStrip district="VERIFY · UIDAI" radius="—" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.inner}>
          <Pressable onPress={() => navigation.goBack()} style={{ alignSelf: 'flex-start' }}>
            <Text style={styles.back}>← BACK</Text>
          </Pressable>

          <Eyebrow>// AWAITING_OTP</Eyebrow>
          <Text style={styles.title}>Enter</Text>
          <Text style={styles.titleItalic}>the code.</Text>
          <Text style={styles.subtitle}>Sent to your Aadhaar-registered mobile.</Text>

          <HUDFrame style={styles.grid} color={colors.crimson + '55'}>
            <Text style={styles.gridLabel}>ENTER 6-DIGIT OTP · UIDAI</Text>
            <View style={styles.boxRow}>
              {boxes.map((d, i) => (
                <View
                  key={i}
                  style={[
                    styles.box,
                    i === otp.length && styles.boxActive,
                  ]}
                >
                  <Text style={styles.boxChar}>{d || '·'}</Text>
                </View>
              ))}
            </View>
          </HUDFrame>

          <TextInput
            style={styles.hidden}
            keyboardType="numeric"
            maxLength={6}
            value={otp}
            onChangeText={setOtp}
            autoFocus
            caretHidden
          />

          {error ? <Text style={styles.error}>⚠  {error}</Text> : null}

          <View style={{ flex: 1 }} />

          <Btn full kind="primary" loading={loading} onPress={handleVerify}>
            Verify & Enter
          </Btn>
          <Text style={styles.foot}>// MOCK MODE · USE 123456</Text>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg0 },
  inner: { flex: 1, padding: spacing.lg, gap: 6, paddingBottom: spacing.xl },
  back: { fontFamily: fonts.monoBold, fontSize: 10, color: colors.fgMuted, letterSpacing: 2, marginBottom: spacing.md },
  title: { fontFamily: fonts.serif, fontSize: 42, color: colors.fg, lineHeight: 46, letterSpacing: -0.5 },
  titleItalic: { fontFamily: fonts.serifItalic, fontSize: 42, color: colors.crimson, lineHeight: 46, letterSpacing: -0.5 },
  subtitle: { fontFamily: fonts.sans, fontSize: 13, color: colors.fgMuted, marginTop: 6, marginBottom: spacing.md },
  grid: { padding: spacing.md, backgroundColor: colors.bg1 },
  gridLabel: { fontFamily: fonts.monoBold, fontSize: 9, color: colors.crimson, letterSpacing: 1.6, marginBottom: 10 },
  boxRow: { flexDirection: 'row', gap: 8, justifyContent: 'space-between' },
  box: {
    flex: 1,
    aspectRatio: 1,
    maxWidth: 52,
    borderWidth: 1,
    borderColor: colors.crimson + '55',
    backgroundColor: colors.crimson + '0D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: { borderColor: colors.crimson, backgroundColor: colors.crimson + '22' },
  boxChar: { fontFamily: fonts.monoBold, fontSize: 22, color: colors.fg },
  hidden: { position: 'absolute', opacity: 0, width: 1, height: 1 },
  error: { fontFamily: fonts.monoBold, fontSize: 11, color: colors.crimson, letterSpacing: 0.8, marginTop: 10 },
  foot: { fontFamily: fonts.mono, fontSize: 9, color: colors.fgDim, letterSpacing: 1.4, textAlign: 'center', marginTop: 8 },
});
