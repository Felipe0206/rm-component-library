/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require('./dist/ui-lib/tailwind-preset.cjs')],
  content: [
    './projects/demo-app/src/**/*.{html,ts}',
    './dist/ui-lib/**/*.mjs',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
