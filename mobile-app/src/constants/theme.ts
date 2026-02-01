import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';

export const lightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#2563eb',
    secondary: '#7c3aed',
    tertiary: '#db2777',
    error: '#dc2626',
    success: '#16a34a',
    warning: '#ea580c',
  },
};

export const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#3b82f6',
    secondary: '#8b5cf6',
    tertiary: '#ec4899',
    error: '#ef4444',
    success: '#22c55e',
    warning: '#f97316',
  },
};

// Color schemes for dark/light mode
export const colorSchemes = {
  light: {
    background: '#F5F5F7',
    surface: '#FFFFFF',
    surfaceGlass: 'rgba(255, 255, 255, 0.65)',
    text: '#111827',
    textSecondary: '#6B7280',
    textTertiary: '#9CA3AF',
    border: 'rgba(0, 0, 0, 0.05)',
    gradient: ['#EBF8FF', '#F0F9FF', '#F5F5F7'],
    cardBackground: 'rgba(255, 255, 255, 0.65)',
  },
  dark: {
    background: '#121212',
    surface: '#1C1C1E',
    surfaceGlass: 'rgba(28, 28, 30, 0.8)',
    text: '#FFFFFF',
    textSecondary: '#8E8E93',
    textTertiary: '#636366',
    border: 'rgba(255, 255, 255, 0.1)',
    gradient: ['#000000', '#0A0A0A', '#121212'],
    cardBackground: 'rgba(28, 28, 30, 0.8)',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};
