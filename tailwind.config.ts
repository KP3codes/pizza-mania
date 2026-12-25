import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        mania: '#D94B43',
        espresso: '#1E1916',
        ink: '#140C0A',
        cocoa: '#2A1814',
        cream: '#F5F0E8',
        butter: '#F6E3B4',
        forest: '#1C3B28',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Impact', 'Arial Narrow', 'sans-serif'],
        serif: ['var(--font-serif)', 'Times New Roman', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        page: '1440px',
      },
    },
  },
  plugins: [],
}

export default config

