import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { i18nPatterns } from './i18n-ast.ts'

/** Names every built file, so the service worker can keep the whole app from the first visit. */
const precache = (): Plugin => ({ name: 'precache', generateBundle(_, bundle) { this.emitFile({ type: 'asset', fileName: 'precache.json', source: JSON.stringify(Object.keys(bundle).filter(f => f.startsWith('assets/')).map(f => `/${f}`)) }) } })
/** The app opens with the everyday exercises only; lib/catalog.ts fetches the other tables and moves once it is on screen. */
const lightStart = (): Plugin => ({ name: 'light-start', enforce: 'pre', async load(id) {
  const f = id.split('?')[0]!.replaceAll('\\', '/')
  if (f.endsWith('/web/src/anim/more.ts')) return 'export const MORE = {}'
  if (!f.endsWith('/shared/src/catalog/first.ts')) return null
  const [{ buildAll }, { toRow }, { COMMON }] = await Promise.all(['tables', 'rows', 'common'].map(n => import(`${import.meta.dirname}/../shared/src/catalog/${n}.ts`)))
  return `import { fromRow } from './rows.ts'\nexport const FIRST = ${JSON.stringify(buildAll().filter((e: { id: string }) => COMMON.has(e.id)).map(toRow).join('\n'))}.split('\\n').map(fromRow)`
} })
/** The online demo says what it is, to people and to the sites that show a preview of the link. */
const demoPage = (): Plugin => ({ name: 'demo-page', transformIndexHtml: html => {
  const title = 'openLife demo: food, training, sleep and weight in one app', text = 'Try openLife in your browser with invented data. Free, open source, on your own server.', url = 'https://mrtheskream.github.io/openLife/'
  return html.replace('<html lang="fr">', '<html lang="en">').replace('<title>openLife</title>', `<title>${title}</title>\n<meta name="description" content="${text}">\n<link rel="canonical" href="${url}">\n<meta property="og:type" content="website"><meta property="og:title" content="${title}"><meta property="og:description" content="${text}"><meta property="og:url" content="${url}"><meta property="og:image" content="${url}preview.jpg"><meta name="twitter:card" content="summary_large_image">`).replace(/<link rel="manifest"[^>]*>\n/, '')
} })
export default defineConfig(({ mode }) => ({
  root: import.meta.dirname, base: mode === 'demo' ? '/openLife/' : '/', plugins: [lightStart(), i18nPatterns(), react(), precache(), ...(mode === 'demo' ? [demoPage()] : [])], define: { __MOBILE__: mode === 'mobile', __DEMO__: mode === 'demo', __APP_VERSION__: JSON.stringify(process.env.OL_VERSION_NAME ?? process.env.npm_package_version ?? '0.1.0') },
  server: { port: 5199, host: '127.0.0.1', proxy: { '/api': 'http://127.0.0.1:7012', '/oauth': 'http://127.0.0.1:7012' } },
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
}))
