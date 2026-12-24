import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FBF4EA',
        sand: '#F0E4D4',
        peach: {
          DEFAULT: '#F6CDB5',
          light: '#FBE3D2',
          dark: '#C96D4B',
        },
        sage: {
          DEFAULT: '#A9BFA3',
          light: '#D5E0CF',
        },
        forest: '#4E6B4F',
        cocoa: '#3B2F2A',
      },
      fontFamily: {
        heading: ['Fraunces', 'Georgia', 'serif'],
        body: ['"Nunito Sans"', 'system-ui', 'sans-serif'],
        urdu: ['"Noto Nastaliq Urdu"', 'serif'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
        'arch-t': '2.5rem 2.5rem 0 0',
        'arch-b': '0 0 2.5rem 2.5rem',
        'arch-t-lg': '3.5rem 3.5rem 1.5rem 1.5rem',
        'arch-b-lg': '1.5rem 1.5rem 3.5rem 3.5rem',
        pill: '9999px',
      },
      boxShadow: {
        // Only subtle soft shadow for floating layers (cart drawer, toast, dropdowns)
        floating: '0 12px 32px -4px rgba(59, 47, 42, 0.08), 0 4px 12px -2px rgba(59, 47, 42, 0.04)',
      },
    },
  },
  plugins: [],
};

export default config;
