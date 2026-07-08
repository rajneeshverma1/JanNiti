import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "smoky-black": "#11120D",
        "olive-drab": "#565449",
        bone: "#D8CFBC",
        "floral-white": "#FFFBF4",
        "stamp-red": "#8A2E2E",
      },
      fontFamily: {
        serif: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-source-serif)", "serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
