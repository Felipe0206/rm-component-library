/**
 * Tailwind CSS v3 preset for ui-lib.
 *
 * Maps the CSS variables from `styles/theme.css` to Tailwind utilities
 * (bg-ui-primary, text-ui-foreground, rounded-ui, ...).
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
      },
      boxShadow: {
        'ui-glow': '0 0 16px rgb(var(--ui-color-primary) / 0.5)',
      },
    },
  },
};
