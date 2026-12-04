import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // served from https://marceljager.github.io/gift-tracker/ in production
  base: process.env.GITHUB_PAGES ? '/gift-tracker/' : '/',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': new URL('./src', import.meta.url).pathname } },
})
