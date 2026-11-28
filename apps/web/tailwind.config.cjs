/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{astro,html,js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#f2f0ea',
        'paper-deep': '#e6e3da',
        ink: '#0a0a0b',
        plate: '#07070a',
        'plate-surface': '#151518',
        rule: '#d8d5cd',
        muted: '#7c7a78',
        vermilion: '#ed5b3d',
        cyanpress: '#00a8e8',
        magentapress: '#ec1a92',
        yellowpress: '#f5c518',
        cobalt: '#4d5cbd',
      },
      fontFamily: {
        sans: ['Inter', 'Arial', 'sans-serif'],
        mono: ['Fragment Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
