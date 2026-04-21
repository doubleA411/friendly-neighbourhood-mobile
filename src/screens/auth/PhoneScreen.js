// PhoneScreen — alternate auth path via phone OTP.
import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, KeyboardAvoidingView, Platform, Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusStrip, Eyebrow, HUDFrame, Btn, Tag } from '../../components/hud';
import api from '../../services/api';
import { colors, fonts, spacing } from '../../theme';

export default function PhoneScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [phone, setPhone] = useState('+91');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleContinue() {
    if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
      setError('Enter a number with country code (e.g. +919876543210).');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/phone/init', { phone });
      navigation.navigate('PhoneOTP', { phone, session_info: data.session_info });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusStrip district="ONBOARDING · PHONE" radius="—" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.inner}>
          <Pressable onPress={() => navigation.goBack()} style={{ alignSelf: 'flex-start' }}>
            <Text style={styles.back}>← USE AADHAAR</Text>
          </Pressable>

          <Eyebrow>// PHASE_01 · PHONE_VERIFY</Eyebrow>
          <Text style={styles.title}>Anonymous</Text>
          <Text style={styles.titleItalic}>by number.</Text>
          <Text style={styles.tamil}>அநாமதேய எண் சரிபார்ப்பு.</Text>

          <HUDFrame style={styles.card}>
            <Text style={styles.cardLabel}>PHONE · FIREBASE SMS</Text>
            <TextInput
              style={styles.input}
              placeholder="+91 9876543210"
              placeholderTextColor={colors.fgDim}
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
              autoFocus
            />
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
          <Text style={styles.foot}>// IDENTITY LINKED INTERNALLY · NEVER SHOWN</Text>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg0 },
  inner: { flex: 1, padding: spacing.lg, gap: 6, paddingBottom: spacing.xl },
  back: { fontFamily: fonts.monoBold, fontSize: 10, color: colors.fgMuted, letterSpacing: 2, marginBottom: spacing.md },
  title: { fontFamily: fonts.serif, fontSize: 34, color: colors.fg, lineHeight: 36 },
  titleItalic: { fontFamily: fonts.serifItalic, fontSize: 28, color: colors.fgMuted, lineHeight: 32 },
  tamil: { fontFamily: fonts.tamil, fontSize: 14, color: colors.fgDim, marginTop: 4, marginBottom: spacing.md },
  card: { padding: spacing.md, backgroundColor: colors.bg1, marginTop: spacing.md },
  cardLabel: { fontFamily: fonts.mono, fontSize: 9, color: colors.fgDim, letterSpacing: 1.6, marginBottom: 10 },
  input: { fontFamily: fonts.mono, fontSize: 20, color: colors.fg, letterSpacing: 2 },
  cardRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  cardMeta: { fontFamily: fonts.mono, fontSize: 9, color: colors.fgDim, letterSpacing: 0.6 },
  error: { fontFamily: fonts.monoBold, fontSize: 11, color: colors.crimson, letterSpacing: 0.8, marginTop: 10 },
  foot: { fontFamily: fonts.mono, fontSize: 9, color: colors.fgDim, letterSpacing: 1.4, textAlign: 'center', marginTop: 8 },
});
