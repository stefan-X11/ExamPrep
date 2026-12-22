import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#ecfdf3",
          100: "#d1fadf",
          500: "#12b76a",
          600: "#079455",
          700: "#067647",
          800: "#085d3a",
          900: "#074d31",
        },
      },
    },
  },
  plugins: [],
};

export default config;
