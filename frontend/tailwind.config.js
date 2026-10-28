/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gov: {
          bg: '#F5F7FA',
          card: '#FFFFFF',
          'card-subtle': '#F8FAFC',
          muted: '#EDF2F7',
          border: '#DCE4EC',
          'border-subtle': '#E9EFF5',
          text: '#172B3A',
          'text-secondary': '#4A5D70',
          'text-muted': '#718294',
        },
        navy: {
          50: '#F0F5FA',
          100: '#DCE8F3',
          200: '#BCD3E6',
          300: '#8FB4D4',
          400: '#548BBF',
          500: '#2A6496',
          600: '#1F507C',
          700: '#174A70',
          800: '#123753',
          900: '#0E293F',
          950: '#081928',
        },
        teal: {
          50: '#E8F6F3',
          100: '#CEEFE8',
          200: '#A4DFD3',
          500: '#0E937E',
          600: '#087F6A',
          700: '#066353',
          800: '#044B3F',
          900: '#02332B',
        },
      },
      fontFamily: {
        sans: ['Manrope', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'gov-sm': '0 1px 2px 0 rgba(16, 37, 66, 0.05)',
        'gov': '0 2px 6px -1px rgba(16, 37, 66, 0.08), 0 2px 4px -2px rgba(16, 37, 66, 0.05)',
        'gov-md': '0 4px 12px -2px rgba(16, 37, 66, 0.08), 0 2px 6px -2px rgba(16, 37, 66, 0.04)',
        'gov-lg': '0 10px 25px -5px rgba(16, 37, 66, 0.1), 0 8px 10px -6px rgba(16, 37, 66, 0.04)',
      }
    },
  },
  plugins: [],
}
