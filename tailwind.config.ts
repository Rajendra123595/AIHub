import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        aihub: {
          primary: '#4F8CFF',
          secondary: '#7C5CFF',
          accent: '#2EE6D6',
          dark: '#0B0F1A',
          card: '#121826',
          sidebar: '#0E1322',
          'text': '#F5F7FA',
          'text-muted': '#9AA4B2',
        },
      },
      backgroundImage: {
        'gradient-ai': 'linear-gradient(135deg, #4F8CFF 0%, #7C5CFF 100%)',
        'gradient-confidence': 'linear-gradient(90deg, #4F8CFF 0%, #2EE6D6 100%)',
      },
      boxShadow: {
        'ai-glow': '0 0 20px rgba(79, 140, 255, 0.25)',
        'ai-glow-strong': '0 0 28px rgba(79, 140, 255, 0.35)',
      },
    },
  },
  plugins: [],
};

export default config;
