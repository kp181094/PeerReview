import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // ── Surfaces ────────────────────────────────────────────────────────
        // A four-step ramp, each step a small lift in luminance. Depth comes
        // from stacking these, not from drawing a box around everything.
        bg: "#08090B",
        surface: "#0E0F12",
        surface2: "#15161A",
        surface3: "#1C1D22",
        border: "#212228",
        borderHover: "#2E3038",

        // ── Text ────────────────────────────────────────────────────────────
        text: "#EDEDEF",
        textMuted: "#8F9096",
        textFaint: "#5E5F66",

        // ── Accent ──────────────────────────────────────────────────────────
        // Neutral: the interface is monochrome so the one saturated colour
        // (signal, below) always means something.
        accent: {
          DEFAULT: "#EDEDEF",
          light: "#FFFFFF",
          dark: "#8F9096",
        },
        accent2: {
          DEFAULT: "#C8C9CE",
          light: "#FFFFFF",
        },

        // ── Semantic ────────────────────────────────────────────────────────
        add: "#3DDC97",
        addbg: "rgba(61,220,151,0.12)",
        del: "#FB7185",
        delbg: "rgba(251,113,133,0.12)",
        gold: "#F5B944",

        // Signal green: an improved diff line, an accepted suggestion, a score
        // that went up. The brand colour earns its place by carrying meaning.
        signal: {
          DEFAULT: "#3DDC97",
          strong: "#16C784",
          soft: "rgba(61,220,151,0.10)",
          line: "rgba(61,220,151,0.22)",
        },

        // ── Legacy aliases ──────────────────────────────────────────────────
        // Older pages reference these names directly. Pointing them at the
        // palette above means the whole app inherits the theme without a
        // find/replace of every className.
        paper: "#08090B",
        paperdim: "#0E0F12",
        ink: "#EDEDEF",
        inkmuted: "#8F9096",
        line: "#212228",
        brand: {
          DEFAULT: "#EDEDEF",
          light: "#FFFFFF",
          dark: "#8F9096",
        },
      },

      fontFamily: {
        // One family for everything the user reads, one for anything that is
        // data. Two voices, no third.
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },

      // ── Type scale ────────────────────────────────────────────────────────
      // Tracking and leading are baked into each step. Large type needs
      // negative tracking to hold together; small type needs a little positive
      // to stay legible. Encoding that here means no page can get it wrong.
      fontSize: {
        "display-2xl": ["4.5rem", { lineHeight: "1.0", letterSpacing: "-0.04em", fontWeight: "620" }],
        "display-xl": ["3.5rem", { lineHeight: "1.04", letterSpacing: "-0.036em", fontWeight: "620" }],
        "display-lg": ["2.75rem", { lineHeight: "1.08", letterSpacing: "-0.032em", fontWeight: "620" }],
        "display-md": ["2.125rem", { lineHeight: "1.14", letterSpacing: "-0.028em", fontWeight: "620" }],
        "display-sm": ["1.625rem", { lineHeight: "1.2", letterSpacing: "-0.022em", fontWeight: "620" }],
        "title-lg": ["1.3125rem", { lineHeight: "1.3", letterSpacing: "-0.018em", fontWeight: "600" }],
        "title": ["1.0625rem", { lineHeight: "1.4", letterSpacing: "-0.012em", fontWeight: "600" }],
        "body-lg": ["1.0625rem", { lineHeight: "1.65", letterSpacing: "-0.005em" }],
        "body": ["0.9375rem", { lineHeight: "1.6", letterSpacing: "-0.003em" }],
        "body-sm": ["0.875rem", { lineHeight: "1.55", letterSpacing: "0" }],
        "caption": ["0.8125rem", { lineHeight: "1.45", letterSpacing: "0.003em" }],
        "micro": ["0.6875rem", { lineHeight: "1.4", letterSpacing: "0.01em" }],
      },

      borderRadius: {
        sm: "6px",
        DEFAULT: "8px",
        md: "10px",
        lg: "12px",
        xl: "16px",
        "2xl": "20px",
      },

      backgroundImage: {
        "accent-gradient": "linear-gradient(180deg, #FFFFFF 0%, #DCDCE1 100%)",
        "accent-gradient-soft":
          "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.015) 100%)",
        "glow-radial": "radial-gradient(circle at top, rgba(255,255,255,0.12), transparent 60%)",
      },

      boxShadow: {
        glow: "0 0 40px -8px rgba(255,255,255,0.22)",
        card: "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 8px 24px -12px rgba(0,0,0,0.6)",
        // Borderless elevation: a hairline top highlight plus depth, so a
        // surface reads as a plane catching light rather than a drawn box.
        raised: "0 1px 0 0 rgba(255,255,255,0.05) inset, 0 2px 8px -2px rgba(0,0,0,0.5)",
        lifted: "0 1px 0 0 rgba(255,255,255,0.06) inset, 0 18px 40px -18px rgba(0,0,0,0.85)",
        float: "0 1px 0 0 rgba(255,255,255,0.07) inset, 0 32px 70px -24px rgba(0,0,0,0.9)",
      },

      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.4s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [],
};
export default config;
