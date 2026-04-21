// HeroAvatar — anonymous silhouette with colored ring + alias initials.
// Matches atoms.jsx HeroAvatar from the web prototype.

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { colors, fonts } from '../theme';

export default function HeroAvatar({ size = 40, color = colors.crimson, alias = '??', ring = true }) {
  const initial = (alias || '?')
    .split('-')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const gradId = `g${Math.round(size)}${color.replace('#', '')}`;
  const inner = size * 0.7;

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      {ring && (
        <View
          style={[
            styles.ring,
            { borderColor: color + '66', shadowColor: color },
          ]}
        />
      )}
      <Svg width={inner} height={inner} viewBox="0 0 24 24">
        <Defs>
          <LinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={color} stopOpacity={1} />
            <Stop offset="100%" stopColor={color} stopOpacity={0.3} />
          </LinearGradient>
        </Defs>
        <Path
          d="M12 2c3 0 5 2 5 5v2c2 1 3 3 3 5v4c0 3-4 4-8 4s-8-1-8-4v-4c0-2 1-4 3-5V7c0-3 2-5 5-5z"
          fill={`url(#${gradId})`}
          opacity={0.9}
        />
      </Svg>
      <View style={[styles.badge, { borderColor: color + '44' }]}>
        <Text style={[styles.badgeText, { color, fontSize: Math.max(7, size * 0.16) }]}>{initial}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', position: 'relative' },
  ring: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    borderRadius: 999,
    borderWidth: 1,
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  badge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: colors.bg0,
    paddingHorizontal: 3,
    paddingVertical: 0,
    borderWidth: 1,
  },
  badgeText: {
    fontFamily: fonts.mono,
    letterSpacing: 0.3,
    fontWeight: '600',
  },
});
