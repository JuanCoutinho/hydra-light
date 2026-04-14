/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        hydra: {
          dark: "#0a0a0a",
          card: "#121212",
          border: "#1f1f1f",
          accent: "#2ecc71",
        }
      }
    },
  },
  plugins: [],
}
