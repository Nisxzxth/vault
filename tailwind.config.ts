import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"DM Serif Display"', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        sans: ['Sora', 'sans-serif'],
      },
      keyframes: {
        slideInRight: {
          from: { transform: 'translateX(100%)', opacity: '0' },
          to:   { transform: 'translateX(0)',    opacity: '1' },
        },
        shake: {
          '0%,100%':  { transform: 'translateX(0)' },
          '20%,60%':  { transform: 'translateX(-6px)' },
          '40%,80%':  { transform: 'translateX(6px)' },
        },
        fadeIn:  { from: { opacity: '0' }, to: { opacity: '1' } },
        fadeUp:  { from: { opacity: '0', transform: 'translateY(16px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        scaleIn: { from: { opacity: '0', transform: 'scale(.93)' }, to: { opacity: '1', transform: 'scale(1)' } },
        scanline:{ from: { top: '-10%' }, to: { top: '110%' } },
        glitch: {
          '0%,90%,100%': { transform: 'translate(0)' },
          '92%':         { transform: 'translate(-2px,1px)' },
          '94%':         { transform: 'translate(2px,-1px)' },
          '96%':         { transform: 'translate(-1px,2px)' },
        },
        checkPop: {
          '0%':   { transform: 'scale(0)' },
          '70%':  { transform: 'scale(1.35)' },
          '100%': { transform: 'scale(1)' },
        },
        panelIn: {
          from: { transform: 'translateX(100%)' },
          to:   { transform: 'translateX(0)' },
        },
        blink: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0' } },
      },
      animation: {
        slideInRight: 'slideInRight 0.32s cubic-bezier(.4,0,.2,1)',
        shake:        'shake 0.4s ease',
        fadeIn:       'fadeIn 0.2s ease',
        fadeUp:       'fadeUp 0.4s ease',
        scaleIn:      'scaleIn 0.25s cubic-bezier(.34,1.56,.64,1)',
        scanline:     'scanline 4s linear infinite',
        glitch:       'glitch 8s ease-in-out infinite',
        checkPop:     'checkPop 0.25s cubic-bezier(.34,1.56,.64,1)',
        panelIn:      'panelIn 0.32s cubic-bezier(.4,0,.2,1)',
        blink:        'blink 1.1s step-end infinite',
      },
    },
  },
  plugins: [require('@tailwindcss/line-clamp')],
}

export default config
