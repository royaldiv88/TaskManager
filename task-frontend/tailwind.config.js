/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // New distinctive brand
        brand: "#7C3AED",      // violet main
        coral: "#FF6B4A",      // warm accent
        mint: "#2DD4BF",       // secondary accent
        slate900: "#0f172a",
        bgsoft: "#f7f9fb",
      },
      borderRadius: {
        xl: "1rem",
        lg: "0.75rem",
      },
      boxShadow: {
        soft: "0 10px 30px rgba(15, 23, 42, 0.06)",
        glow: "0 8px 30px rgba(124,58,237,0.12)",
      },
      fontFamily: {
        display: ["Inter", "ui-sans-serif", "system-ui"],
      },
    },
  },
  plugins: [],
};
