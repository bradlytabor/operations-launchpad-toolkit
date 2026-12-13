import { defineConfig } from 'vite'

export default defineConfig({
  // Relative paths so the build works at the github.io project URL and the custom domain.
  base: './',
  server: { port: 5173 },
  build: { outDir: 'dist' },
})
