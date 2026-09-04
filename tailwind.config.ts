import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#FBF8F3",
        ink: "#211B2E",
        coral: {
          50: "#FFF3EF",
          100: "#FFE2D8",
          300: "#FFA98D",
          500: "#FF6B4A",
          600: "#F0502D",
          700: "#C43E20",
        },
        plum: {
          50: "#F5F1FA",
          100: "#E7DDF5",
          300: "#B79AE0",
          500: "#7C4FC7",
          600: "#6438A8",
          700: "#4E2C82",
        },
        sunny: {
          100: "#FFF3C4",
          300: "#FFE07A",
          500: "#FFC93C",
        },
        mint: {
          50: "#EEFBF5",
          100: "#D6F5E6",
          300: "#8CE0BB",
          500: "#3BC186",
          600: "#2AA06E",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl2: "1.25rem",
        "3xl": "1.75rem",
      },
      boxShadow: {
        soft: "0 2px 8px rgba(33, 27, 46, 0.06)",
        card: "0 4px 20px rgba(33, 27, 46, 0.08)",
        lift: "0 12px 32px rgba(33, 27, 46, 0.14)",
      },
    },
  },
  plugins: [],
};

export default config;
