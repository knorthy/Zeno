/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

// GitHub Primer palette (light + dark).
export const Colors = {
  light: {
    text: '#1f2328',
    background: '#ffffff',
    backgroundElement: '#f6f8fa',
    backgroundSelected: '#eaeef2',
    textSecondary: '#656d76',
    border: '#d0d7de',
    accent: '#0969da',
    accentSubtle: '#ddf4ff',
    success: '#1a7f37',
    purple: '#8250df',
    danger: '#cf222e',
  },
  dark: {
    text: '#e6edf3',
    background: '#0d1117',
    backgroundElement: '#161b22',
    backgroundSelected: '#21262d',
    textSecondary: '#7d8590',
    border: '#30363d',
    accent: '#2f81f7',
    accentSubtle: '#388bfd26',
    success: '#3fb950',
    purple: '#a371f7',
    danger: '#f85149',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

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
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
