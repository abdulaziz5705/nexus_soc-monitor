import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    // Allow access from any device on the network
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        // Backend must be running on port 8000 on the SAME machine
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
})