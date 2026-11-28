/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{astro,html,js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F5F2EB',
        'ivory-deep': '#EAE5DA',
        ink: '#171717',
        'ink-surface': '#212121',
        orange: '#FF5A36',
        'orange-dark': '#E04422',
        eblue: '#444DCE',
        spink: '#F2B8D4',
        rule: '#DAD5CA',
        muted: '#6E6B65',
      },
      fontFamily: {
        sans: ['Inter', 'Arial', 'sans-serif'],
        mono: ['Fragment Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
