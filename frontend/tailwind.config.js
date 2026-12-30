/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['selector', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Segoe UI', '-apple-system', 'BlinkMacSystemFont', 'Roboto', 'sans-serif'],
      },
      colors: {
        navy: {
          DEFAULT: '#192857',
          2: '#223572',
        },
        brand: {
          DEFAULT: '#1d6ff2',
          hover: '#1559cc',
        },
      },
    },
  },
  plugins: [],
};
