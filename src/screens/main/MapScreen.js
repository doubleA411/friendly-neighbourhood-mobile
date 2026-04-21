// MapScreen — Pulse radar. Real pings only; positions derived from (lat,lng) relative to user within 2km.
import React, { useEffect, useRef, useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, Pressable, Animated, Easing, Dimensions, ActivityIndicator,
} from 'react-native';
import Svg, { Line, Path, Text as SvgText, Defs, ClipPath, Circle as SvgCircle, G } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StatusStrip, HUDFrame, UrgencyChip, SerifBigNumber, Eyebrow } from '../../components/hud';
import HeroAvatar from '../../components/HeroAvatar';
import { getFeed } from '../../services/api';
import usePingsStore from '../../store/usePingsStore';
import useLocation from '../../utils/useLocation';
import { colors, fonts, spacing, URGENCY } from '../../theme';

const { width: SCREEN_W } = Dimensions.get('window');
const RADAR_SIZE = Math.min(SCREEN_W - 32, 340);
const RANGE_METERS = 2000;

export default function MapScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { coords, loading: locating, error: locErr } = useLocation();
  const sweep = useRef(new Animated.Value(0)).current;
  const { pings, setPings } = usePingsStore();
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

  useEffect(() => {
    Animated.loop(
      Animated.timing(sweep, { toValue: 1, duration: 3000, easing: Easing.linear, useNativeDriver: true }),
    ).start();
  }, []);

  useEffect(() => {
    if (!coords) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setApiError(null);
      try {
        const { data } = await getFeed(coords.lat, coords.lng);
        if (!cancelled) setPings(data?.pings || []);
      } catch (err) {
        if (!cancelled) setApiError(err.response?.data?.error || 'Backend unreachable');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [coords]);

  // Convert each ping's (lat,lng) into a radar coordinate (0..100) relative to user.
  // Dist is capped at RANGE_METERS. Bearing computed from lat/lng delta.
  const radarPings = useMemo(() => {
    if (!coords || !pings?.length) return [];
    return pings.slice(0, 20).map((p) => {
      const lat = p.lat ?? coords.lat;
      const lng = p.lng ?? coords.lng;
      const dLat = lat - coords.lat;
      const dLng = lng - coords.lng;
      // Rough equirectangular → meters
      const yMeters = dLat * 111320;
      const xMeters = dLng * 111320 * Math.cos(coords.lat * Math.PI / 180);
      const distMeters = Math.min(p.distance_meters ?? Math.sqrt(xMeters * xMeters + yMeters * yMeters), RANGE_METERS);
      const angle = Math.atan2(xMeters, -yMeters); // 0 = north
      const rFrac = distMeters / RANGE_METERS;
      return {
        ...p,
        x: 50 + Math.sin(angle) * rFrac * 50,
        y: 50 - Math.cos(angle) * rFrac * 50,
        distMeters: Math.round(distMeters),
      };
    });
  }, [pings, coords]);

  const topPing = pings?.[0];
  const topU = topPing ? (URGENCY[topPing.urgency] || URGENCY.nearby) : URGENCY.nearby;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusStrip
        district={locErr ? 'LOCATION FALLBACK' : 'PULSE · LIVE'}
        coords={coords ? `${coords.lat.toFixed(4)}°N ${coords.lng.toFixed(4)}°E` : '— — °'}
        radius="2.0 km"
      />

      <View style={styles.topHud}>
        <View>
          <Eyebrow color={colors.fgDim}>ACTIVE PINGS</Eyebrow>
          <SerifBigNumber count={pings?.length || 0} suffix="in range" />
        </View>
        <HUDFrame style={styles.radiusCard}>
          <Text style={styles.radiusLabel}>RADIUS</Text>
          <Text style={styles.radiusValue}>2.00 km</Text>
        </HUDFrame>
      </View>

      <View style={styles.radarWrap}>
        {locating ? (
          <View style={{ alignItems: 'center' }}>
            <ActivityIndicator color={colors.crimson} />
            <Text style={styles.small}>LOCATING...</Text>
          </View>
        ) : (
          <Radar
            list={radarPings}
            sweep={sweep}
            onOpen={(r) => navigation.navigate('PingDetail', { ping: r })}
          />
        )}
      </View>

      {topPing ? (
        <Pressable
          style={styles.sheet}
          onPress={() => navigation.navigate('PingDetail', { ping: topPing })}
        >
          <HUDFrame style={styles.sheetInner} color={topU.color + '66'}>
            <View style={styles.sheetRow}>
              <HeroAvatar size={36} color={topU.color} alias={topPing.requester_alias || 'Anon'} />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <View style={styles.sheetMeta}>
                  <UrgencyChip level={topPing.urgency} />
                  <Text style={styles.sheetMetaText}>
                    · {topPing.distance_meters != null ? Math.round(topPing.distance_meters) : '—'}m
                  </Text>
                </View>
                <Text style={styles.sheetTitle} numberOfLines={1}>{topPing.title}</Text>
                <Text style={styles.sheetSub}>@{topPing.requester_alias || 'Anonymous'}</Text>
              </View>
              <View style={[styles.acceptPill, { backgroundColor: topU.color }]}>
                <Text style={styles.acceptPillText}>OPEN →</Text>
              </View>
            </View>
          </HUDFrame>
        </Pressable>
      ) : (
        <View style={styles.sheet}>
          <HUDFrame style={styles.emptySheet}>
            <Text style={styles.emptyText}>
              {apiError ? `⚠ ${apiError}` : 'NO PINGS IN RANGE · PULL TO REFRESH'}
            </Text>
          </HUDFrame>
        </View>
      )}

      {loading && <View style={styles.loading}><ActivityIndicator color={colors.crimson} /></View>}
    </View>
  );
}

