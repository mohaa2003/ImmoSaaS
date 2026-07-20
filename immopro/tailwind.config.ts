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
        primary: '#1E2B3A',
        'primary-hover': '#2D3F52',
        accent: '#5C7A6B',
        background: '#FAFAF8',
        surface: '#FFFFFF',
        border: '#E8E8E4',
        'text-primary': '#1A1A18',
        'text-secondary': '#6B6B68',
        'text-muted': '#9A9A96',
        tag: '#F0F0EC',
        'tag-text': '#4A4A46',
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
        sans: ['var(--font-jost)', 'sans-serif'],
        serif: ['var(--font-cormorant)', 'Georgia', 'serif'],
        heading: ['var(--font-cormorant)', 'Georgia', 'serif'],
        display: ['var(--font-cormorant)', 'Georgia', 'serif'],
        arabic: ['var(--font-arabic)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 8px 0 rgba(0,0,0,0.06), 0 1px 3px 0 rgba(0,0,0,0.04)',
        'card-hover': '0 8px 24px 0 rgba(0,0,0,0.10), 0 2px 8px 0 rgba(0,0,0,0.06)',
        'estate': '0 4px 20px 0 rgba(30,43,58,0.08)',
      },
      backgroundImage: {
        'hero-pattern': "url('/images/hero-bg.jpg')",
      },
    },
  },
  plugins: [],
}

export default config
