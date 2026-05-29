import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        onyx: {
          900: "#06070a",
          800: "#0b0e14",
          700: "#11151e",
          600: "#171c28",
          500: "#222838",
          400: "#2e3547",
        },
        gold: {
          light: "#e6cd86",
          DEFAULT: "#c9a14a",
          dark: "#8f6f2c",
        },
        jewel: {
          light: "#5fd3d3",
          DEFAULT: "#2bb3b3",
          dark: "#178a8a",
        },
        parchment: "#e9e3d4",
        mist: "#9aa0ad",
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        serif: ["var(--font-display)", "Georgia", "serif"],
      },
      boxShadow: {
        gold: "0 0 0 1px rgba(201,161,74,0.25), 0 8px 30px -12px rgba(201,161,74,0.25)",
      },
    },
  },
  plugins: [],
};

export default config;
