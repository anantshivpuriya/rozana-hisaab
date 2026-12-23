export const Colors = {
  // Brand & Primary
  primary: '#0F766E',
  primaryDark: '#115E59',
  primaryLight: '#CCFBF1',
  primarySoft: '#F0FDFA',

  // Surfaces
  background: '#F4F7F5',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F5F3',
  border: '#E2E8E4',
  borderStrong: '#CBD5CE',

  // Typography
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  textInverse: '#FFFFFF',

  // Delivery Status Colors
  delivered: '#15803D',
  deliveredBg: '#DCFCE7',
  deliveredBorder: '#86EFAC',

  modified: '#1D4ED8',
  modifiedBg: '#DBEAFE',
  modifiedBorder: '#93C5FD',

  skipped: '#B91C1C',
  skippedBg: '#FEE2E2',
  skippedBorder: '#FCA5A5',

  unlogged: '#64748B',
  unloggedBg: '#F1F5F9',
  unloggedBorder: '#E2E8E0',

  // Payment & Feedback
  paid: '#047857',
  paidBg: '#D1FAE5',
  unpaid: '#B45309',
  unpaidBg: '#FEF3C7',
  unpaidBorder: '#FCD34D',

  danger: '#DC2626',
  dangerBg: '#FEF2F2',
  warning: '#D97706',

  // WhatsApp share accent
  whatsapp: '#16A34A',
  whatsappBg: '#DCFCE7',

  // Backdrop
  overlay: 'rgba(15, 23, 42, 0.48)',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const Shadow = {
  card: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  floating: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
} as const;
