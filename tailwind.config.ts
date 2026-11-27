import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#000000", soft: "#52525b", faint: "#a1a1aa" },
        line: "#ececf0",
        brand: { DEFAULT: "#2563ff", dark: "#1d4fd8" },
        surface: "#f7f7f9",
        pastel: {
          mint: "#d9f2e6",
          peach: "#ffe3d3",
          lavender: "#e6e0fa",
          sky: "#dbeafb",
          butter: "#fff3c9",
          rose: "#fbdfe8",
          sand: "#f1e4d3",
          sage: "#dcebd3",
          stone: "#e8e8ee",
        },
      },
      fontFamily: {
        sans: ["Manrope Variable", "system-ui", "sans-serif"],
      },
      fontSize: {
        amount: ["3.5rem", { lineHeight: "1", letterSpacing: "-0.04em", fontWeight: "600" }],
        "amount-lg": ["4.5rem", { lineHeight: "1", letterSpacing: "-0.045em", fontWeight: "600" }],
      },
      borderRadius: { chip: "9999px", card: "1.75rem" },
      spacing: {
        "safe-top": "env(safe-area-inset-top)",
        "safe-bottom": "env(safe-area-inset-bottom)",
      },
      maxWidth: { app: "34rem" },
      boxShadow: { key: "0 1px 2px rgba(0,0,0,0.05)", save: "0 10px 24px -8px rgba(37,99,255,0.55)" },
    },
  },
  plugins: [],
};

export default config;
