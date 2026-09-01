/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Panel palette lifted from the Esellerstore seller dashboard.
        brand: {
          50: '#eef5fd',
          100: '#d6e8fa',
          200: '#aed0f4',
          300: '#7fb3ec',
          400: '#5296e3',
          500: '#2f7fe8',
          600: '#2668c4',
          700: '#1f539c',
          800: '#1a4380',
          900: '#163a6d',
        },
        ink: {
          DEFAULT: '#243b53',
          soft: '#5a6a85',
          mute: '#8a97ab',
          line: '#e6ecf3',
        },
        canvas: '#f4f7fb',
        panel: '#e7eef7',
        success: '#2fa84f',
        warning: '#f0a92b',
        danger: '#e14b4b',
      },
      fontFamily: {
        sans: ['Poppins', 'Nunito Sans', 'Segoe UI', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(36, 59, 83, 0.08)',
        pop: '0 12px 28px rgba(36, 59, 83, 0.16)',
      },
      borderRadius: { card: '10px' },
    },
  },
  plugins: [],
};
