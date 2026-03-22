/**
 * Design tokens for GrowForward.
 * Warm editorial palette — deep forest tones, linen backgrounds, amber accents.
 */

import { Platform } from 'react-native';

/**
 * FOREST LANTERN — deep warm forest nights, amber candlelight accents.
 * Dark, rich, atmospheric. Unexpected for a health app; game-like and
 * immersive. Warm terracotta and gold create comfort against the deep green.
 */
export const T = {
  // ── Backgrounds ────────────────────────────────────────────────────────────
  bg:        '#131E11',   // deep forest night
  bgAlt:     '#1C2B19',   // slightly lighter forest
  surface:   '#243321',   // card surface
  surfaceHi: '#2E4029',   // raised/highlighted surface

  // ── Text ───────────────────────────────────────────────────────────────────
  ink:       '#F2EDD5',   // warm cream (primary)
  inkSub:    '#A8B895',   // pale sage (secondary)
  inkMuted:  '#68775E',   // muted sage (tertiary)

  // ── Accents ────────────────────────────────────────────────────────────────
  amber:     '#E9A020',   // warm lantern amber — primary CTA
  amberDeep: '#C47A10',   // darker amber
  amberGlow: '#3D2C08',   // amber bg tint (dark)
  coral:     '#D05E34',   // terracotta/coral — secondary
  coralGlow: '#3D1A0C',   // coral bg tint (dark)
  sage:      '#7DC49A',   // luminous sage — used for success/high-energy

  // ── Structural ─────────────────────────────────────────────────────────────
  border:    '#2D4028',   // dark forest border
  borderBrt: '#3D5535',   // brighter border for focus states
  shadow:    '#0A1009',   // deep shadow

  // ── Coin / reward ──────────────────────────────────────────────────────────
  gold:      '#E9A020',   // same as amber
  goldGlow:  '#3D2C08',

} as const;

export const ENERGY_THEME = {
  low:    { main: '#5EA8C8', light: '#1A2C38', label: 'Gentle' },
  medium: { main: '#E9A020', light: '#3D2C08', label: 'Moderate' },
  high:   { main: '#7DC49A', light: '#1A3228', label: 'Active' },
} as const;

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
