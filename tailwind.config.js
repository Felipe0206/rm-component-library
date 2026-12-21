/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require('./projects/ui-lib/tailwind-preset.cjs')],
  content: [
    './projects/demo-app/src/**/*.{html,ts}',
    './projects/ui-lib/src/**/*.{html,ts}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
