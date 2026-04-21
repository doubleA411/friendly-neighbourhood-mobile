// SafeZonesScreen — sponsored partner venues with jade diamond + shield icon.
// Ported from new design/src/screens-safezone.jsx.

import React from 'react';
import {
  View, Text, FlatList, StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StatusStrip, Eyebrow } from '../../components/hud';
import { Icon } from '../../components/icons';
import { colors, fonts, spacing } from '../../theme';

const SAFE_ZONES = [
  { id: 's1', name: 'Cafe Amethyst',   type: 'Café',      dist: 210, perk: '10% off for Responders' },
  { id: 's2', name: 'Apollo Pharmacy', type: 'Pharmacy',  dist: 380, perk: '24/7 safe stop' },
  { id: 's3', name: 'Naturals Salon',  type: 'Salon',     dist: 520, perk: 'Free water + restroom' },
  { id: 's4', name: 'Higginbothams',   type: 'Bookstore', dist: 680, perk: 'Responder coupon ₹100' },
];

export default function SafeZonesScreen() {
  const insets = useSafeAreaInsets();

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.diamondWrap}>
        <View style={styles.diamond}>
          <View style={styles.diamondInner}>
            <Icon.shield size={18} color={colors.jade} />
          </View>
        </View>
      </View>
      <View style={{ flex: 1 }}>
        <View style={styles.cardTop}>
          <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.cardDist}>{item.dist}m</Text>
        </View>
        <Text style={styles.cardMeta} numberOfLines={1}>
          {item.type.toUpperCase()} · OPEN · {item.perk.toUpperCase()}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusStrip district="SAFE ZONES · SPONSORED" />

      <View style={styles.header}>
        <Eyebrow color={colors.jade}>// CHENNAI_PINNED</Eyebrow>
        <Text style={styles.title}>
          Pinned partners<Text style={styles.titleMuted}> for responders.</Text>
        </Text>
        <Text style={styles.subtitle}>
          Neutral ground. Well-lit. Open to anyone mid-mission — rest, restroom, water, small perks for verified heroes.
        </Text>
      </View>

      <FlatList
        data={SAFE_ZONES}
        keyExtractor={(it) => it.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListFooterComponent={
          <View style={styles.footer}>
            <Text style={styles.footerLine}>{'>'} RUN A SHOP IN YOUR AREA?</Text>
            <Text style={styles.footerLine}>{'>'} APPLY TO BECOME A SAFE ZONE PARTNER</Text>
            <Text style={styles.footerLine}>{'>'} PROCEEDS FEED EMERGENCY HERO FUND (50%)</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg0 },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    gap: 6,
  },
  title: { fontFamily: fonts.serifItalic, fontSize: 28, color: colors.fg, lineHeight: 32, marginTop: 2 },
  titleMuted: { color: colors.fgMuted },
  subtitle: { fontFamily: fonts.sans, fontSize: 12, color: colors.fgMuted, lineHeight: 18, marginTop: 4 },

  list: { padding: spacing.md, paddingBottom: 120 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    backgroundColor: colors.bg1,
    borderWidth: 1,
    borderColor: colors.line2,
    borderLeftWidth: 3,
    borderLeftColor: colors.jade,
    marginBottom: 8,
  },
  diamondWrap: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  diamond: {
    width: 42, height: 42,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.jade + 'AA',
    backgroundColor: colors.jade + '11',
    transform: [{ rotate: '45deg' }],
    alignItems: 'center',
    justifyContent: 'center',
  },
  diamondInner: { transform: [{ rotate: '-45deg' }] },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  cardName: { flex: 1, color: colors.fg, fontFamily: fonts.sansSemi, fontSize: 14 },
  cardDist: { color: colors.jade, fontFamily: fonts.monoBold, fontSize: 10, letterSpacing: 0.8, marginLeft: 8 },
  cardMeta: { color: colors.fgMuted, fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1.4, marginTop: 2 },

  footer: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.line2,
    gap: 6,
  },
  footerLine: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.fgMuted,
    letterSpacing: 1,
    lineHeight: 16,
  },
});
