import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base so the build works at a domain root or under /repo-name/ on GitHub Pages.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1200 },
})
