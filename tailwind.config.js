/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        blush: '#ffd6de',
        lavender: '#e6e0ff',
        peach: '#ffe9d1',
      },
    },
  },
  plugins: [],
}
