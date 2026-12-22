/**
 * Tailwind CSS v3 preset for ui-lib.
 *
 * Maps the CSS variables from `styles/theme.css` to Tailwind utilities
 * (bg-ui-primary, rounded-ui, border-ui, shadow-ui, font-ui-heading, ...).
 *
 * Usage in the consumer's tailwind.config.js:
 *   presets: [require('ui-lib/tailwind-preset')]
 */
const token = (name) => `rgb(var(--ui-color-${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
        ui: {
          primary: token('primary'),
          'on-primary': token('on-primary'),
          secondary: token('secondary'),
          'on-secondary': token('on-secondary'),
          accent: token('accent'),
          danger: token('danger'),
          'on-danger': token('on-danger'),
          background: token('background'),
          surface: token('surface'),
          foreground: token('foreground'),
          muted: token('muted'),
          border: token('border'),
        },
      },
      borderRadius: {
        ui: 'var(--ui-radius)',
        'ui-pill': 'var(--ui-radius-pill)',
      },
      borderWidth: {
        ui: 'var(--ui-border-width)',
      },
      boxShadow: {
        ui: 'var(--ui-shadow)',
        'ui-hover': 'var(--ui-shadow-hover)',
        'ui-active': 'var(--ui-shadow-active)',
      },
      translate: {
        'ui-hover': 'var(--ui-hover-shift)',
        'ui-press': 'var(--ui-press-shift)',
      },
      fontFamily: {
        'ui-heading': 'var(--ui-font-heading)',
        'ui-label': 'var(--ui-font-label)',
      },
    },
  },
};
