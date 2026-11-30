import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        companion: {
          ink: "#172B2A",
          muted: "#667775",
          canvas: "#F5F7F3",
          sage: "#DCEAE3",
          accent: "#39796B"
        }
      }
    }
  },
  plugins: []
};

export default config;
