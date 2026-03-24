/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        // Adds the premium Inter font globally
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Your existing app colors
        background: "#0F172A",
        card: "#1E293B",
        accent: "#2563EB",
        
        // New Premium ZYNK Chat Palette
        zynk: {
          main: '#0b141a',        // Deepest chat background
          panel: '#111b21',       // Slightly elevated sidebars
          surface: '#202c33',     // Interactive message surfaces
          primary: '#00a884',     // The signature ZYNK Green
          primaryGlow: '#00d2a5', // Bright green for hover states
        }
      },
      boxShadow: {
        // Deep glass shadow and glowing neon button shadows
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.4)',
        'neon': '0 0 20px rgba(0, 168, 132, 0.4)',
      },
      animation: {
        // Smooth physics-based animations
        'message-pop': 'messagePop 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-in': 'fadeIn 0.3s ease-out forwards',
      },
      keyframes: {
        messagePop: {
          '0%': { opacity: '0', transform: 'translateY(12px) scale(0.95)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        }
      }
    },
  },
  plugins: [],
};