import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // listen on 0.0.0.0 so Docker can reach it
    port: 5173,
    allowedHosts: ['admin.amtulservices.com'],
  },
})
