import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        mania: '#D91E18',
        espresso: '#1E1916',
        ink: '#14100E',
        butter: '#F5E6A8',
        forest: '#18392B',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Impact', 'Arial Narrow', 'sans-serif'],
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
