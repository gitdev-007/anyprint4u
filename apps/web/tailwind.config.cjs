/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{astro,html,js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#f5f2ec',
        'paper-deep': '#ebe7de',
        ink: '#181817',
        vermilion: '#ed5b3d',
        'vermilion-dark': '#c8442b',
        cobalt: '#4d5cbd',
        blush: '#e6c8c3',
        muted: '#77746d',
      },
      fontFamily: {
        sans: ['Manrope', 'DM Sans', 'Arial', 'sans-serif'],
        serif: ['Georgia', 'Times New Roman', 'serif'],
      },
    },
  },
  plugins: [],
};
