/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: '#1F5135',
        'primary-tint': '#E8F0EA',
        background: '#FAFAF7',
        text: '#1C1C1A',
        muted: '#6B6B66',
        border: '#E4E4DF',
        warning: '#B45309',
        danger: '#B42318',
        success: '#1F7A3E',
      },
      borderRadius: {
        DEFAULT: '6px',
        md: '6px',
        lg: '6px',
      },
      boxShadow: {
        none: 'none',
      },
    },
  },
  plugins: [],
};
