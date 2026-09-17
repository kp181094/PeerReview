import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Base surfaces — true near-black, layered depth
        bg: "#08080B",
        surface: "#111114",
        surface2: "#18181D",
        surface3: "#212127",
        border: "#26262E",
        borderHover: "#34343E",

        // Text
        text: "#F3F3F6",
        textMuted: "#96969F",
        textFaint: "#5C5C66",

        // Accent — monochrome white → gray gradient identity (matches the
        // black/white reference aesthetic). Semantic colors below (add/del/
        // gold) stay in color since they carry real meaning (diff state,
        // rating) rather than brand decoration.
        accent: {
          DEFAULT: "#E4E4E9",
          light: "#FFFFFF",
          dark: "#8A8A93",
        },
        accent2: {
          DEFAULT: "#C4C4CC",
          light: "#FFFFFF",
        },

        // Semantic (diff / status) — tuned for dark backgrounds
        add: "#34D399",
        addbg: "rgba(52,211,153,0.12)",
        del: "#FB7185",
        delbg: "rgba(251,113,133,0.12)",
        gold: "#FBBF24",

        // Brand accent — green carries real meaning here: it is the colour of
        // an improved line in a diff, an accepted suggestion, an offer. Using
        // it as the accent makes the brand colour mean something instead of
        // decorating. `add` above is the same hue, kept for diff rendering.
        signal: {
          DEFAULT: "#34D399",
          strong: "#10B981",
          soft: "rgba(52,211,153,0.10)",
          line: "rgba(52,211,153,0.22)",
        },

        // Legacy token names (used throughout existing pages) — aliased to
        // the dark palette so every page inherits the new theme without a
        // full find/replace of every className.
        paper: "#08080B",
        paperdim: "#111114",
        ink: "#F3F3F6",
        inkmuted: "#96969F",
        line: "#26262E",
        brand: {
          DEFAULT: "#E4E4E9",
          light: "#FFFFFF",
          dark: "#8A8A93",
        },
      },
      fontFamily: {
        // Editorial display face — marketing headlines only, never app chrome.
        serif: ["var(--font-serif)", "Georgia", "serif"],
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        sm: "6px",
        DEFAULT: "10px",
        md: "12px",
        lg: "16px",
        xl: "20px",
      },
      backgroundImage: {
        "accent-gradient": "linear-gradient(135deg, #FFFFFF 0%, #9A9AA3 100%)",
        "accent-gradient-soft": "linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.03) 100%)",
        "glow-radial": "radial-gradient(circle at top, rgba(255,255,255,0.14), transparent 60%)",
      },
      boxShadow: {
        glow: "0 0 40px -8px rgba(255,255,255,0.25)",
        card: "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 8px 24px -12px rgba(0,0,0,0.6)",
        // Borderless elevation: separates surfaces with a hairline top highlight
        // and depth instead of a 1px box, so sections read as planes not boxes.
        raised: "0 1px 0 0 rgba(255,255,255,0.05) inset, 0 2px 8px -2px rgba(0,0,0,0.5)",
        lifted: "0 1px 0 0 rgba(255,255,255,0.06) inset, 0 18px 40px -18px rgba(0,0,0,0.85)",
        float: "0 1px 0 0 rgba(255,255,255,0.07) inset, 0 32px 70px -24px rgba(0,0,0,0.9)",
      },
    },
  },
  plugins: [],
};
export default config;
