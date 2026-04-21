// FeedScreen — real backend feed. No mock fallback. Uses device location.
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View, Text, FlatList, StyleSheet, Pressable, RefreshControl, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StatusStrip, Eyebrow, SerifBigNumber, UrgencyChip, Tag } from '../../components/hud';
import HeroAvatar from '../../components/HeroAvatar';
import { getFeed } from '../../services/api';
import usePingsStore from '../../store/usePingsStore';
import useLocation from '../../utils/useLocation';
import { timeAgo } from '../../utils/timeAgo';
import { colors, fonts, spacing, URGENCY } from '../../theme';

const FILTERS = [
  { k: 'all',      label: 'ALL',      c: colors.fg },
  { k: 'critical', label: 'SOS',      c: colors.sos },
  { k: 'standard', label: 'NEARBY',   c: colors.nearby },
];

export default function FeedScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { coords, loading: locating, error: locErr } = useLocation();
  const { pings, setPings } = usePingsStore();
  const [filter, setFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  const fetchFeed = useCallback(async () => {
    if (!coords) return;
    setApiError(null);
    try {
      const { data } = await getFeed(coords.lat, coords.lng);
      setPings(data?.pings || []);
    } catch (err) {
      setApiError(err.response?.data?.error || 'Could not reach backend.');
    }
  }, [coords]);

  useEffect(() => {
    if (!coords) return;
    (async () => { await fetchFeed(); setLoading(false); })();
  }, [coords, fetchFeed]);

  // Refresh feed each time the tab comes back into focus so stale accepted pings disappear.
  const hasMounted = useRef(false);
  useFocusEffect(useCallback(() => {
    if (!hasMounted.current) { hasMounted.current = true; return; }
    if (coords) fetchFeed();
  }, [coords, fetchFeed]));

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchFeed();
    setRefreshing(false);
  };

  const list = filter === 'all' ? pings : pings.filter((p) => p.urgency === filter);

  const renderItem = ({ item, index }) => {
    const u = URGENCY[item.urgency] || URGENCY.nearby;
    const dist = item.distance_meters != null ? Math.round(item.distance_meters) : 0;
    const zone = dist > 0 && dist < 500 ? 'IMMEDIATE VICINITY' : 'IN RANGE';
    const alias = item.requester_alias || 'Anonymous';

    return (
      <Pressable
        onPress={() => navigation.navigate('PingDetail', { ping: item })}
        style={[styles.card, { borderLeftColor: u.color }]}
      >
        <Text style={styles.cardIdx}>#{String(index + 1).padStart(2, '0')}</Text>
        <View style={styles.cardTop}>
          <UrgencyChip level={item.urgency} />
          <Tag color={dist < 500 ? colors.crimson : colors.fgMuted}>{zone}</Tag>
        </View>
        <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
        <View style={styles.cardMeta}>
          <HeroAvatar size={20} color={u.color} alias={alias} ring={false} />
          <Text style={styles.cardMetaText}>@{alias}</Text>
          <Text style={styles.cardMetaDot}>·</Text>
          <Text style={[styles.cardMetaText, { color: u.color }]}>{dist}m</Text>
          <Text style={styles.cardMetaDot}>·</Text>
          <Text style={styles.cardMetaText}>{item.created_at ? timeAgo(item.created_at) : '—'}</Text>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusStrip district={locErr === 'permission_denied' ? 'GUINDY · FEED' : 'LIVE · FEED'} />

      <View style={styles.header}>
        <Eyebrow>// LIVE_FEED</Eyebrow>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
          <SerifBigNumber count={list.length} suffix="pings" />
          <Text style={styles.headerSub}>— within 2km</Text>
        </View>
        {locErr === 'permission_denied' && (
          <Text style={styles.locWarn}>⚠ location denied · showing Chennai centre</Text>
        )}
      </View>

      <View style={styles.filterRow}>
        {FILTERS.map((f) => {
          const active = filter === f.k;
          return (
            <Pressable
              key={f.k}
              onPress={() => setFilter(f.k)}
              style={[styles.filterPill, { backgroundColor: active ? f.c : 'transparent', borderColor: f.c + '88' }]}
            >
              <Text style={[styles.filterText, { color: active ? colors.bg0 : f.c }]}>{f.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {locating || loading ? (
        <View style={{ marginTop: 60, alignItems: 'center' }}>
          <ActivityIndicator color={colors.crimson} />
          <Text style={styles.small}>{locating ? 'LOCATING...' : 'FETCHING FEED...'}</Text>
        </View>
      ) : (
        <FlatList
          data={list}
          keyExtractor={(it) => it.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listPad}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.crimson} />}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              {apiError ? (
                <>
                  <Text style={styles.emptyTitle}>BACKEND UNREACHABLE</Text>
                  <Text style={styles.empty}>{apiError}</Text>
                  <Pressable style={styles.cta} onPress={onRefresh}>
                    <Text style={styles.ctaText}>RETRY →</Text>
                  </Pressable>
                </>
              ) : (
                <>
                  <Text style={styles.emptyTitle}>NO PINGS NEARBY</Text>
                  <Text style={styles.empty}>
                    Nothing in range right now. Post a ping or pull to refresh.
                  </Text>
                  <Pressable style={styles.cta} onPress={() => navigation.navigate('CreatePing')}>
                    <Text style={styles.ctaText}>POST A PING →</Text>
                  </Pressable>
                </>
              )}
            </View>
          }
        />
      )}

      <Pressable style={styles.fab} onPress={() => navigation.navigate('CreatePing')}>
        <Text style={styles.fabPlus}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg0 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: 6 },
  headerSub: { fontFamily: fonts.serifItalic, fontSize: 16, color: colors.fgMuted },
  locWarn: { fontFamily: fonts.mono, fontSize: 10, color: colors.amber, letterSpacing: 0.8, marginTop: 4 },
  filterRow: { flexDirection: 'row', gap: 6, paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  filterPill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 2, borderWidth: 1 },
  filterText: { fontFamily: fonts.monoBold, fontSize: 9, letterSpacing: 1.6 },
  listPad: { paddingHorizontal: spacing.md, paddingBottom: 120, flexGrow: 1 },
  card: {
    backgroundColor: colors.bg1,
    borderWidth: 1, borderColor: colors.line2,
    borderLeftWidth: 3,
    padding: 12, marginBottom: 8, position: 'relative',
  },
  cardIdx: { position: 'absolute', top: 8, right: 10, fontFamily: fonts.mono, fontSize: 9, color: colors.fgDim, letterSpacing: 1.4 },
  cardTop: { flexDirection: 'row', gap: 8, alignItems: 'center', marginBottom: 8 },
  cardTitle: { fontFamily: fonts.sansMed, fontSize: 13, color: colors.fg, lineHeight: 18, marginBottom: 8 },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardMetaText: { fontFamily: fonts.mono, fontSize: 10, color: colors.fgMuted, letterSpacing: 0.6 },
  cardMetaDot: { fontFamily: fonts.mono, fontSize: 10, color: colors.fgDim },
  emptyWrap: { alignItems: 'center', padding: spacing.xl, gap: 10 },
  emptyTitle: { fontFamily: fonts.monoBold, fontSize: 11, color: colors.fgDim, letterSpacing: 2.2 },
  empty: { fontFamily: fonts.sans, fontSize: 13, color: colors.fgMuted, textAlign: 'center', lineHeight: 18 },
  cta: { borderWidth: 1, borderColor: colors.crimson, paddingVertical: 10, paddingHorizontal: 14, marginTop: 10 },
  ctaText: { fontFamily: fonts.monoBold, fontSize: 11, color: colors.crimson, letterSpacing: 2 },
  small: { fontFamily: fonts.mono, fontSize: 10, color: colors.fgDim, letterSpacing: 2, marginTop: 10 },
  fab: {
    position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28,
    backgroundColor: colors.crimson, alignItems: 'center', justifyContent: 'center',
    shadowColor: colors.crimson, shadowOpacity: 0.6, shadowRadius: 12, shadowOffset: { width: 0, height: 0 }, elevation: 10,
  },
  fabPlus: { color: '#fff', fontSize: 28, lineHeight: 30, fontFamily: fonts.sansBlack },
});
