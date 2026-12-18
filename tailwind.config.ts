import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        mania: '#D7193A',
        espresso: '#1E1916',
        ink: '#1A100E',
        cocoa: '#2A1A14',
        cream: '#F6F1E8',
        butter: '#F3C94E',
        forest: '#1B9A58',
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
