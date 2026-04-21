// PingDetailScreen — hero header, HUD readouts, route preview, witnesses, accept CTA.
// Ported from new design/src/screens-detail.jsx.

import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Alert } from 'react-native';
import Svg, { Line, Path, Circle, Text as SvgText } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import HeroAvatar from '../../components/HeroAvatar';
import { HUDFrame, Tag, UrgencyChip, Readout, Btn, Eyebrow } from '../../components/hud';
import { Icon } from '../../components/icons';
import { acceptPing, cancelPing } from '../../services/api';
import usePingsStore from '../../store/usePingsStore';
import { colors, fonts, spacing, URGENCY } from '../../theme';

export default function PingDetailScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { ping, is_requester } = route.params || {};
  const [loading, setLoading] = useState(false);
  const { removePing } = usePingsStore();

  if (!ping) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Text style={styles.empty}>NO PING</Text>
      </View>
    );
  }

  const urgency = ping.urgency || 'nearby';
  const u = URGENCY[urgency] || URGENCY.nearby;
  const alias = ping.requester_alias || ping.alias || 'Anonymous';
  const dist = ping.distance_meters != null ? Math.round(ping.distance_meters) : ping.dist || 0;
  const dir = ping.dir || 'NE';
  const walkMin = Math.max(1, Math.round(dist / 80));
  const loc = ping.loc || ping.location_label || 'CHENNAI';
  const tags = ping.tags || [ping.category].filter(Boolean);

  async function handleAccept() {
    setLoading(true);
    try {
      await acceptPing(ping.id);
      removePing(ping.id);
      navigation.replace('Chat', { ping_id: ping.id, is_requester: false, ping_title: ping.title });
    } catch (err) {
      Alert.alert('Could not accept', err.response?.data?.error || 'Try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel() {
    Alert.alert('Cancel ping?', 'This will remove the ping from the feed.', [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Cancel ping', style: 'destructive',
        onPress: async () => {
          setLoading(true);
          try {
            await cancelPing(ping.id);
            navigation.goBack();
          } catch (err) {
            Alert.alert('Could not cancel', err.response?.data?.error || 'Try again.');
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← BACK</Text>
        </Pressable>
        <Text style={styles.topDistrict}>{String(loc).toUpperCase()}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 120 }]}>
        {/* Hero row */}
        <View style={styles.heroRow}>
          <HeroAvatar size={60} color={u.color} alias={alias} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.heroAlias, { color: u.color }]}>@{alias}</Text>
            {ping.aliasTamil ? <Text style={styles.heroTamil}>{ping.aliasTamil}</Text> : null}
          </View>
          <UrgencyChip level={urgency} showTamil />
        </View>

        {/* Readout grid */}
        <HUDFrame style={styles.readoutCard} color={u.color + '44'}>
          <View style={styles.readoutRow}>
            <Readout label="DIST" value={`${dist}m`} color={u.color} />
            <Readout label="BEARING" value={dir} color={colors.fg} />
            <Readout label="ETA WALK" value={`${walkMin} min`} color={colors.fg} />
          </View>
          <View style={styles.divider} />
          <Readout label="LOCATION" value={loc} color={colors.fg} />
        </HUDFrame>

        {/* Category eyebrow */}
        <Eyebrow color={colors.fgDim} style={{ marginTop: spacing.md }}>
          CATEGORY · {String(ping.category || ping.type || 'HELP').toUpperCase()}
        </Eyebrow>

        {/* Title */}
        <Text style={styles.title}>{ping.title}</Text>

        {/* Body */}
        {ping.body || ping.description ? (
          <Text style={styles.body}>{ping.body || ping.description}</Text>
        ) : null}

        {/* Tags */}
        {tags.length > 0 && (
          <View style={styles.tagRow}>
            {tags.map((t) => <Tag key={t} color={colors.fgMuted}>#{t}</Tag>)}
          </View>
        )}

        {/* Route preview */}
        <HUDFrame style={styles.routeCard}>
          <Eyebrow color={colors.fgDim}>SUGGESTED ROUTE · {walkMin} MIN WALK</Eyebrow>
          <Svg viewBox="0 0 300 80" style={{ width: '100%', height: 60, marginTop: 8 }}>
            <Line x1={0} y1={40} x2={300} y2={40} stroke={colors.line2} strokeDasharray="2 4" />
            <Path
              d="M 20 50 Q 80 20 150 45 T 280 30"
              stroke={u.color}
              strokeWidth={2}
              fill="none"
              strokeDasharray="4 2"
            />
            <Circle cx={20} cy={50} r={6} fill={colors.cobalt} />
            <Circle cx={280} cy={30} r={7} fill={u.color} />
            <SvgText x={30} y={68} fontFamily="JetBrainsMono_400Regular" fontSize={8} fill={colors.fgDim}>YOU</SvgText>
            <SvgText x={255} y={22} fontFamily="JetBrainsMono_400Regular" fontSize={8} fill={u.color}>PING</SvgText>
          </Svg>
        </HUDFrame>

        {/* Witnesses */}
        <Eyebrow color={colors.fgDim} style={{ marginTop: spacing.md }}>
          OTHER HEROES VIEWING · 4
        </Eyebrow>
        <View style={styles.witnessRow}>
          {[
            { n: 'Echo',   c: colors.cobalt },
            { n: 'Nila',   c: colors.jade },
            { n: 'Rocket', c: colors.amber },
            { n: 'Agni',   c: colors.crimson },
          ].map((w, i) => (
            <View key={w.n} style={{ marginLeft: i === 0 ? 0 : -8 }}>
              <HeroAvatar size={24} color={w.c} alias={w.n} ring={false} />
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Sticky CTA */}
      <View style={[styles.ctaBar, { paddingBottom: insets.bottom + 12 }]}>
        <Btn kind="ghost" onPress={() => navigation.goBack()}>Back</Btn>
        <View style={{ flex: 1, marginLeft: 8 }}>
          {is_requester ? (
            <Btn
              full
              kind="ghost"
              loading={loading}
              onPress={handleCancel}
              disabled={ping.status !== 'open'}
            >
              {ping.status === 'open' ? 'Cancel Ping' : ping.status?.toUpperCase()}
            </Btn>
          ) : (
            <Btn
              full
              kind="primary"
              loading={loading}
              onPress={handleAccept}
              icon={<Icon.bolt size={14} color="#fff" />}
            >
              I'm On My Way
            </Btn>
          )}
        </View>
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
  back: { fontFamily: fonts.monoBold, fontSize: 10, color: colors.fgMuted, letterSpacing: 2 },
  topDistrict: { fontFamily: fonts.monoBold, fontSize: 10, color: colors.fg, letterSpacing: 1.8 },
  scroll: { padding: spacing.md, gap: 6 },
  heroRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  heroAlias: { fontFamily: fonts.serifItalic, fontSize: 22, letterSpacing: 0.2 },
  heroTamil: { fontFamily: fonts.tamil, fontSize: 12, color: colors.fgMuted, marginTop: 2 },
  readoutCard: { padding: 12, backgroundColor: colors.bg1 },
  readoutRow: { flexDirection: 'row', justifyContent: 'space-between' },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: 10 },
  title: { fontFamily: fonts.sansSemi, fontSize: 20, color: colors.fg, lineHeight: 26, marginTop: 8 },
  body: { fontFamily: fonts.sans, fontSize: 14, color: colors.fgMuted, lineHeight: 22, marginTop: 8 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  routeCard: { padding: 12, backgroundColor: colors.bg1, marginTop: spacing.md },
  witnessRow: { flexDirection: 'row', marginTop: 8, alignItems: 'center' },
  ctaBar: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.bg0,
  },
  empty: { fontFamily: fonts.mono, fontSize: 12, color: colors.fgMuted, letterSpacing: 1.4, textAlign: 'center', marginTop: 60 },
});
