/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './projects/demo-app/src/**/*.{html,ts}',
    './projects/ui-lib/src/**/*.{html,ts}',
  ],
  theme: {
    extend: {
      colors: {
        portal: '#97ce4c',
        space: '#00b5cc',
        mustard: '#f0e14a',
        void: '#0b1020',
      },
    },
  },
  plugins: [],
};
