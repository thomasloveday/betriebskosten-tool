import type { Config } from "tailwindcss"

const config = {
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  prefix: "",
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-inter)", "sans-serif"],
        mono: ["ui-monospace", "SF Mono", "Menlo", "monospace"],
      },
      colors: {
        // Palette of the redesigned demo. Cost-type colours are shared by every chart.
        bk: {
          paper: "#F6F5F1",
          ink: "#17191E",
          line: "#E4E4E0",
          rule: "#ECEBE6",
          soft: "#F1F0EC",
          control: "#CFCFC9",
          body: "#3D424B",
          sub: "#4A505A",
          muted: "#5A606B",
          faint: "#8A8F98",
          save: "#1D6B45",
          cost: "#A3361B",
          heat: "#E3A21A",
          hot: "#C8551F",
          cold: "#2F7CC0",
          other: "#B9BEC6",
          fixed: "#C9CCD2",
          link: "#1F5C99",
        },
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config