function Radar({ list, sweep, onOpen }) {
  const rotate = sweep.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <View style={{ width: RADAR_SIZE, height: RADAR_SIZE }}>
      <StreetMock size={RADAR_SIZE} />

      {[1, 0.75, 0.5, 0.25].map((r, i) => {
        const sz = RADAR_SIZE * r;
        return (
          <View
            key={i} pointerEvents="none"
            style={[
              styles.ring,
              {
                width: sz, height: sz, borderRadius: sz / 2,
                top: (RADAR_SIZE - sz) / 2, left: (RADAR_SIZE - sz) / 2,
                borderColor: colors.crimson + (i === 0 ? '33' : '22'),
              },
            ]}
          />
        );
      })}

      <View pointerEvents="none" style={[styles.crossV, { left: RADAR_SIZE / 2 - 0.5, height: RADAR_SIZE }]} />
      <View pointerEvents="none" style={[styles.crossH, { top: RADAR_SIZE / 2 - 0.5, width: RADAR_SIZE }]} />

      <Animated.View
        pointerEvents="none"
        style={[styles.sweep, { width: RADAR_SIZE, height: RADAR_SIZE, borderRadius: RADAR_SIZE / 2, transform: [{ rotate }] }]}
      >
        <View style={[styles.sweepHalf, { height: RADAR_SIZE / 2, width: RADAR_SIZE }]} />
      </Animated.View>

      {list.map((r) => {
        const u = URGENCY[r.urgency] || URGENCY.nearby;
        const dot = r.urgency === 'critical' || r.urgency === 'sos' ? 14 : 10;
        return (
          <Pressable
            key={r.id}
            onPress={() => onOpen(r)}
            style={[styles.ping, {
              left: (r.x / 100) * RADAR_SIZE - dot / 2 - 4,
              top: (r.y / 100) * RADAR_SIZE - dot / 2 - 4,
            }]}
          >
            <View style={[styles.pingPulse, { borderColor: u.color }]} />
            <View style={{
              width: dot, height: dot, borderRadius: dot / 2,
              backgroundColor: u.color, borderWidth: 2, borderColor: colors.bg0,
              shadowColor: u.color, shadowOpacity: 0.9, shadowRadius: 8, shadowOffset: { width: 0, height: 0 },
            }}/>
          </Pressable>
        );
      })}

      <View pointerEvents="none" style={{ position: 'absolute', left: RADAR_SIZE / 2 - 18, top: RADAR_SIZE / 2 - 18 }}>
        <HeroAvatar size={36} color={colors.cobalt} alias="You" />
      </View>

      {['N', 'E', 'S', 'W'].map((d) => {
        const pos = {
          N: { top: -4, left: RADAR_SIZE / 2 - 8 },
          E: { top: RADAR_SIZE / 2 - 8, right: -4 },
          S: { bottom: -4, left: RADAR_SIZE / 2 - 8 },
          W: { top: RADAR_SIZE / 2 - 8, left: -4 },
        }[d];
        return (
          <View key={d} pointerEvents="none" style={[styles.compass, pos]}>
            <Text style={styles.compassText}>{d}</Text>
          </View>
        );
      })}
    </View>
  );
}

