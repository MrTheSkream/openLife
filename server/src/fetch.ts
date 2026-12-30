import { lookup } from 'node:dns'
import { BlockList, isIP } from 'node:net'
import { request as plainRequest } from 'node:http'
import { request as plain } from 'node:http'
import { request } from 'node:https'
import { config } from './config.ts'

// Addresses someone gives us must never reach this machine or the network around it.
const blocked = new BlockList()
for (const [a, n] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4]] as const) blocked.addSubnet(a, n, 'ipv4')
for (const [a, n] of [['::', 128], ['::1', 128], ['64:ff9b::', 96], ['100::', 64], ['2001:db8::', 32], ['2002::', 16], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8]] as const) blocked.addSubnet(a, n, 'ipv6')
export const isPublic = (ip: string) => { const v = isIP(ip); return v === 4 ? !blocked.check(ip, 'ipv4') : v === 6 ? !blocked.check(ip, 'ipv6') && !/^::ffff:/i.test(ip) : false }

/** The address is checked at the moment of connecting, so a name cannot change its mind in between. */
export function safeGet(url: string, o: { max?: number, hops?: number } = {}): Promise<{ text: string, type: string, url: string }> {
  return new Promise((ok, no) => {
    let u: URL; try { u = new URL(url) } catch { return no(new Error('address')) }
    if (u.protocol !== 'https:' || u.username || (u.port && u.port !== '443') || (isIP(u.hostname.replace(/^\[|\]$/g, '')) && !isPublic(u.hostname.replace(/^\[|\]$/g, '')))) return no(new Error('address'))
    const req = request(u, { timeout: 10000, headers: { 'user-agent': 'openLife/0.1 (recipe import)', accept: 'text/html,application/xhtml+xml', 'accept-language': 'fr,en;q=0.7', 'accept-encoding': 'identity' },
      lookup: (host, opt, cb) => lookup(host, { ...opt, all: true }, (e, l) => { if (e) return cb(e, '', 0); if (!l.length || l.some(a => !isPublic(a.address))) return cb(new Error('address'), '', 0); if ((opt as any).all) (cb as any)(null, l); else cb(null, l[0]!.address, l[0]!.family) }) }, res => {
      const to = res.headers.location
      if (res.statusCode! >= 300 && res.statusCode! < 400 && to) { res.destroy(); if ((o.hops ?? 3) <= 0) return no(new Error('redirects')); return safeGet(new URL(to, u).href, { ...o, hops: (o.hops ?? 3) - 1 }).then(ok, no) }
      if (res.statusCode !== 200) { res.destroy(); return no(new Error(`status ${res.statusCode}`)) }
      const parts: Buffer[] = []; let n = 0
      res.on('data', (c: Buffer) => { n += c.length; if (n > (o.max ?? 4e6)) { res.destroy(); no(new Error('size')) } else parts.push(c) })
      res.on('end', () => ok({ text: Buffer.concat(parts).toString('utf8'), type: res.headers['content-type'] ?? '', url: u.href })); res.on('error', no)
    })
    req.on('timeout', () => req.destroy(new Error('timeout'))); req.on('error', no); req.end()
    setTimeout(() => req.destroy(new Error('timeout')), 20000).unref()
  })
}
/** The home or office network: reachable only when the person running the server says so. Never link-local, where clouds keep their secrets. */
const lan = new BlockList()
for (const [a, n] of [['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['172.16.0.0', 12], ['192.168.0.0', 16]] as const) lan.addSubnet(a, n, 'ipv4')
for (const [a, n] of [['::1', 128], ['fc00::', 7]] as const) lan.addSubnet(a, n, 'ipv6')
export const isLan = (ip: string) => { const v = isIP(ip); return v === 4 ? lan.check(ip, 'ipv4') : v === 6 ? lan.check(ip, 'ipv6') : false }
/** Sends JSON to a service an administrator chose. HTTPS on the open internet, plain HTTP only inside the local network, no redirects. */
export function safeJson(url: string, o: { method?: 'GET' | 'POST', headers?: Record<string, string>, body?: unknown, local?: boolean, timeoutMs?: number, max?: number, signal?: AbortSignal | undefined } = {}): Promise<{ status: number, json: any }> {
  return new Promise((ok, no) => {
    let u: URL; try { u = new URL(url) } catch { return no(new Error('address')) }
    const plainHttp = u.protocol === 'http:', fine = (ip: string) => (!plainHttp && isPublic(ip)) || (!!o.local && isLan(ip)), host = u.hostname.replace(/^\[|\]$/g, '')
    if (!['https:', 'http:'].includes(u.protocol) || u.username || (plainHttp && !o.local) || (isIP(host) && !fine(host))) return no(new Error('address'))
    const body = o.body === undefined ? undefined : JSON.stringify(o.body), req = (plainHttp ? plainRequest : request)(u, { method: o.method ?? (body ? 'POST' : 'GET'), ...(o.signal ? { signal: o.signal } : {}), headers: { accept: 'application/json', 'accept-encoding': 'identity', ...(body ? { 'content-type': 'application/json', 'content-length': String(Buffer.byteLength(body)) } : {}), ...o.headers },
      lookup: (name, opt, cb) => lookup(name, { ...opt, all: true }, (e, l) => { if (e) return cb(e, '', 0); if (!l.length || l.some(a => !fine(a.address))) return cb(new Error('address'), '', 0); if ((opt as any).all) (cb as any)(null, l); else cb(null, l[0]!.address, l[0]!.family) }) }, res => {
      const parts: Buffer[] = []; let n = 0
      res.on('data', (c: Buffer) => { n += c.length; if (n > (o.max ?? 8e6)) { res.destroy(); no(new Error('size')) } else parts.push(c) })
      res.on('end', () => { clearTimeout(limit); let json: any = null; try { json = JSON.parse(Buffer.concat(parts).toString('utf8')) } catch { /* the caller sees null */ } ok({ status: res.statusCode!, json }) }); res.on('error', no)
    })
    const limit = setTimeout(() => req.destroy(new Error('timeout')), o.timeoutMs ?? 20000)
    req.on('error', e => { clearTimeout(limit); no(e) }); if (body) req.write(body); req.end()
  })
}
const decode = (s: string) => s.replace(/<[^>]+>/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&(apos|#39);/g, '\'').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
/** Recipe sites describe their page for search engines (schema.org); that is all we read. */
export function readRecipe(html: string): { name: string, servings: number, ingredients: string[], steps: string } | null {
  for (const m of html.matchAll(/<script[^>]*type=["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi)) {
    let j: any; try { j = JSON.parse(m[1]!.replace(/[\u0000-\u001f]+/g, ' ')) } catch { continue }
    const all: any[] = [], walk = (x: any, d = 0) => { if (d > 6 || !x || typeof x !== 'object') return; if (Array.isArray(x)) return x.forEach(y => walk(y, d + 1)); all.push(x); walk(x['@graph'], d + 1); walk(x.mainEntity, d + 1) }
    walk(j)
    const r = all.find(x => [x['@type']].flat().includes('Recipe')); if (!r) continue
    const ingredients = [r.recipeIngredient ?? r.ingredients ?? []].flat().map(x => decode(String(x)).slice(0, 200)).filter(Boolean).slice(0, 80)
    if (!ingredients.length) continue
    const steps = (x: any): string[] => typeof x === 'string' ? [decode(x)] : Array.isArray(x) ? x.flatMap(steps) : x?.itemListElement ? steps(x.itemListElement) : x?.text ? [decode(String(x.text))] : []
    return { name: decode(String(r.name ?? 'Recette')).slice(0, 200), servings: Math.max(1, Math.min(100, parseFloat(String([r.recipeYield].flat().find(y => /\d/.test(String(y))) ?? '4').match(/\d+/)?.[0] ?? '4'))), ingredients, steps: steps(r.recipeInstructions).join('\n').slice(0, 20000) }
  }
  return null
}

export type Answer = { status: number, headers: Record<string, string>, body: Buffer }
export type Ask = { method?: string, headers?: Record<string, string>, body?: Buffer | string, max?: number, timeout?: number, /** The address comes from the server's own settings, not from a person. */ trusted?: boolean }
const bare = (u: URL) => u.hostname.replace(/^\[|\]$/g, '').toLowerCase()
const isAllowedPrivate = (u: URL) => { const h = bare(u), port = u.port || (u.protocol === 'https:' ? '443' : '80'); return config.privateHosts.some(p => p === '*' || p === h || p === `${h}:${port}`) }
/** The address as it will be used, or an error "address". Names are checked again when connecting. */
export function checkAddress(url: string, trusted = false): URL {
  let u: URL; try { u = new URL(url) } catch { throw new Error('address') }
  if (!/^https?:$/.test(u.protocol) || u.username || u.password) throw new Error('address')
  if (trusted || isAllowedPrivate(u)) return u
  if (u.protocol !== 'https:' || (u.port && u.port !== '443') || (isIP(bare(u)) && !isPublic(bare(u)))) throw new Error('address')
  return u
}
/** One request to a service somebody connected. Redirects are never followed: a password must not travel to another address. */
export function send(url: string, o: Ask = {}): Promise<Answer> {
  return new Promise((ok, no) => {
    let u: URL; try { u = checkAddress(url, o.trusted) } catch (e) { return no(e) }
    const free = o.trusted || isAllowedPrivate(u), body = o.body == null ? null : Buffer.from(o.body as string)
    const req = (u.protocol === 'https:' ? request : plain)(u, {
      method: o.method ?? 'GET', agent: false, headers: { 'user-agent': 'openLife/0.1', 'accept-encoding': 'identity', ...o.headers, ...(body ? { 'content-length': String(body.length) } : {}) },
      ...(free ? {} : { lookup: ((host: string, opt: object, cb: (e: Error | null, a: unknown, f?: number) => void) => lookup(host, { ...opt, all: true }, (e, l) => { if (e) return cb(e, ''); if (!l.length || l.some(a => !isPublic(a.address))) return cb(new Error('address'), ''); if ((opt as { all?: boolean }).all) cb(null, l); else cb(null, l[0]!.address, l[0]!.family) })) as never }),
    }, res => {
      const parts: Buffer[] = []; let n = 0
      res.on('data', (c: Buffer) => { n += c.length; if (n > (o.max ?? 1e6)) req.destroy(new Error('size')); else parts.push(c) })
      res.on('end', () => ok({ status: res.statusCode!, headers: Object.fromEntries(Object.entries(res.headers).map(([k, v]) => [k, String(v)])), body: Buffer.concat(parts) })); res.on('error', no)
    })
    const t = setTimeout(() => req.destroy(new Error('timeout')), o.timeout ?? 15000)
    req.on('close', () => clearTimeout(t)); req.on('error', no); if (body) req.write(body); req.end()
  })
}
/** Short reason a person can act on; never what the other server answered. */
export const whyNot = (e: unknown): string => { const m = (e as Error)?.message ?? '', c = (e as NodeJS.ErrnoException)?.code ?? ''; return m === 'address' ? 'address' : m === 'timeout' || c === 'ETIMEDOUT' ? 'timeout' : m === 'size' ? 'size' : /^http \d+$/.test(m) ? m : c === 'ENOTFOUND' || c === 'EAI_AGAIN' ? 'unknown host' : /CERT|SSL|TLS|SELF_SIGNED/.test(c) ? 'certificate' : 'unreachable' }
