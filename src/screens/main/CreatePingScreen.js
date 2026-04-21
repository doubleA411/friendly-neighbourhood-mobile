// CreatePingScreen — real POST /pings with title + description + category + urgency + lat/lng.
import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, Pressable, ScrollView, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '../../components/icons';
import { HUDFrame, Btn, Eyebrow } from '../../components/hud';
import { createPing } from '../../services/api';
import useLocation from '../../utils/useLocation';
import { colors, fonts, spacing, URGENCY } from '../../theme';

const CATEGORIES = [
  'Medical Wait', 'Vehicle', 'Women Safety', 'Lost Child',
  'Shelter', 'Translation', 'Stray Rescue', 'Power/Water',
  'Night Walk', 'Other',
];

export default function CreatePingScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { coords, loading: locating, error: locErr } = useLocation();

  const [urgency, setUrgency] = useState('urgent');
  const [category, setCategory] = useState('Medical Wait');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSend() {
    if (!title.trim()) {
      Alert.alert('Need a headline', 'Short one-liner so responders see what you need at a glance.');
      return;
    }
    if (!coords) {
      Alert.alert('No location', 'Enable location to post a ping (responders need to know where to come).');
      return;
    }
    setLoading(true);
    try {
      await createPing({
        title: title.trim(),
        description: description.trim(),
        category,
        urgency,
        lat: coords.lat,
        lng: coords.lng,
      });
      navigation.goBack();
    } catch (err) {
      Alert.alert('Could not broadcast', err.response?.data?.error || 'Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} style={styles.closeBtn}>
          <Icon.close size={20} color={colors.fgMuted} />
        </Pressable>
        <Text style={styles.topTitle}>NEW PING</Text>
        <View style={{ width: 28 }} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={[styles.inner, { paddingBottom: insets.bottom + 120 }]}>
          <Eyebrow color={colors.fgDim}>URGENCY</Eyebrow>
          <View style={styles.urgencyGrid}>
            {['sos', 'urgent', 'nearby', 'casual'].map((k) => {
              const u = URGENCY[k];
              const active = urgency === k;
              return (
                <Pressable
                  key={k}
                  onPress={() => setUrgency(k)}
                  style={[
                    styles.urgencyCell,
                    { backgroundColor: active ? u.color + '22' : 'transparent', borderColor: active ? u.color : colors.line2 },
                  ]}
                >
                  <View style={[styles.dot, { backgroundColor: u.color }]} />
                  <Text style={[styles.urgencyLabel, { color: active ? u.color : colors.fgMuted }]}>{u.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <Eyebrow color={colors.fgDim} style={{ marginTop: spacing.lg }}>CATEGORY</Eyebrow>
          <View style={styles.catWrap}>
            {CATEGORIES.map((c) => {
              const active = category === c;
              return (
                <Pressable
                  key={c}
                  onPress={() => setCategory(c)}
                  style={[styles.catChip, { backgroundColor: active ? colors.crimson : 'transparent', borderColor: active ? colors.crimson : colors.line2 }]}
                >
                  <Text style={[styles.catText, { color: active ? '#fff' : colors.fgMuted }]}>{c}</Text>
                </Pressable>
              );
            })}
          </View>

          <Eyebrow color={colors.fgDim} style={{ marginTop: spacing.lg }}>HEADLINE</Eyebrow>
          <HUDFrame style={styles.titleFrame}>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="One-line summary · e.g. Need walk buddy on Peters Rd"
              placeholderTextColor={colors.fgDim}
              style={styles.titleInput}
              maxLength={120}
            />
            <Text style={styles.titleCount}>{title.length}/120</Text>
          </HUDFrame>

          <Eyebrow color={colors.fgDim} style={{ marginTop: spacing.lg }}>DETAILS</Eyebrow>
          <HUDFrame style={styles.descFrame}>
            <TextInput
              multiline
              value={description}
              onChangeText={setDescription}
              placeholder="Optional · add context for responders. PII auto-masked."
              placeholderTextColor={colors.fgDim}
              style={styles.descInput}
              maxLength={400}
            />
            <View style={styles.descFoot}>
              <Text style={styles.descFootText}>AI MODERATION · ACTIVE</Text>
              <Text style={styles.descFootText}>{description.length}/400</Text>
            </View>
          </HUDFrame>

          <Eyebrow color={colors.fgDim} style={{ marginTop: spacing.lg }}>LOCATION</Eyebrow>
          <HUDFrame style={styles.locFrame} color={locErr ? colors.amber + '55' : colors.jade + '55'}>
            {locating ? (
              <Text style={styles.locText}>LOCATING...</Text>
            ) : coords ? (
              <>
                <Text style={styles.locText}>
                  {coords.fallback ? '⚠ FALLBACK · CHENNAI CENTRE' : '✓ LOCKED · LIVE COORDS'}
                </Text>
                <Text style={styles.locCoord}>
                  {coords.lat.toFixed(4)}°N  {coords.lng.toFixed(4)}°E
                </Text>
              </>
            ) : (
              <Text style={[styles.locText, { color: colors.amber }]}>⚠ LOCATION DENIED</Text>
            )}
          </HUDFrame>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={[styles.footBar, { paddingBottom: insets.bottom + 12 }]}>
        <Btn kind="ghost" onPress={() => navigation.goBack()}>Cancel</Btn>
        <View style={{ flex: 1, marginLeft: 8 }}>
          <Btn full kind="primary" loading={loading} onPress={handleSend}
               icon={<Icon.pulse size={14} color="#fff" />}>
            Broadcast Ping
          </Btn>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg0 },
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.md, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: colors.line,
  },
  closeBtn: { padding: 4 },
  topTitle: { fontFamily: fonts.monoBold, fontSize: 11, color: colors.crimson, letterSpacing: 2.4 },
  inner: { padding: spacing.lg, gap: 6 },
  urgencyGrid: { flexDirection: 'row', gap: 6, marginTop: 8 },
  urgencyCell: { flex: 1, paddingVertical: 10, alignItems: 'center', gap: 4, borderWidth: 1 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  urgencyLabel: { fontFamily: fonts.monoBold, fontSize: 9, letterSpacing: 1.4 },
  catWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  catChip: { paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1 },
  catText: { fontFamily: fonts.mono, fontSize: 10, letterSpacing: 0.8 },
  titleFrame: { padding: 12, backgroundColor: colors.bg1, marginTop: 8 },
  titleInput: { color: colors.fg, fontFamily: fonts.sansMed, fontSize: 15, padding: 0 },
  titleCount: { fontFamily: fonts.mono, fontSize: 9, color: colors.fgDim, letterSpacing: 0.8, marginTop: 6, textAlign: 'right' },
  descFrame: { padding: 12, backgroundColor: colors.bg1, marginTop: 8 },
  descInput: { minHeight: 80, color: colors.fg, fontFamily: fonts.sans, fontSize: 13, lineHeight: 20, textAlignVertical: 'top' },
  descFoot: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  descFootText: { fontFamily: fonts.mono, fontSize: 9, color: colors.fgDim, letterSpacing: 0.8 },
  locFrame: { padding: 12, backgroundColor: colors.bg1, marginTop: 8 },
  locText: { fontFamily: fonts.monoBold, fontSize: 11, color: colors.jade, letterSpacing: 1.6 },
  locCoord: { fontFamily: fonts.mono, fontSize: 11, color: colors.fg, letterSpacing: 1, marginTop: 4 },
  footBar: {
    flexDirection: 'row', paddingHorizontal: spacing.md, paddingTop: 10,
    borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.bg0,
  },
});