function StreetMock({ size }) {
  return (
    <Svg width={size} height={size} style={{ position: 'absolute', inset: 0, opacity: 0.35 }}>
      <Defs>
        <ClipPath id="circm"><SvgCircle cx={size / 2} cy={size / 2} r={size / 2} /></ClipPath>
      </Defs>
      <G clipPath="url(#circm)">
        {Array.from({ length: 18 }).map((_, i) => (
          <Line key={`h${i}`} x1={0} y1={i * 20 + (i % 3) * 3} x2={size} y2={i * 20 + (i % 3) * 3} stroke={colors.fgDim} strokeWidth={0.5} opacity={0.5} />
        ))}
        {Array.from({ length: 14 }).map((_, i) => (
          <Line key={`v${i}`} x1={i * 26 + (i % 2) * 5} y1={0} x2={i * 26 + (i % 2) * 5} y2={size} stroke={colors.fgDim} strokeWidth={0.5} opacity={0.5} />
        ))}
        <Path
          d={`M0 ${size * 0.6} Q ${size * 0.3} ${size * 0.5} ${size * 0.5} ${size * 0.65} T ${size} ${size * 0.55}`}
          stroke={colors.cobalt} strokeOpacity={0.3} strokeWidth={2} fill="none"
        />
      </G>
    </Svg>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg0 },
  topHud: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: spacing.md, paddingTop: spacing.md },
  radiusCard: { padding: 8, backgroundColor: colors.bg1 + 'CC', alignItems: 'flex-end' },
  radiusLabel: { fontFamily: fonts.mono, fontSize: 9, color: colors.fgDim, letterSpacing: 1.6 },
  radiusValue: { fontFamily: fonts.monoBold, fontSize: 14, color: colors.crimson, letterSpacing: 0.8 },
  radarWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', borderWidth: 1 },
  crossV: { position: 'absolute', width: 1, top: 0, backgroundColor: colors.crimson + '22' },
  crossH: { position: 'absolute', height: 1, left: 0, backgroundColor: colors.crimson + '22' },
  sweep: { position: 'absolute', top: 0, left: 0, overflow: 'hidden' },
  sweepHalf: { position: 'absolute', top: 0, left: 0, backgroundColor: colors.crimson + '18' },
  ping: { position: 'absolute', width: 22, height: 22, alignItems: 'center', justifyContent: 'center' },
  pingPulse: { position: 'absolute', width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, opacity: 0.5 },
  compass: { position: 'absolute', width: 16, alignItems: 'center', backgroundColor: colors.bg0, paddingHorizontal: 3 },
  compassText: { fontFamily: fonts.mono, fontSize: 9, color: colors.fgDim, letterSpacing: 0.6 },
  sheet: { paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  sheetInner: { padding: 10, backgroundColor: colors.bg2 + 'F2' },
  sheetRow: { flexDirection: 'row', alignItems: 'center' },
  sheetMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 },
  sheetMetaText: { fontFamily: fonts.mono, fontSize: 9, color: colors.fgDim, letterSpacing: 0.6 },
  sheetTitle: { fontFamily: fonts.sansMed, fontSize: 12, color: colors.fg },
  sheetSub: { fontFamily: fonts.mono, fontSize: 9, color: colors.fgMuted, letterSpacing: 0.6, marginTop: 1 },
  acceptPill: { paddingVertical: 8, paddingHorizontal: 10, marginLeft: 8 },
  acceptPillText: { fontFamily: fonts.monoBold, fontSize: 10, color: '#fff', letterSpacing: 1.6 },
  emptySheet: { padding: 14, alignItems: 'center', backgroundColor: colors.bg2 + 'F2' },
  emptyText: { fontFamily: fonts.monoBold, fontSize: 10, color: colors.fgDim, letterSpacing: 1.8, textAlign: 'center' },
  loading: { position: 'absolute', top: 80, right: 16 },
  small: { fontFamily: fonts.mono, fontSize: 10, color: colors.fgDim, letterSpacing: 2, marginTop: 10 },
});
