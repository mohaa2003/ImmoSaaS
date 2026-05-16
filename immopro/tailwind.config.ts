// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#f0f7f4',
          100: '#dcede5',
          200: '#bbdacc',
          300: '#8ec0aa',
          400: '#5da086',
          500: '#3a826a',
          600: '#2b6955',
          700: '#245546',
          800: '#1e4438',
          900: '#193830',
          950: '#0d201b',
        },
        gold: {
          50:  '#fdfbeb',
          100: '#faf4c7',
          200: '#f5e793',
          300: '#eed355',
          400: '#e6be2a',
          500: '#d4a61a',
          600: '#b88213',
          700: '#925f13',
          800: '#784b17',
          900: '#663e19',
          950: '#3c200a',
        },
        neutral: {
          50:  '#f8f9f8',
          100: '#f0f1f0',
          200: '#e3e5e3',
          300: '#cdd0cd',
          400: '#a8ada8',
          500: '#878d87',
          600: '#6b706b',
          700: '#575c57',
          800: '#494d49',
          900: '#3d413d',
          950: '#252725',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Georgia', 'serif'],
        arabic: ['var(--font-arabic)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 8px 0 rgba(0,0,0,0.06), 0 1px 3px 0 rgba(0,0,0,0.04)',
        'card-hover': '0 8px 24px 0 rgba(0,0,0,0.10), 0 2px 8px 0 rgba(0,0,0,0.06)',
        'estate': '0 4px 20px 0 rgba(58,130,106,0.12)',
      },
      backgroundImage: {
        'hero-pattern': "url('/images/hero-bg.jpg')",
        'mesh-gradient': 'radial-gradient(at 40% 20%, hsla(158,56%,36%,0.15) 0px, transparent 50%), radial-gradient(at 80% 0%, hsla(43,74%,49%,0.1) 0px, transparent 50%)',
      },
    },
  },
  plugins: [],
}

export default config
