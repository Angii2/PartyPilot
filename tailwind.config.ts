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
        // Party Pilot brand teal - the octopus mark, mascot chip and brand
        // accents live in this color; product actions keep using coral so
        // the rebrand doesn't require re-tuning every button in the app.
        // Colors taken from the Party Pilot logo. The `octivo` scale keeps its
        // name so existing classes keep working, but now matches the logo teal.
        octivo: {
          50: "#E1F7FD",
          100: "#C6ECF2",
          300: "#7CC3C2",
          500: "#22807F",
          600: "#1B6B6A",
          700: "#145352",
        },
        brand: {
          teal: "#22807F",
          pink: "#DC447D",
          gold: "#E0A03A",
          sky: "#E1F7FD",
        },
      },
      // Icons use h-4.5 / w-4.5; Tailwind has no 4.5 step by default, so
      // without this they silently fell back to lucide's 24px default.
      spacing: {
        "4.5": "1.125rem",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        logo: ["var(--font-logo)", "var(--font-sans)", "system-ui", "sans-serif"],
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
      keyframes: {
        "octivo-float": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-3px)" },
        },
        "okti-bob": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-4%)" },
        },
        "okti-wiggle": {
          "0%, 100%": { transform: "rotate(0deg) scaleY(1)" },
          "25%": { transform: "rotate(-4deg) scaleY(0.96)" },
          "75%": { transform: "rotate(4deg) scaleY(1.04)" },
        },
        storybar: {
          "0%": { width: "0%" },
          "100%": { width: "100%" },
        },
        confetti: {
          "0%": { transform: "translateY(-20px) rotate(0deg)", opacity: "1" },
          "100%": { transform: "translateY(420px) rotate(540deg)", opacity: "0" },
        },
        "okti-pop": {
          "0%": { opacity: "0", transform: "translateY(12px) scale(0.96)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "octivo-pulse": {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.55", transform: "scale(0.92)" },
        },
      },
      animation: {
        "octivo-float": "octivo-float 3.2s ease-in-out infinite",
        "octivo-pulse": "octivo-pulse 1s ease-in-out infinite",
        "okti-bob": "okti-bob 3.4s ease-in-out infinite",
        "okti-wiggle": "okti-wiggle 0.7s ease-in-out infinite",
        "okti-pop": "okti-pop 0.25s ease-out both",
        confetti: "confetti 1.6s ease-in forwards",
        storybar: "storybar 3.2s linear forwards",
      },
    },
  },
  plugins: [],
};

export default config;
