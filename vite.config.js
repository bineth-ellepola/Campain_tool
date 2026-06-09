import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/fineract-provider': {
        target: 'https://sejaya-uat.finflux.io',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/fineract-provider/, '/fineract-provider'),
        secure: false,
      },
    },
  },
})
