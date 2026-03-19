/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "#0F172A",
        card: "#1E293B",
        accent: "#2563EB",
      },
    },
  },
  plugins: [],
};

