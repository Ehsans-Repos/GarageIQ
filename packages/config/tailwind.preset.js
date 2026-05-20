/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#022448", foreground: "#ffffff" },
        secondary: { DEFAULT: "#0b61a1", foreground: "#ffffff" },
        surface: { DEFAULT: "#faf9fc", container: "#eeedf1" },
        "on-surface": "#1a1c1e",
        "on-surface-variant": "#43474e",
        outline: "#74777f",
        error: "#ba1a1a",
      },
      fontFamily: {
        display: ["var(--font-manrope)", "Manrope", "sans-serif"],
        body: ["var(--font-inter)", "Inter", "sans-serif"],
      },
      borderRadius: {
        card: "12px",
        chip: "9999px",
      },
    },
  },
};
