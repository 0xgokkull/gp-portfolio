module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0a0a1f",
        panel: "#14133a",
        line: "#2a2860",
        fg: "#f5f3ff",
        muted: "#a5a3d6",
        accent: "#5b6cff",
        purple: "#b44dff",
        hot: "#ff4fb8",
      },
      backgroundImage: {
        brand: "linear-gradient(100deg, #5b6cff, #b44dff 55%, #ff4fb8)",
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
