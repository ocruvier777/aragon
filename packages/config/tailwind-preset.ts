import type { Config } from "tailwindcss";

/**
 * Preset compartido de Aragón.
 * Define los tokens de marca (colores + fuentes). Cada app aporta su propio
 * `content` y, si lo necesita, extiende el theme.
 *
 * Las fuentes se resuelven vía variables CSS que cada app declara con
 * `next/font` en su layout: --font-heading (Montserrat) y --font-body (Inter).
 */
const preset: Omit<Config, "content"> = {
  theme: {
    extend: {
      colors: {
        aragon: {
          blue: "#0A2342",
          asphalt: "#2D3134",
          silver: "#8C9398",
          "silver-light": "#D0D5DA",
          green: "#0A7E42",
          amber: "#D97706",
          red: "#DC2626",
          info: "#2563EB",
        },
      },
      fontFamily: {
        heading: ["var(--font-heading)", "Montserrat", "sans-serif"],
        body: ["var(--font-body)", "Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default preset;
