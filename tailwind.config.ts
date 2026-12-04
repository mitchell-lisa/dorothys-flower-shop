import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        /* Neutral ground so photography supplies the color. The accent inks stay quiet. */
        paper: "#FFFFFF",
        bone: "#F4F4F2",
        ink: "#111111",
        mute: "#767676",
        line: "#E3E3E0",
        walnut: "#5B3F2A",
        oxblood: "#5C1F1F",
        forest: "#233D2E",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Helvetica Neue", "Helvetica", "Arial", "sans-serif"],
        serif: ["var(--font-serif)", "Iowan Old Style", "Georgia", "serif"],
      },
      letterSpacing: {
        label: ".14em",
        wide: ".08em",
      },
      maxWidth: { shell: "1600px", text: "34rem" },
      transitionTimingFunction: {
        out: "cubic-bezier(.22,.61,.36,1)",
      },
    },
  },
  plugins: [],
};

export default config;
