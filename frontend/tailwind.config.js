/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/**/*.{js,jsx,ts,tsx}',
    './src/app/**/*.{js,jsx,ts,tsx}',
    './src/components/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{html,js,tsx,jsx,ts}',
  ],
  theme: {
    extend: {
      colors: {
        primary: 'hsl(220, 90%, 56%)',
        secondary: 'hsl(340, 80%, 60%)',
        accent: 'hsl(45, 90%, 55%)',
      },
    },
  },
  plugins: [],
};
