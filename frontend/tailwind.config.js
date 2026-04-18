/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      colors: {
        glass: {
          white: "rgba(255,255,255,0.08)",
          white2: "rgba(255,255,255,0.14)",
          white3: "rgba(255,255,255,0.22)",
          border: "rgba(255,255,255,0.15)",
          border2: "rgba(255,255,255,0.25)",
        },
      },
      backdropBlur: {
        xs: "4px",
        sm: "8px",
        md: "16px",
        lg: "28px",
        xl: "48px",
      },
      animation: {
        "float-slow": "floatSlow 18s ease-in-out infinite alternate",
        "float-fast": "floatFast 11s ease-in-out infinite alternate",
        "float-med": "floatMed 14s ease-in-out infinite alternate",
        "fade-in": "fadeIn 0.5s ease forwards",
        "slide-up": "slideUp 0.45s cubic-bezier(.4,0,.2,1) forwards",
        "pulse-glow": "pulseGlow 3s ease-in-out infinite",
        spin: "spin 1s linear infinite",
      },
      keyframes: {
        floatSlow: {
          "0%": { transform: "translate(0,0) scale(1)" },
          "100%": { transform: "translate(60px,-80px) scale(1.15)" },
        },
        floatFast: {
          "0%": { transform: "translate(0,0) scale(1)" },
          "100%": { transform: "translate(-80px,60px) scale(1.2)" },
        },
        floatMed: {
          "0%": { transform: "translate(0,0) scale(1.05)" },
          "100%": { transform: "translate(40px,90px) scale(0.9)" },
        },
        fadeIn: { "0%": { opacity: 0 }, "100%": { opacity: 1 } },
        slideUp: {
          "0%": { opacity: 0, transform: "translateY(20px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        pulseGlow: {
          "0%,100%": { opacity: 0.6 },
          "50%": { opacity: 1 },
        },
        spinSlow: {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
      },
      animation: {
        "spin-slow": "spinSlow 12s linear infinite",
      },
    },
  },
  plugins: [],
};
