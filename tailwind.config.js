/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // ── Midnight Azure & Gold — Premium Fintech Palette ──
        bg: {
          DEFAULT: '#030712',
          card: '#0c1222',
          elevated: '#141e33',
          hover: '#1c2844',
          subtle: '#0f1829',
        },
        accent: {
          DEFAULT: '#0ea5e9',       // vivid azure
          dim: '#0284c7',
          glow: '#38bdf8',
          cyan: '#2dd4bf',          // teal
          emerald: '#34d399',       // bright emerald
          amber: '#f59e0b',         // warm gold
          rose: '#f43f5e',          // vivid coral
          blue: '#818cf8',          // indigo
          pink: '#e879f9',          // fuchsia
        },
        text: {
          primary: '#f0f4ff',
          secondary: '#8ba4c4',
          muted: '#4a6380',
          inverse: '#020810',
        },
        border: {
          DEFAULT: '#1a2740',
          subtle: 'rgba(14, 165, 233, 0.15)',
          glow: 'rgba(14, 165, 233, 0.35)',
        },
      },
      fontFamily: {
        manrope: ['Manrope', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'glow': '0 0 24px rgba(14, 165, 233, 0.2), 0 0 8px rgba(245, 158, 11, 0.08)',
        'glow-lg': '0 0 48px rgba(14, 165, 233, 0.25), 0 0 16px rgba(245, 158, 11, 0.12)',
        'glow-cyan': '0 0 24px rgba(45, 212, 191, 0.2)',
        'glow-emerald': '0 0 24px rgba(52, 211, 153, 0.2)',
        'glow-rose': '0 0 24px rgba(244, 63, 94, 0.2)',
        'card': '0 4px 24px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255,255,255,0.03)',
        'elevated': '0 8px 40px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255,255,255,0.04)',
        'reflection': '0 12px 40px rgba(14, 165, 233, 0.12), 0 0 1px rgba(255,255,255,0.1), inset 0 1px 0 rgba(255,255,255,0.06)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(ellipse at top, var(--tw-gradient-stops))',
        'accent-gradient': 'linear-gradient(135deg, #0ea5e9, #38bdf8, #0ea5e9)',
        'cyber-gradient': 'linear-gradient(135deg, #0ea5e9, #f59e0b)',
        'emerald-gradient': 'linear-gradient(135deg, #059669, #34d399)',
        'sunset-gradient': 'linear-gradient(135deg, #f43f5e, #f59e0b)',
        'ocean-gradient': 'linear-gradient(135deg, #818cf8, #2dd4bf)',
        'card-gradient': 'linear-gradient(145deg, #0c1222 0%, #141e33 100%)',
        'reflection-gradient': 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 40%)',
        'mesh-gradient': 'radial-gradient(at 20% 30%, rgba(14,165,233,0.08) 0%, transparent 60%), radial-gradient(at 80% 70%, rgba(245,158,11,0.05) 0%, transparent 60%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scan-line': 'scanLine 2s ease-in-out infinite',
        'gradient-shift': 'gradientShift 6s ease infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        scanLine: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(100%)' },
        },
        gradientShift: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        }
      }
    },
  },
  plugins: [],
}
