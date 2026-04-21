import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, SectionList, StyleSheet, Pressable, RefreshControl, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StatusStrip, Eyebrow, UrgencyChip, Tag } from '../../components/hud';
import { getMyPings, getRespondingPings } from '../../services/api';
import { timeAgo } from '../../utils/timeAgo';
import { colors, fonts, spacing, URGENCY } from '../../theme';

export default function MyRequestsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [myPings, setMyPings] = useState([]);
  const [responding, setResponding] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [mine, active] = await Promise.all([getMyPings(), getRespondingPings()]);
      setMyPings(mine.data?.pings || []);
      setResponding(active.data?.pings || []);
    } catch {
      // leave existing state on error
    }
  }, []);

  useEffect(() => {
    (async () => { await load(); setLoading(false); })();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const sections = [
    ...(responding.length > 0 ? [{ key: 'active', title: `ACTIVE RESPONSES · ${responding.length}`, data: responding }] : []),
    { key: 'mine', title: `YOUR PINGS · ${myPings.length}`, data: myPings },
  ];

  const renderItem = ({ item, section }) => {
    const isActive = section.key === 'active';
    const u = URGENCY[item.urgency] || URGENCY.nearby;
    return (
      <Pressable
        onPress={() =>
          isActive
            ? navigation.navigate('Chat', { ping_id: item.id, is_requester: false, ping_title: item.title })
            : navigation.navigate('PingDetail', { ping: item, is_requester: true })
        }
        style={[styles.card, { borderLeftColor: isActive ? colors.cobalt : u.color }]}
      >
        <View style={styles.cardTop}>
          <UrgencyChip level={item.urgency} />
          {isActive ? (
            <Tag color={colors.cobalt}>RESPONDING</Tag>
          ) : (
            <Tag color={item.status === 'open' ? colors.amber : colors.jade}>
              {(item.status || 'open').toUpperCase()}
            </Tag>
          )}
        </View>
        <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
        <View style={styles.cardMeta}>
          {isActive && item.requester_alias ? (
            <Text style={styles.cardMetaText}>by @{item.requester_alias} · </Text>
          ) : null}
          <Text style={styles.cardMetaText}>
            {item.created_at ? timeAgo(item.created_at).toUpperCase() : '—'}
          </Text>
          {isActive && (
            <Text style={[styles.cardMetaText, { color: colors.cobalt, marginLeft: 6 }]}>
              → TAP TO REJOIN CHAT
            </Text>
          )}
        </View>
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusStrip district="YOUR PINGS" />

      <View style={styles.header}>
        <Eyebrow>// MISSION_LOG</Eyebrow>
      </View>

      {loading ? (
        <ActivityIndicator color={colors.crimson} style={{ marginTop: 40 }} />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => String(item.id)}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>
          )}
          renderItem={renderItem}
          contentContainerStyle={styles.listPad}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.crimson} />}
          ListEmptyComponent={
            <View style={{ padding: 24, alignItems: 'center' }}>
              <Text style={styles.empty}>No pings yet.</Text>
              <Pressable style={styles.cta} onPress={() => navigation.navigate('CreatePing')}>
                <Text style={styles.ctaText}>POST YOUR FIRST PING →</Text>
              </Pressable>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg0 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: 4 },
  listPad: { paddingHorizontal: spacing.md, paddingBottom: 120 },
  sectionHead: {
    paddingHorizontal: spacing.md, paddingVertical: 8,
    backgroundColor: colors.bg0,
    borderBottomWidth: 1, borderBottomColor: colors.line,
  },
  sectionTitle: { fontFamily: fonts.monoBold, fontSize: 9, color: colors.fgDim, letterSpacing: 2 },
  card: {
    backgroundColor: colors.bg1,
    borderWidth: 1,
    borderColor: colors.line2,
    borderLeftWidth: 3,
    padding: 12,
    marginBottom: 8,
    marginTop: 8,
  },
  cardTop: { flexDirection: 'row', gap: 8, alignItems: 'center', marginBottom: 8 },
  cardTitle: { fontFamily: fonts.sansMed, fontSize: 13, color: colors.fg, lineHeight: 18, marginBottom: 6 },
  cardMeta: { flexDirection: 'row', flexWrap: 'wrap' },
  cardMetaText: { fontFamily: fonts.mono, fontSize: 10, color: colors.fgMuted, letterSpacing: 0.8 },
  empty: { fontFamily: fonts.mono, fontSize: 11, color: colors.fgDim, letterSpacing: 1.4, marginBottom: 16 },
  cta: {
    borderWidth: 1, borderColor: colors.crimson,
    paddingVertical: 10, paddingHorizontal: 14,
  },
  ctaText: { fontFamily: fonts.monoBold, fontSize: 11, color: colors.crimson, letterSpacing: 2 },
});
