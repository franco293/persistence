/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        'px-bg': '#0a0e17',
        'px-surface': '#111827',
        'px-border': '#1e293b',
        'px-cyan': '#00f0ff',
        'px-orange': '#ff6b35',
        'px-red': '#ff3366',
        'px-green': '#00ff88',
        'px-purple': '#a855f7',
        'px-amber': '#fbbf24',
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
        display: ['"Orbitron"', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
