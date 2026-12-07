/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Warm Alabaster & Studio Slate Palette (novira_minimalist_design_system.md)
        alabaster: '#FAF9F6',   // Primary Canvas
        linen: '#F2EFE9',       // Card / 3D Stage Surface
        ivory: '#FFFFFF',       // Elevated Panel / Modal Right Side
        charcoal: '#1C1B1A',    // Primary Text
        stone: '#6E6A64',       // Secondary Text
        espresso: '#2C2520',    // Primary Brand CTA
        'sage-emerald': '#1F7A4C', // WhatsApp Order CTA
        sand: '#E5E0D8',        // Borders & Dividers
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', '"DM Sans"', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        novira: '1280px',
        modal: '1040px',
      },
      borderRadius: {
        card: '12px',
        btn: '8px',
      },
      transitionTimingFunction: {
        'novira-zoom': 'cubic-bezier(0.25, 1, 0.5, 1)',
      },
      boxShadow: {
        studio: '0 20px 50px -12px rgba(28, 27, 26, 0.14)',
        card: '0 4px 20px -4px rgba(28, 27, 26, 0.05)',
      },
    },
  },
  plugins: [],
};
