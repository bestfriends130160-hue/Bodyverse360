/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#030b1a',
          900: '#061224',
          850: '#0a1a33',
          800: '#0e2240',
          700: '#16304f',
        },
        vital: {
          red: '#f43f5e',
          orange: '#fb923c',
          amber: '#fbbf24',
          green: '#34d399',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 24px rgba(34, 211, 238, 0.18)',
        'glow-sm': '0 0 12px rgba(34, 211, 238, 0.22)',
        card: '0 8px 32px rgba(2, 8, 20, 0.55)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
        'pulse-soft': 'pulseSoft 2.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
