import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [['babel-plugin-react-compiler']],
      },
    }),
    tailwindcss(),
  ],
  server: {
    watch: {
      // use polling to improve file-change detection (useful on some filesystems/WSL)
      usePolling: true,
      // poll interval (ms) — smaller interval detects changes faster but uses more CPU
      interval: 100,
    },
    // expose server on network so Windows/WSL / other devices can access
    host: true,
    // fixed port to avoid auto-incrementing
    port: 5174,
    strictPort: true,
  },
})
