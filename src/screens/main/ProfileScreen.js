// ProfileScreen — hero dossier. Pulls full profile from GET /karma/me.
// Backend shape: { karma_xp, alias, helps_given, badges: [{key,name,desc,icon,earned}], events: [...] }.

import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import HeroAvatar from '../../components/HeroAvatar';
import { StatusStrip, HUDFrame, Eyebrow, Btn } from '../../components/hud';
import { Icon } from '../../components/icons';
import useAuthStore from '../../store/useAuthStore';
import { getKarma } from '../../services/api';
import { timeAgo } from '../../utils/timeAgo';
import { colors, fonts, spacing } from '../../theme';

const LEVELS = [
  { min: 0,     name: 'Recruit' },
  { min: 200,   name: 'Neighbour' },
  { min: 600,   name: 'Regular' },
  { min: 1200,  name: 'Vigilant' },
  { min: 2000,  name: 'Vigil-Prime' },
  { min: 3500,  name: 'Guardian' },
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { alias: storedAlias, karmaXP, setKarmaXP, logout } = useAuthStore();
  const [events, setEvents] = useState([]);
  const [badges, setBadges] = useState([]);
  const [helpsGiven, setHelpsGiven] = useState(0);
  const [apiAlias, setApiAlias] = useState(null);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const { data } = await getKarma();
      if (data?.karma_xp != null) setKarmaXP(data.karma_xp);
      if (data?.alias) setApiAlias(data.alias);
      setHelpsGiven(data?.helps_given ?? 0);
      setBadges(data?.badges || []);
      setEvents(data?.events || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not reach backend');
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const xp = karmaXP || 0;
  const tier = LEVELS.slice().reverse().find((l) => xp >= l.min) || LEVELS[0];
  const next = LEVELS.find((l) => l.min > xp);
  const levelIdx = LEVELS.indexOf(tier);
  const pct = next ? Math.min(100, Math.max(0, ((xp - tier.min) / (next.min - tier.min)) * 100)) : 100;

  const displayAlias = apiAlias || storedAlias || 'Hero';

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusStrip district="HERO DOSSIER · INTERNAL" />

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.crimson} />}
      >
        <View style={styles.heroWrap}>
          <HeroAvatar size={100} color={colors.crimson} alias={displayAlias} />
          <Text style={styles.verified}>YOU · AADHAAR-VERIFIED</Text>
          <Text style={styles.alias}>@{displayAlias}</Text>
        </View>

        <View style={styles.statsRow}>
          {[
            { lbl: 'LVL',   val: levelIdx + 1,    sub: tier.name,    c: colors.crimson },
            { lbl: 'HELPS', val: helpsGiven,      sub: 'logged',     c: colors.cobalt },
            { lbl: 'XP',    val: xp,              sub: 'karma',      c: colors.jade },
          ].map((s) => (
            <HUDFrame key={s.lbl} style={styles.statCard} color={s.c + '44'}>
              <Text style={styles.statLabel}>{s.lbl}</Text>
              <Text style={[styles.statValue, { color: s.c }]}>{s.val}</Text>
              <Text style={styles.statSub}>{s.sub}</Text>
            </HUDFrame>
          ))}
        </View>

        <View style={{ paddingHorizontal: spacing.md, marginTop: spacing.md }}>
          <HUDFrame style={styles.xpCard}>
            <View style={styles.xpTopRow}>
              <Text style={styles.xpLabel}>XP · {xp}</Text>
              <Text style={styles.xpLabel}>
                {next ? `NEXT: ${next.name.toUpperCase()} · ${next.min}` : 'MAX TIER'}
              </Text>
            </View>
            <View style={styles.xpTrack}>
              <View style={[styles.xpFill, { width: `${pct}%` }]} />
            </View>
            {error && (
              <Text style={styles.warnText}>⚠ {error}</Text>
            )}
          </HUDFrame>
        </View>

        <Eyebrow color={colors.fgDim} style={styles.sectionHead}>
          HERO GEAR · {badges.filter(b => b.earned).length}/{badges.length} EARNED
        </Eyebrow>
        <View style={styles.badgeGrid}>
          {badges.map((b) => {
            const IconComp = Icon[b.icon] || Icon.shield;
            const earnedColor = b.earned ? colors.crimson : colors.fgDim;
            return (
              <View key={b.key} style={[styles.badgeCell, !b.earned && styles.badgeCellDim]}>
                <View style={[styles.badgeIconWrap, { borderColor: earnedColor + '66', backgroundColor: earnedColor + '11' }]}>
                  <IconComp size={16} color={earnedColor} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.badgeName, !b.earned && { color: colors.fgDim }]}>{b.name}</Text>
                  <Text style={styles.badgeDesc}>{b.desc}</Text>
                </View>
              </View>
            );
          })}
        </View>

        <Eyebrow color={colors.fgDim} style={styles.sectionHead}>MISSION LOG · {events.length}</Eyebrow>
        <View style={{ paddingHorizontal: spacing.lg }}>
          {events.length === 0 ? (
            <Text style={styles.emptyLog}>No karma events yet. Accept a ping to start logging helps.</Text>
          ) : (
            events.slice(0, 20).map((e, i) => (
              <View key={i} style={styles.logRow}>
                <View style={[styles.logBar, { backgroundColor: e.xp_delta >= 0 ? colors.jade : colors.amber }]} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.logType}>{formatEvent(e.event_type)}</Text>
                  <Text style={styles.logMeta}>{timeAgo(e.created_at).toUpperCase()}</Text>
                </View>
                <Text style={[styles.logXP, { color: e.xp_delta >= 0 ? colors.crimson : colors.amber }]}>
                  {e.xp_delta >= 0 ? '+' : ''}{e.xp_delta} XP
                </Text>
              </View>
            ))
          )}
        </View>

        <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.xl }}>
          <Btn full kind="ghost" onPress={logout}>Sign out</Btn>
        </View>
      </ScrollView>
    </View>
  );
}

