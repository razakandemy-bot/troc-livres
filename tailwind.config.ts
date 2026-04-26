import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Palette inspirée des tissus pagne et de la terre béninoise
        primary: {
          50: "#fef7ec",
          100: "#fcecd0",
          200: "#f8d69d",
          300: "#f3b860",
          400: "#ee9a37",
          500: "#e8801f",
          600: "#d96416",
          700: "#b44a15",
          800: "#923c19",
          900: "#783218",
        },
        secondary: {
          50: "#f0f7f4",
          100: "#dcebe2",
          500: "#3b8c5c",
          600: "#2d6e47",
          700: "#235739",
        },
        accent: "#c2410c",
      },
      fontFamily: {
        sans: ["system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
      maxWidth: { content: "32rem" },
    },
  },
  plugins: [],
} satisfies Config;
