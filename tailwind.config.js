/** @type {import('tailwindcss').Config} */
import PrimeUI from 'tailwindcss-primeui';

export default {
   content: [
    "./index.html",
    "./src/**/*.{vue,js,ts}",
  ],
  theme: {
       fontFamily: {
        primary: ['DM Sans', 'sans-serif'],
        secondary: ['Rubik', 'sans-serif'],
        tertiary: ['Inter', 'sans-serif'],
      },
    extend: {
      colors: {
        dark: '#101010',
        light: '#FAFAFA',
        green: '#9B6BFF',
        lime: '#C2A4FF',
        grey: '#DDF9EB',
        'gradient-start': '#292c29', 
        'gradient-center': '#1f2221', 
        'gradient-end': '#161818', 
        'grey-dark': '#4B5563',
        'grey-medium': '#252628',
        'pagination-grey': '#9CA3AF',
        'lighter': '#E8E8E8'
      },
    },
  plugins: [PrimeUI],
  }
}
