// Tamil Noir design tokens — ported from new design/src/tokens.jsx
// React Native theme with backward-compat aliases so any stale import keeps compiling.

export const colors = {
  // surfaces
  bg: '#07080B',          // void
  bg0: '#07080B',
  bg1: '#0C0E13',         // base
  bg2: '#131620',         // card
  bg3: '#1A1E2A',         // raised
  bgCard: '#131620',
  bgInput: '#0C0E13',

  // lines
  border: 'rgba(255,255,255,0.06)',
  borderLight: 'rgba(255,255,255,0.11)',
  line: 'rgba(255,255,255,0.06)',
  line2: 'rgba(255,255,255,0.11)',

  // text
  textPrimary: '#E6E8ED',
  textSecondary: '#8C93A6',
  textMuted: '#5A6072',
  fg: '#E6E8ED',
  fgMuted: '#8C93A6',
  fgDim: '#5A6072',

  // accents
  crimson: '#FF2E4D',
  crimsonDim: '#B8102A',
  cobalt: '#3D7BFF',
  cobaltDim: '#1E4FCC',
  amber: '#FFB23D',
  jade: '#2FD7A4',
  saffron: '#FF7A1A',

  // urgency
  sos: '#FF2E4D',
  urgent: '#FF7A1A',
  nearby: '#3D7BFF',
  casual: '#8C93A6',

  // legacy aliases (old codepaths)
  red: '#FF2E4D',
  redDim: '#B8102A',
  blue: '#3D7BFF',
  blueDim: '#1E4FCC',
};

export const fonts = {
  sans: 'Inter_400Regular',
  sansMed: 'Inter_500Medium',
  sansSemi: 'Inter_600SemiBold',
  sansBold: 'Inter_700Bold',
  sansBlack: 'Inter_800ExtraBold',

  mono: 'JetBrainsMono_400Regular',
  monoMed: 'JetBrainsMono_500Medium',
  monoBold: 'JetBrainsMono_700Bold',

  serif: 'InstrumentSerif_400Regular',
  serifItalic: 'InstrumentSerif_400Regular_Italic',

  tamil: 'NotoSansTamil_400Regular',
  tamilSemi: 'NotoSansTamil_600SemiBold',
  tamilBold: 'NotoSansTamil_700Bold',

  // legacy
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  bold: 'Inter_700Bold',
};

export const fontSize = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 20,
  xxl: 28,
  display: 40,
};

export const letterSpacing = {
  tight: -0.5,
  normal: 0,
  wide: 0.8,
  wider: 1.4,
  widest: 2.2,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  xxl: 40,
};

export const radius = {
  sm: 2,
  md: 4,
  lg: 999,
};

export const URGENCY = {
  sos:      { color: colors.sos,      label: 'SOS',       tamil: 'அபாயம்',  glow: 'rgba(255,46,77,0.6)' },
  urgent:   { color: colors.urgent,   label: 'URGENT',    tamil: 'அவசரம்',   glow: 'rgba(255,122,26,0.55)' },
  nearby:   { color: colors.nearby,   label: 'NEARBY',    tamil: 'அருகில்',  glow: 'rgba(61,123,255,0.55)' },
  casual:   { color: colors.casual,   label: 'CASUAL',    tamil: 'பொது',    glow: 'rgba(140,147,166,0.45)' },
  // legacy
  critical: { color: colors.sos,      label: 'SOS',       tamil: 'அபாயம்',  glow: 'rgba(255,46,77,0.6)' },
  standard: { color: colors.nearby,   label: 'NEARBY',    tamil: 'அருகில்',  glow: 'rgba(61,123,255,0.55)' },
};
