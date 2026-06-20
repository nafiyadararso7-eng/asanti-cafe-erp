/**
 * Design tokens — the single source of truth for the Asanti brand.
 *
 * Per PLan.MD §9, the v1 design system (colors, typography, the 3D card
 * formula, the 3D button formula, input style, motion) is preserved exactly.
 * These tokens are consumed by `tailwind.config.ts` (extend.colors,
 * extend.boxShadow, etc.) so they are typed and centralized — components never
 * hardcode hex values.
 *
 * ⚠️ PLACEHOLDER VALUES: the palette and shadow formulas below are a faithful
 * warm-café starting point, but the *exact* v1 hex codes, fonts, logo and 3D
 * shadow offsets are not in PLan.MD. Replace these with the real v1 values when
 * provided (see the "What I need from you" note in the Phase 0 handoff).
 */

export const colors = {
  // Warm espresso / cream brand spine
  espresso: {
    50: '#faf6f1',
    100: '#f1e7da',
    200: '#e2cdb4',
    300: '#cfac86',
    400: '#bb8a5e',
    500: '#a66f43',
    600: '#8a5736',
    700: '#6f442e',
    800: '#4f3122',
    900: '#1c140d', // near-black coffee — app background / ink
  },
  cream: {
    50: '#fffdf9',
    100: '#fdf6ea',
    200: '#f7ead2',
    300: '#efd9b2',
  },
  // Accent — Ethiopian-gold call-to-action
  gold: {
    400: '#e8b84b',
    500: '#d9a429',
    600: '#b9871d',
  },
  // Semantic — margins, stock, finance
  success: { 500: '#2f9e57', 600: '#247a44' }, // margin > 30%, in-stock
  warning: { 500: '#e0a313', 600: '#b8830d' }, // margin 10–30%, low stock
  danger: { 500: '#d14343', 600: '#a93232' }, // margin < 10%, out of stock, errors
  info: { 500: '#3b82c4', 600: '#2c6398' },
} as const;

/**
 * 3D shadow formulas. The "3D card" and "3D button" looks are layered shadows
 * that give a soft raised surface plus a crisp edge. Tailwind reads these via
 * `extend.boxShadow`.
 */
export const boxShadow = {
  card3d:
    '0 1px 2px rgba(28,20,13,0.06), 0 6px 16px -4px rgba(28,20,13,0.18), inset 0 1px 0 rgba(255,255,255,0.45)',
  card3dHover:
    '0 2px 4px rgba(28,20,13,0.08), 0 12px 28px -6px rgba(28,20,13,0.26), inset 0 1px 0 rgba(255,255,255,0.5)',
  button3d:
    '0 1px 0 rgba(255,255,255,0.4) inset, 0 -2px 0 rgba(0,0,0,0.18) inset, 0 4px 8px -2px rgba(28,20,13,0.32)',
  button3dActive:
    '0 1px 0 rgba(255,255,255,0.3) inset, 0 -1px 0 rgba(0,0,0,0.18) inset, 0 1px 2px rgba(28,20,13,0.3)',
  pin: '0 1px 2px rgba(28,20,13,0.08), inset 0 1px 2px rgba(28,20,13,0.06)',
} as const;

export const radius = {
  sm: '0.375rem',
  md: '0.625rem',
  lg: '0.875rem',
  xl: '1.125rem',
  pill: '9999px',
} as const;

export const typography = {
  // ⚠️ Replace with the real v1 font stack when provided.
  fontFamily: {
    sans: ['Inter', 'system-ui', 'sans-serif'],
    display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
    mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
  },
} as const;

/** Framer Motion presets — keep motion consistent across the app. */
export const motion = {
  spring: { type: 'spring', stiffness: 320, damping: 28 } as const,
  springSoft: { type: 'spring', stiffness: 180, damping: 22 } as const,
  durationFast: 0.15,
  durationBase: 0.25,
} as const;

export const tokens = { colors, boxShadow, radius, typography, motion } as const;
export default tokens;
