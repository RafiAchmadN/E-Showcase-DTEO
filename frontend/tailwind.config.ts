import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#EBF0F7',
          100: '#D6E1EF',
          200: '#ADC3DF',
          300: '#85A5CF',
          400: '#5C87BF',
          500: '#1A4B8C',
          600: '#0D3B7A',
          700: '#0A2F63',
          800: '#07234A',
          900: '#041732',
          DEFAULT: '#0D3B7A',
        },
        accent: {
          DEFAULT: '#C75B12',
          light: '#E8732E',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          muted: '#F8F9FA',
          hover: '#F1F3F5',
          border: '#E5E7EB',
        },
        status: {
          success: '#16A34A',
          warning: '#F59E0B',
          error: '#DC2626',
          info: '#2563EB',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        container: '1280px',
      },
    },
  },
  plugins: [],
};

export default config;
