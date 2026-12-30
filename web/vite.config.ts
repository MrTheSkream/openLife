import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
export default defineConfig(({ mode }) => ({
  root: import.meta.dirname, plugins: [react()], define: { __MOBILE__: mode === 'mobile', __APP_VERSION__: JSON.stringify(process.env.OL_VERSION_NAME ?? process.env.npm_package_version ?? '0.1.0') },
  server: { port: 5199, host: '127.0.0.1', proxy: { '/api': 'http://127.0.0.1:7012', '/oauth': 'http://127.0.0.1:7012' } },
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
}))
