import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { i18nPatterns } from './i18n-ast.ts'

/** Names every built file, so the service worker can keep the whole app from the first visit. */
const precache = (): Plugin => ({ name: 'precache', generateBundle(_, bundle) { this.emitFile({ type: 'asset', fileName: 'precache.json', source: JSON.stringify(Object.keys(bundle).filter(f => f.startsWith('assets/')).map(f => `/${f}`)) }) } })
export default defineConfig(({ mode }) => ({
  root: import.meta.dirname, plugins: [i18nPatterns(), react(), precache()], define: { __MOBILE__: mode === 'mobile', __APP_VERSION__: JSON.stringify(process.env.OL_VERSION_NAME ?? process.env.npm_package_version ?? '0.1.0') },
  server: { port: 5199, host: '127.0.0.1', proxy: { '/api': 'http://127.0.0.1:7012', '/oauth': 'http://127.0.0.1:7012' } },
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
}))
