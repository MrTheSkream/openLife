export type Me = { id: string, name: string, admin: boolean, coach?: boolean }
type Session = { server: string, token?: string, user: Me } | { local: true }
const KEY = 'ol.session'
export const getSession = (): Session | null => { try { return JSON.parse(localStorage.getItem(KEY) ?? 'null') } catch { return null } }
export const setSession = (s: Session | null) => { if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY) }
export const isLocal = () => { const s = getSession(); return !!s && 'local' in s }
export class ApiError extends Error { status: number; code: string; constructor(status: number, code: string) { super(code); this.status = status; this.code = code } }
export const base = () => { const s = getSession(); return s && 'server' in s ? s.server : '' }
export async function raw(path: string, init: RequestInit = {}, server = base()): Promise<Response> {
  const s = getSession(), token = s && 'token' in s ? s.token : undefined
  let r: Response
  try { r = await fetch(server + path, { ...init, credentials: __MOBILE__ ? 'omit' : 'same-origin', headers: { ...(typeof init.body === 'string' ? { 'content-type': 'application/json' } : {}), ...(token ? { authorization: `Bearer ${token}` } : {}), ...init.headers } }) } catch { throw new ApiError(0, 'offline') }
  if (!r.ok) throw new ApiError(r.status, await r.json().then(j => j.error ?? 'error', () => 'error'))
  return r
}
export const api = async <T = any>(path: string, body?: unknown, o: { method?: string, server?: string } = {}): Promise<T> =>
  (await raw(path, { method: o.method ?? (body === undefined ? 'GET' : 'POST'), ...(body === undefined ? {} : { body: JSON.stringify(body) }) }, o.server)).json()
