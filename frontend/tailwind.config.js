/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: {
          main: '#0f172a',
          card: '#1e293b',
          cardHover: '#27354f',
          subtle: '#090d16',
          border: '#334155',
        },
        primary: {
          DEFAULT: '#3b82f6',
          hover: '#2563eb',
          subtle: '#1d4ed820',
          glow: 'rgba(59, 130, 246, 0.25)',
        },
        success: {
          DEFAULT: '#10b981',
          subtle: '#064e3b40',
        },
        warning: {
          DEFAULT: '#f59e0b',
          subtle: '#78350f40',
        },
        danger: {
          DEFAULT: '#ef4444',
          subtle: '#7f1d1d40',
        },
        neon: {
          blue: '#00f2fe',
          cyan: '#4facfe',
          emerald: '#05d554',
          purple: '#8b5cf6',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'JetBrains Mono', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'neon-blue': '0 0 20px -3px rgba(59, 130, 246, 0.35)',
        'neon-green': '0 0 20px -3px rgba(16, 185, 129, 0.35)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
