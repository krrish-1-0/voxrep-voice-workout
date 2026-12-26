/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "rgb(var(--rgb-canvas) / <alpha-value>)",
        surface: "rgb(var(--rgb-surface) / <alpha-value>)",
        "surface-2": "rgb(var(--rgb-surface-2) / <alpha-value>)",
        "surface-3": "rgb(var(--rgb-surface-3) / <alpha-value>)",
        line: "rgb(var(--rgb-line) / <alpha-value>)",
        "line-strong": "rgb(var(--rgb-line-strong) / <alpha-value>)",
        ink: "rgb(var(--rgb-ink) / <alpha-value>)",
        muted: "rgb(var(--rgb-muted) / <alpha-value>)",
        dim: "rgb(var(--rgb-dim) / <alpha-value>)",

        // Strictly semantic athletic studio accents
        active: "rgb(var(--rgb-active) / <alpha-value>)",
        "active-ink": "rgb(var(--rgb-active-ink) / <alpha-value>)",
        amber: "rgb(var(--rgb-amber) / <alpha-value>)",
        "amber-ink": "rgb(var(--rgb-amber-ink) / <alpha-value>)",
        crimson: "rgb(var(--rgb-crimson) / <alpha-value>)",
        "crimson-ink": "rgb(var(--rgb-crimson-ink) / <alpha-value>)",

        // Back-compat aliases mapped onto semantic tokens
        obsidian: "#0d0e11",
        volt: "rgb(var(--rgb-active) / <alpha-value>)",
        amberpulse: "rgb(var(--rgb-amber) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["Barlow Condensed", "Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [],
};
