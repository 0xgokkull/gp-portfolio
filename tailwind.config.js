module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#ffffff",
        panel: "#f4f6fb",
        line: "#e2e7f1",
        fg: "#0a1a3f",
        muted: "#4a5878",
        accent: "#1e40af",
        gold: "#d4a017",
        hot: "#ffc83d",
      },
      backgroundImage: {
        brand: "linear-gradient(100deg, #8a5a00, #c9962b 45%, #e8b23a)",
      },
      fontFamily: {
        display: ["Unbounded", "sans-serif"],
        body: ["Manrope", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
