// Stroke-based HUD icons — React Native port of new design/src/icons.jsx
// Each icon takes { size, color } and returns an SVG. 24x24 viewBox throughout.

import React from 'react';
import Svg, { Path, Circle, Rect, G } from 'react-native-svg';

const make = (paths) => ({ size = 16, color = '#E6E8ED', strokeWidth = 1.5 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    {paths({ color, strokeWidth })}
  </Svg>
);

export const Icon = {
  crosshair: make(({ color }) => (
    <>
      <Circle cx={12} cy={12} r={8} stroke={color} strokeWidth={1.5} />
      <Circle cx={12} cy={12} r={2} fill={color} />
      <Path d="M12 1v4M12 19v4M1 12h4M19 12h4" stroke={color} strokeWidth={1.5} />
    </>
  )),

  pulse: make(({ color }) => (
    <Path
      d="M2 12h4l2-7 4 14 2-7 2 3h6"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  )),

  shield: make(({ color }) => (
    <Path
      d="M12 2 L20 5 V12 C20 16.5 16.5 20.5 12 22 C7.5 20.5 4 16.5 4 12 V5 Z"
      stroke={color}
      strokeWidth={1.5}
      strokeLinejoin="round"
    />
  )),

  mask: make(({ color }) => (
    <>
      <Path
        d="M3 8c4-4 14-4 18 0v5c0 3-3 6-9 6s-9-3-9-6V8z"
        stroke={color}
        strokeWidth={1.5}
      />
      <Path d="M8 11l3 2M16 11l-3 2" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
    </>
  )),

  pin: make(({ color }) => (
    <>
      <Path
        d="M12 21s7-7 7-12a7 7 0 10-14 0c0 5 7 12 7 12z"
        stroke={color}
        strokeWidth={1.5}
      />
      <Circle cx={12} cy={9} r={2.5} stroke={color} strokeWidth={1.5} />
    </>
  )),

  bolt: make(({ color }) => (
    <Path
      d="M13 2L4 14h6l-1 8 9-12h-6l1-8z"
      stroke={color}
      strokeWidth={1.5}
      strokeLinejoin="round"
    />
  )),

  qr: make(({ color }) => (
    <>
      <Rect x={3} y={3} width={7} height={7} stroke={color} strokeWidth={1.5} />
      <Rect x={14} y={3} width={7} height={7} stroke={color} strokeWidth={1.5} />
      <Rect x={3} y={14} width={7} height={7} stroke={color} strokeWidth={1.5} />
      <Path d="M14 14h3v3h-3zM18 18h3v3h-3z" stroke={color} strokeWidth={1.5} />
    </>
  )),

  chat: make(({ color }) => (
    <Path d="M4 4h16v12H8l-4 4V4z" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
  )),

  user: make(({ color }) => (
    <>
      <Circle cx={12} cy={8} r={4} stroke={color} strokeWidth={1.5} />
      <Path d="M4 21c1-5 5-7 8-7s7 2 8 7" stroke={color} strokeWidth={1.5} />
    </>
  )),

  moon: make(({ color }) => (
    <Path
      d="M20 14A9 9 0 119 3a7 7 0 0011 11z"
      stroke={color}
      strokeWidth={1.5}
      strokeLinejoin="round"
    />
  )),

  plus: make(({ color }) => (
    <Path d="M12 5v14M5 12h14" stroke={color} strokeWidth={2} strokeLinecap="round" />
  )),

  close: make(({ color }) => (
    <Path d="M6 6l12 12M18 6L6 18" stroke={color} strokeWidth={2} strokeLinecap="round" />
  )),

  arrow: ({ size = 16, color = '#E6E8ED', dir = 'NE' }) => {
    const rot = { N: 0, NE: 45, E: 90, SE: 135, S: 180, SW: 225, W: 270, NW: 315 }[dir] || 0;
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ transform: [{ rotate: `${rot}deg` }] }}>
        <Path
          d="M12 20V4M6 10l6-6 6 6"
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  },

  check: make(({ color }) => (
    <Path
      d="M4 12l5 5L20 6"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  )),

  bell: make(({ color }) => (
    <Path
      d="M6 16V10a6 6 0 1112 0v6l2 2H4l2-2zM10 20a2 2 0 004 0"
      stroke={color}
      strokeWidth={1.5}
      strokeLinejoin="round"
    />
  )),

  send: make(({ color }) => (
    <Path
      d="M3 12l18-9-5 19-4-8-9-2z"
      stroke={color}
      strokeWidth={1.8}
      strokeLinejoin="round"
    />
  )),

  coffee: make(({ color }) => (
    <Path
      d="M4 8h13v7a4 4 0 01-4 4H8a4 4 0 01-4-4V8zM17 10h2a2 2 0 010 4h-2M8 3v2M12 3v2"
      stroke={color}
      strokeWidth={1.5}
      strokeLinejoin="round"
    />
  )),

  grid: make(({ color }) => (
    <>
      <Rect x={3} y={3} width={7} height={7} stroke={color} strokeWidth={1.5} />
      <Rect x={14} y={3} width={7} height={7} stroke={color} strokeWidth={1.5} />
      <Rect x={3} y={14} width={7} height={7} stroke={color} strokeWidth={1.5} />
      <Rect x={14} y={14} width={7} height={7} stroke={color} strokeWidth={1.5} />
    </>
  )),
};
