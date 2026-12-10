/**
 * Buddy Bundle — "Club" Design System Tokens
 * Warm social clarity: pure white canvas, warm cream lobby cards,
 * olive hero, sunny amber standby & flash-claim moments, crisp #131212 ink.
 */
export const ClubColors = {
  // Surfaces
  canvas: '#FFFFFF',
  cream: '#F9F1E1',
  creamBorder: '#EFE4CC',
  creamTrack: '#EAE0CC',
  olive: '#5A6A42',
  oliveSoft: '#EBF2E4',
  amber: '#F6BC57',
  amberSoft: '#FEF3D6',
  ink: '#131212',
  inkMuted: '#6E6B63',
  inkSubtle: '#8C8980',
  white: '#FFFFFF',
  hairline: '#F2EFE7',

  // Semantic accents
  urgent: '#BD4B32',
  urgentSoft: '#FAEDE9',
  success: '#3F6E2A',
  successSoft: '#E7F3E0',
  star: '#E59D1B',
  scrim: 'rgba(19, 18, 18, 0.44)',
} as const;

export const ClubRadii = {
  sm: 12,
  md: 18,
  lg: 22,
  xl: 26,
  sheet: 30,
  pill: 999,
} as const;

export const ClubSpacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 20,
  xl: 28,
} as const;
