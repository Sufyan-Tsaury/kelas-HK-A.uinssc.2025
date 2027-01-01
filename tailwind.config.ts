import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        sscasn: {
          primary: "#9A5B13",    // Coklat karamel-amber utama tombol & highlight
          hover: "#7A460C",      // Coklat tua hover tombol
          dark: "#5C320E",       // Coklat mahoni banner & aksen gelap
          navy: "#2C1A0E",       // Espresso gelap untuk teks judul utama
          soft: "#FDF3E6",       // Latar badge / pill aktif krem hangat
          border: "#EAD6BE",     // Garis tepi kartu & badge pasir hangat
          surface: "#FAF7F3",    // Latar belakang halaman gading hangat bersih
          card: "#FFFFFF",       // Putih bersih untuk card
          danger: "#E11D48",     // Merah aksen tanggal jadwal & tombol hapus
          dangerSoft: "#FFF1F2", // Latar lembut tombol hapus
        },
        // Alias kompatibilitas agar halaman lama tetap konsisten dengan tema coklat hangat
        uin: {
          primary: "#9A5B13",
          50: "#FAF7F3",
          100: "#FDF3E6",
          200: "#EAD6BE",
          300: "#DFB883",
          400: "#C98A32",
          500: "#9A5B13",
          600: "#7A460C",
          700: "#63380C",
          800: "#5C320E",
          900: "#2C1A0E",
          950: "#1D1008",
          accent: "#B87324",
          cream: "#FAF7F3",
          sand: "#F3ECE3",
          card: "#FFFFFF",
        },
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "Plus Jakarta Sans", "system-ui", "-apple-system", "sans-serif"],
        serif: ["var(--font-bitter)", "Bitter", "Georgia", "serif"],
      },
      boxShadow: {
        "sscasn-card": "0 4px 20px -2px rgba(44, 26, 14, 0.055), 0 1px 3px 0 rgba(44, 26, 14, 0.03)",
        "sscasn-pill": "0 2px 10px -1px rgba(154, 91, 19, 0.16)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "scale-up": {
          "0%": { opacity: "0", transform: "scale(0.97)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "fade-in": "fade-in 0.4s ease-out forwards",
        "scale-up": "scale-up 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards",
      },
    },
  },
  plugins: [],
};
export default config;
