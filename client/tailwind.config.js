/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#075B58',
          dark: '#064A48',
          light: '#EBF3F2',
        },
        accent: {
          DEFAULT: '#D65A16',
          light: '#FDF1EA',
        },
        canvas: '#F5F7F7',
        ink: {
          DEFAULT: '#202626',
          secondary: '#737C7B',
        },
        line: '#E1E7E6',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(32, 38, 38, 0.04)',
      },
    },
  },
  plugins: [],
};
