export const typography = {
  fontFamily: {
    sans: 'var(--font-geist-sans), sans-serif',
    mono: 'var(--font-geist-mono), monospace',
  },
  sizes: {
    'page-title': 'text-2xl lg:text-4xl font-bold tracking-tight',
    'section-title': 'text-xl lg:text-2xl font-bold',
    'card-title': 'text-lg font-bold leading-snug',
    subtitle: 'text-base font-semibold text-gray-500',
    body: 'text-sm font-normal text-gray-600 dark:text-gray-300 leading-relaxed',
    caption: 'text-xs font-semibold uppercase tracking-widest text-gray-400',
    small: 'text-xs text-gray-500',
  },
  weights: {
    light: 'font-light',
    normal: 'font-normal',
    medium: 'font-medium',
    semibold: 'font-semibold',
    bold: 'font-bold',
    extrabold: 'font-extrabold',
    black: 'font-black',
  },
};

export type TypographyVariant = keyof typeof typography.sizes;