function formatEvent(type) {
  if (!type) return 'Karma event';
  return type.split('_').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg0 },
  scroll: { paddingBottom: 140 },
  heroWrap: { alignItems: 'center', paddingVertical: spacing.md, gap: 4 },
  verified: { fontFamily: fonts.mono, fontSize: 9, color: colors.fgDim, letterSpacing: 2.2, marginTop: 10 },
  alias: { fontFamily: fonts.serifItalic, fontSize: 30, color: colors.crimson, lineHeight: 34 },

  statsRow: { flexDirection: 'row', gap: 6, paddingHorizontal: spacing.md, marginTop: spacing.md },
  statCard: { flex: 1, padding: 10, backgroundColor: colors.bg1, alignItems: 'center' },
  statLabel: { fontFamily: fonts.mono, fontSize: 9, color: colors.fgDim, letterSpacing: 2 },
  statValue: { fontFamily: fonts.serifItalic, fontSize: 32, lineHeight: 34 },
  statSub: { fontFamily: fonts.mono, fontSize: 9, color: colors.fgMuted, letterSpacing: 1 },

  xpCard: { padding: 14, backgroundColor: colors.bg1 },
  xpTopRow: { flexDirection: 'row', justifyContent: 'space-between' },
  xpLabel: { fontFamily: fonts.mono, fontSize: 10, color: colors.fgMuted, letterSpacing: 1.2 },
  xpTrack: { height: 5, backgroundColor: colors.bg3, marginTop: 8 },
  xpFill: { height: 5, backgroundColor: colors.crimson },
  warnText: { fontFamily: fonts.mono, fontSize: 10, color: colors.amber, letterSpacing: 0.8, marginTop: 8 },

  sectionHead: { marginTop: spacing.lg, paddingHorizontal: spacing.lg },
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: spacing.md, marginTop: 8 },
  badgeCell: {
    flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10,
    backgroundColor: colors.bg1, borderWidth: 1, borderColor: colors.line2, width: '48.5%',
  },
  badgeCellDim: { opacity: 0.45 },
  badgeIconWrap: {
    width: 32, height: 32, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.crimson + '66', backgroundColor: colors.crimson + '11',
  },
  badgeName: { fontFamily: fonts.sansMed, fontSize: 11, color: colors.fg },
  badgeDesc: { fontFamily: fonts.mono, fontSize: 8, color: colors.fgMuted, letterSpacing: 0.8, marginTop: 1 },

  logRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.line,
  },
  logBar: { width: 5, height: 24, opacity: 0.7 },
  logType: { fontFamily: fonts.sans, fontSize: 12, color: colors.fg },
  logMeta: { fontFamily: fonts.mono, fontSize: 9, color: colors.fgDim, letterSpacing: 1, marginTop: 1 },
  logXP: { fontFamily: fonts.monoBold, fontSize: 11 },
  emptyLog: { fontFamily: fonts.mono, fontSize: 11, color: colors.fgDim, letterSpacing: 0.8, lineHeight: 16, paddingVertical: 12 },
});
