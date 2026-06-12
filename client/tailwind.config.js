/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        whatsapp: {
          green: "#25D366",
          dark: "#075E54",
          light: "#DCF8C6",
          teal: "#128C7E",
          blue: "#34B7F1",
        },
        chat: {
          bg: "#0b141a",
          sidebar: "#111b21",
          panel: "#202c33",
          input: "#2a3942",
          hover: "#182229",
          border: "#2a3942",
          outgoing: "#005c4b",
          incoming: "#202c33",
        },
      },
      animation: {
        "bounce-slow": "bounce 2s infinite",
        "pulse-dot": "pulse 1.5s infinite",
      },
    },
  },
  plugins: [],
};
