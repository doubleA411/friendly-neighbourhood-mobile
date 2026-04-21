// Bottom tab icons — use the HUD icon set.
import React from 'react';
import { Icon } from './icons';

export const FeedIcon     = ({ color }) => <Icon.grid size={22} color={color} />;
export const MapPinIcon   = ({ color }) => <Icon.crosshair size={22} color={color} />;
export const RequestsIcon = ({ color }) => <Icon.pulse size={22} color={color} />;
export const ProfileIcon  = ({ color }) => <Icon.user size={22} color={color} />;
export const ShieldIcon   = ({ color }) => <Icon.shield size={22} color={color} />;
