/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        bg: '#F2F2F7',
        sep: '#E5E5EA',
        label2: '#8E8E93',
        ink: '#1C1C1E',
        a: '#FF3B30',
        b: '#0A84FF',
        c: '#FF9F0A',
        ok: '#34C759',
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,.04), 0 4px 16px rgba(0,0,0,.04)',
        float: '0 10px 30px rgba(0,0,0,.12)',
      },
      keyframes: {
        up: { from: { transform: 'translateY(100%)' }, to: { transform: 'translateY(0)' } },
        fade: { from: { opacity: '0' }, to: { opacity: '1' } },
      },
      animation: { up: 'up .28s cubic-bezier(.2,.9,.3,1)', fade: 'fade .2s ease-out' },
    },
  },
  plugins: [],
}
