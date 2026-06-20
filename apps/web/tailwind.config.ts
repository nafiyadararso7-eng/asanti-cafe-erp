import type { Config } from 'tailwindcss';
import { colors, boxShadow, radius, typography } from './src/lib/tokens';

/**
 * Tailwind consumes the typed design tokens from src/lib/tokens.ts so there is
 * one source of truth for the brand (PLan.MD §9). Do not add raw hex values
 * here — add them to tokens.ts.
 */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        espresso: colors.espresso,
        cream: colors.cream,
        gold: colors.gold,
        success: colors.success,
        warning: colors.warning,
        danger: colors.danger,
        info: colors.info,
      },
      boxShadow: {
        card3d: boxShadow.card3d,
        'card3d-hover': boxShadow.card3dHover,
        button3d: boxShadow.button3d,
        'button3d-active': boxShadow.button3dActive,
        pin: boxShadow.pin,
      },
      borderRadius: {
        DEFAULT: radius.md,
        md: radius.md,
        lg: radius.lg,
        xl: radius.xl,
      },
      fontFamily: {
        sans: typography.fontFamily.sans,
        display: typography.fontFamily.display,
        mono: typography.fontFamily.mono,
      },
      keyframes: {
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%, 60%': { transform: 'translateX(-6px)' },
          '40%, 80%': { transform: 'translateX(6px)' },
        },
      },
      animation: {
        shake: 'shake 0.4s ease-in-out',
      },
    },
  },
  plugins: [],
} satisfies Config;
