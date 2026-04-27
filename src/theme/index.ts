export const Colors = {
  primary: '#FF6040',
  primaryLight: '#FFF0ED',
  primaryDark: '#D94429',

  success: '#22C55E',
  successLight: '#DCFCE7',

  locked: '#E85D75',
  lockedLight: '#FFF0F3',

  bg: '#FFF9F7',
  surface: '#FFFFFF',
  surfacePressed: '#F3F4F6',

  textPrimary: '#111827',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  textInverse: '#FFFFFF',

  border: '#E5E7EB',
  borderLight: '#F3F4F6',

  chartLine: '#FF6040',
  chartFill: 'rgba(255,96,64,0.10)',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  full: 999,
};

export const Shadow = {
  sm: {
    shadowColor: '#000' as const,
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  md: {
    shadowColor: '#FF6040' as const,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000' as const,
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 5,
  },
};

export const Typography = {
  display: {fontFamily: 'Georgia', fontWeight: '400' as const},
  displayBold: {fontFamily: 'Georgia', fontWeight: '700' as const},
};
