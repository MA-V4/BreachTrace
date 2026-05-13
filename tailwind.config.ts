import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#07111f",
        panel: "#0d1b2e",
        panelSoft: "#12233a",
        accent: "#38bdf8",
        success: "#22c55e",
        warning: "#f59e0b",
        danger: "#ef4444",
      },
      boxShadow: {
        glow: "0 0 40px rgba(56, 189, 248, 0.15)",
        "glow-lg": "0 0 80px rgba(56, 189, 248, 0.2)",
        "glow-cta": "0 0 32px rgba(56, 189, 248, 0.25)",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-sky": "linear-gradient(135deg, #7dd3fc, #38bdf8, #22d3ee)",
      },
      animation: {
        "fade-up": "fadeUp 0.8s ease both",
        shimmer: "shimmer 3s ease infinite",
        scan: "scan 3s ease-in-out infinite",
      },
      keyframes: {
        fadeUp: {
          from: { opacity: "0", transform: "translateY(24px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(200%)" },
        },
        scan: {
          "0%": { top: "-4px", opacity: "0" },
          "10%": { opacity: "1" },
          "90%": { opacity: "1" },
          "100%": { top: "100%", opacity: "0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;