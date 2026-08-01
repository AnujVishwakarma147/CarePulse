import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          framework: ['react', 'react-dom', 'react-router-dom'],
          motion: ['motion'],
          realtime: ['socket.io-client']
        }
      }
    }
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    https: {
      pfx: fs.readFileSync('../certificates/appointment-local.pfx'),
      passphrase: 'appointment-local'
    }
  }
})
