// Small command line client for one account: node scripts/me.mjs GET /api/me   |   node scripts/me.mjs POST /api/sync '{…}'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { homedir } from 'node:os'
const dir = `${homedir()}/.config/openlife`, url = process.env.OPENLIFE_URL ?? readFileSync(`${dir}/url`, 'utf8').trim()
export async function call(method, path, body) {
  const token = existsSync(`${dir}/token`) ? readFileSync(`${dir}/token`, 'utf8').trim() : ''
  const r = await fetch(url + path, { method, headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), ...(body ? { 'content-type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) }), t = await r.text()
  let j; try { j = JSON.parse(t) } catch { j = t }
  if (!r.ok) throw new Error(`${r.status} ${t.slice(0, 300)}`)
  return j
}
export const keep = (name, text) => writeFileSync(`${dir}/${name}`, text, { mode: 0o600 })
if (process.argv[1]?.endsWith('me.mjs')) { const [, , m, p, b] = process.argv; console.log(JSON.stringify(await call(m, p, b && JSON.parse(b)), null, 1)) }
