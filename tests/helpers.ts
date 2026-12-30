import { createServer, type IncomingMessage } from 'node:http'
import type { AddressInfo } from 'node:net'

export type Seen = { method: string, url: string, headers: IncomingMessage['headers'], body: Buffer }
type Reply = { status?: number, headers?: Record<string, string>, body?: string | Buffer }
/** A small server on this machine that stands for somebody else's. */
export async function fake(answer: (r: Seen) => Reply | Promise<Reply>) {
  const seen: Seen[] = [], s = createServer((q, r) => { const parts: Buffer[] = []; q.on('data', c => parts.push(c)); q.on('end', async () => { const x = { method: q.method!, url: q.url!, headers: q.headers, body: Buffer.concat(parts) }; seen.push(x); const a = await answer(x); r.writeHead(a.status ?? 200, a.headers); r.end(a.body) }) })
  await new Promise<void>(ok => s.listen(0, '127.0.0.1', ok))
  return { url: `http://127.0.0.1:${(s.address() as AddressInfo).port}`, seen, close: () => new Promise<void>(ok => { s.closeAllConnections(); s.close(() => ok()) }) }
}
type Server = { app: { request: (u: string, o: RequestInit) => Response | Promise<Response> } }
/** Calls one server the way an app or a browser does. */
export const client = (get: () => Server) => {
  let ip = 0
  const call = async (path: string, o: { method?: string, body?: unknown, token?: string | undefined, headers?: Record<string, string> } = {}) => {
    const r = await get().app.request(`https://life.test${path}`, { method: o.method ?? (o.body === undefined ? 'GET' : 'POST'), redirect: 'manual', headers: { 'x-forwarded-for': `10.9.${ip >> 8}.${ip % 250}`, ...(o.token ? { authorization: `Bearer ${o.token}` } : {}), ...(o.body === undefined ? {} : { 'content-type': 'application/json' }), ...o.headers }, ...(o.body === undefined ? {} : { body: JSON.stringify(o.body) }) })
    const text = await r.text(); let j: any; try { j = JSON.parse(text) } catch { j = text }
    return { status: r.status, j, text, h: r.headers }
  }
  const signup = async (name: string, code: string): Promise<string> => { ip++; return (await call('/api/auth/register', { body: { name, password: 'long enough pass', code, device: 'test' } })).j.token }
  return { call, signup, elsewhere: () => { ip++ }, friend: async (admin: string, name: string) => signup(name, (await call('/api/admin/invite', { method: 'POST', token: admin })).j.code), rpc: async (token: string, method: string, params: object = {}) => (await call('/mcp', { token, headers: { accept: 'application/json, text/event-stream' }, body: { jsonrpc: '2.0', id: 1, method, params } })) }
}
