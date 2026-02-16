/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#8B0000',
        ink: '#111111',
        page: '#F7F6F3',
        success: '#2F6B4F',
        warning: '#B3832F',
      },
      fontFamily: {
        heading: ['Georgia', 'Times New Roman', 'serif'],
        body: [
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Inter',
          'sans-serif',
        ],
      },
      maxWidth: {
        text: '45rem', // 720px text blocks
      },
    },
  },
  plugins: [],
}

