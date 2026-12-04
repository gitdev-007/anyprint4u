/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{astro,html,js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FFFFFF',
        'ivory-deep': '#F8FAFC',
        ink: '#0F172A',
        'ink-surface': '#1E293B',
        orange: '#0284C7',
        'orange-dark': '#0369A1',
        eblue: '#0284C7',
        spink: '#DB2777',
        rule: '#E2E8F0',
        muted: '#64748B',
      },
      fontFamily: {
        sans: ['Inter', 'Arial', 'sans-serif'],
        mono: ['Fragment Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
