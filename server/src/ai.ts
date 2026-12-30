// The one door to an AI provider. The person running the server picks it; without one every caller gets `not_configured`.
// Text and images go in, JSON checked by a zod schema comes out. Nothing here writes to anyone's records.
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import type { Context } from 'hono'
import { z } from 'zod'
import { Limiter } from './auth.ts'
import { config } from './config.ts'
import type { Db } from './db.ts'
import { safeJson } from './fetch.ts'

export type AiImage = { type: 'image', media: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif', data: string }
export type AiPart = { type: 'text', text: string } | AiImage
export type AiMessage = { role: 'user' | 'assistant', content: string | AiPart[] }
/**
 * Fields of `schema` must all be required: use `.nullable()` for what may be unknown, since some providers refuse optional ones.
 * Sizes and lengths are checked here, not by the provider.
 */
export type AiAsk<T> = { system: string, messages: AiMessage[], schema: z.ZodType<T>, /** short name of the answer, letters only */ name: string, effort?: 'low' | 'medium' | 'high', maxTokens?: number, signal?: AbortSignal }
export type AiErrorCode = 'not_configured' | 'key' | 'model' | 'busy' | 'refused' | 'too_long' | 'bad_answer' | 'unreachable' | 'address' | 'limit' | 'rejected'
export class AiError extends Error { code: AiErrorCode; constructor(code: AiErrorCode) { super(code); this.code = code } }

export const DEFAULT_MODEL = 'claude-opus-5-5'
export const PROVIDERS = ['anthropic', 'openai', 'ollama'] as const
export const aiSettings = z.object({
  provider: z.enum(PROVIDERS), model: z.string().trim().min(1).max(120),
  /** Address of the service: `https://api.openai.com/v1`, `http://192.168.1.10:11434`… Not used for Anthropic. */
  url: z.string().trim().max(300).optional(), key: z.string().trim().max(400).optional(), perDay: z.number().int().min(1).max(1000).default(40),
})
type Saved = { provider: typeof PROVIDERS[number], model: string, url?: string, key?: string, perDay: number }
/** What the pages may show: where the words and photos go, never the key. */
export type AiStatus = { on: false } | { on: true, provider: typeof PROVIDERS[number], model: string, host: string, local: boolean }

/** Secrets at rest: AES-256-GCM with a key kept in its own file, so a copy of the database alone gives nothing away. */
export class Safe {
  dir: string
  constructor(dir: string) { this.dir = dir }
  private secret(create: boolean) {
    const f = join(this.dir, 'secret.key')
    if (!existsSync(f)) { if (!create) throw new Error('secret'); mkdirSync(this.dir, { recursive: true, mode: 0o700 }); writeFileSync(f, randomBytes(32).toString('base64'), { mode: 0o600, flag: 'wx' }) }
    return Buffer.from(readFileSync(f, 'utf8'), 'base64')
  }
  seal(text: string) { const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', this.secret(true), iv), d = Buffer.concat([c.update(text, 'utf8'), c.final()]); return ['v1', iv.toString('base64url'), c.getAuthTag().toString('base64url'), d.toString('base64url')].join('.') }
  open(sealed: string) { const [, iv, tag, d] = sealed.split('.'), c = createDecipheriv('aes-256-gcm', this.secret(false), Buffer.from(iv!, 'base64url')); c.setAuthTag(Buffer.from(tag!, 'base64url')); return Buffer.concat([c.update(Buffer.from(d!, 'base64url')), c.final()]).toString('utf8') }
}

const EFFORT = /^claude-(fable|mythos|opus-(5|4-[678])|sonnet-(5|4-6)|haiku-5)/, FALLBACK = /^claude-(opus-5(-5)?|sonnet-5-5|fable-5(-[12])?)$/
const parts = (m: AiMessage): AiPart[] => typeof m.content === 'string' ? [{ type: 'text', text: m.content }] : m.content
/** The first JSON value of an answer, whether or not the model wrapped it in words or a code block. */
function readJson(text: string): unknown {
  const t = text.replace(/<think>[\s\S]*?<\/think>/g, '').trim(), from = t.search(/[{[]/)
  if (from < 0) throw new AiError('bad_answer')
  for (let to = Math.max(t.lastIndexOf('}'), t.lastIndexOf(']')); to > from; to = Math.max(t.lastIndexOf('}', to - 1), t.lastIndexOf(']', to - 1))) try { return JSON.parse(t.slice(from, to + 1)) } catch { if (t.length > 200000) break }
  throw new AiError('bad_answer')
}

export class Ai {
  db: Db; safe: Safe; anthropicUrl: string; private daily = new Map<number, Limiter>()
  constructor(db: Db, dir = config.dataDir, o: { anthropicUrl?: string } = {}) { this.db = db; this.safe = new Safe(dir); this.anthropicUrl = o.anthropicUrl ?? 'https://api.anthropic.com' }
  private saved(): Saved | null { const r = this.db.prepare("SELECT value FROM settings WHERE key='ai'").get() as { value: string } | undefined; return r ? JSON.parse(r.value) : null }
  private host(s: Saved) { try { return s.provider === 'anthropic' ? 'api.anthropic.com' : new URL(s.url!).host } catch { return '' } }
  status(): AiStatus { const s = this.saved(); return s ? { on: true, provider: s.provider, model: s.model, host: this.host(s), local: s.provider !== 'anthropic' && this.isLocalUrl(s.url!) } : { on: false } }
  private isLocalUrl(url: string) { return /^http:/.test(url) || /^https:\/\/(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|[^/.:]+[:/]|[^/]+\.(local|lan|home|internal)[:/]?)/.test(`${url}/`) }
  /** For the administrator's page. The key itself never comes back. */
  settings() { const s = this.saved(); return { saved: s && { provider: s.provider, model: s.model, url: s.url ?? null, hasKey: !!s.key, perDay: s.perDay }, localAllowed: config.aiLocal, defaultModel: DEFAULT_MODEL } }
  save(input: z.infer<typeof aiSettings>) {
    const old = this.saved(), url = input.provider === 'anthropic' ? undefined : (input.url || (input.provider === 'openai' ? 'https://api.openai.com/v1' : 'http://127.0.0.1:11434')).replace(/\/+$/, '')
    if (url) { let u: URL; try { u = new URL(url) } catch { throw new AiError('address') } if (!/^https?:$/.test(u.protocol) || u.username || u.search || u.hash || (this.isLocalUrl(url) && !config.aiLocal)) throw new AiError('address') }
    // A key only ever goes to the address it was typed for.
    const key = input.key ? this.safe.seal(input.key) : old && old.provider === input.provider && old.url === url ? old.key : undefined
    if (!key && input.provider === 'anthropic') throw new AiError('key')
    const s: Saved = { provider: input.provider, model: input.model, perDay: input.perDay, ...(url ? { url } : {}), ...(key ? { key } : {}) }
    this.db.prepare("INSERT INTO settings(key,value) VALUES('ai',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(JSON.stringify(s))
  }
  clear() { this.db.prepare("DELETE FROM settings WHERE key='ai'").run() }
  /** Counts one request of this person against the daily limit the administrator set. */
  allow(user: string) { const n = this.saved()?.perDay ?? 40; let l = this.daily.get(n); if (!l) this.daily.set(n, l = new Limiter(n, 86400000)); if (!l.ok(user)) throw new AiError('limit') }

  async ask<T>(o: AiAsk<T>): Promise<T> {
    const s = this.saved(); if (!s) throw new AiError('not_configured')
    const key = this.key(s)
    if (s.provider === 'anthropic') return this.check(o, await this.anthropic(s, key!, o))
    // Smaller models sometimes miss the format: they get one more try with the reason.
    const call = (m: AiMessage[]) => s.provider === 'ollama' ? this.ollama(s, key, o, m) : this.openai(s, key, o, m), text = await call(o.messages)
    try { return this.check(o, text) } catch (e) { if (!(e instanceof AiError) || e.code !== 'bad_answer') throw e; return this.check(o, await call([...o.messages, { role: 'assistant', content: text.slice(0, 20000) || '…' }, { role: 'user', content: 'That answer did not match the JSON schema. Send only the corrected JSON.' }])) }
  }
  private key(s: Saved) { if (!s.key) return undefined; try { return this.safe.open(s.key) } catch { throw new AiError('key') } }
  private check<T>(o: AiAsk<T>, text: string): T { const r = o.schema.safeParse(readJson(text)); if (!r.success) throw new AiError('bad_answer'); return r.data }

  private client(key: string) { return new Anthropic({ apiKey: key, authToken: null, baseURL: this.anthropicUrl, logLevel: 'off', maxRetries: 1, timeout: 120000 }) }
  private async anthropic<T>(s: Saved, key: string, o: AiAsk<T>): Promise<string> {
    try {
      const r = await this.client(key).beta.messages.create({
        model: s.model, max_tokens: o.maxTokens ?? 16000, system: o.system,
        output_config: { format: betaZodOutputFormat(o.schema), ...(EFFORT.test(s.model) ? { effort: o.effort ?? 'medium' } : {}) },
        ...(FALLBACK.test(s.model) ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
        messages: o.messages.map(m => ({ role: m.role, content: parts(m).map(p => p.type === 'text' ? p : { type: 'image' as const, source: { type: 'base64' as const, media_type: p.media, data: p.data } }) })),
      }, o.signal ? { signal: o.signal } : {})
      if (r.stop_reason === 'refusal') throw new AiError('refused')
      if (r.stop_reason === 'max_tokens') throw new AiError('too_long')
      return r.content.flatMap(b => b.type === 'text' ? [b.text] : []).join('')
    } catch (e) { throw this.anthropicError(e) }
  }
  private anthropicError(e: unknown) {
    if (e instanceof AiError) return e
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return new AiError('key')
    if (e instanceof Anthropic.NotFoundError) return new AiError('model')
    if (e instanceof Anthropic.RateLimitError || e instanceof Anthropic.InternalServerError) return new AiError('busy')
    if (e instanceof Anthropic.APIConnectionError) return new AiError('unreachable')
    return new AiError(e instanceof Anthropic.APIError ? e.status === 402 ? 'key' : 'rejected' : 'bad_answer')
  }
  private async http(s: Saved, path: string, key: string | undefined, body?: unknown, signal?: AbortSignal) {
    let r: Awaited<ReturnType<typeof safeJson>>
    try { r = await safeJson(s.url + path, { ...(body === undefined ? {} : { body }), headers: key ? { authorization: `Bearer ${key}` } : {}, local: config.aiLocal, timeoutMs: body === undefined ? 15000 : 240000, signal }) } catch (e) { throw new AiError((e as Error).message === 'address' ? 'address' : 'unreachable') }
    if (r.status === 401 || r.status === 403 || r.status === 402) throw new AiError('key')
    if (r.status === 429 || r.status >= 500) throw new AiError('busy')
    return r
  }
  private async openai<T>(s: Saved, key: string | undefined, o: AiAsk<T>, messages: AiMessage[]): Promise<string> {
    const schema = betaZodOutputFormat(o.schema).schema, said = `${o.system}\n\nAnswer only with JSON that matches this schema:\n${JSON.stringify(schema)}`
    const body = { model: s.model, messages: [{ role: 'system', content: said }, ...messages.map(m => ({ role: m.role, content: typeof m.content === 'string' ? m.content : m.content.map(p => p.type === 'text' ? p : { type: 'image_url', image_url: { url: `data:${p.media};base64,${p.data}` } }) }))] }
    let r = await this.http(s, '/chat/completions', key, { ...body, response_format: { type: 'json_schema', json_schema: { name: o.name, strict: true, schema } } }, o.signal)
    // Many compatible servers do not know response_format: the schema is in the words too, and the answer is checked anyway.
    if (r.status === 400 || r.status === 422) r = await this.http(s, '/chat/completions', key, body, o.signal)
    if (r.status === 404) throw new AiError('model')
    const c = r.json?.choices?.[0]
    if (r.status !== 200 || !c) throw new AiError(r.status === 200 ? 'bad_answer' : 'rejected')
    if (c.message?.refusal || c.finish_reason === 'content_filter') throw new AiError('refused')
    if (c.finish_reason === 'length') throw new AiError('too_long')
    return typeof c.message?.content === 'string' ? c.message.content : (c.message?.content ?? []).map((x: any) => x.text ?? '').join('')
  }
  private async ollama<T>(s: Saved, key: string | undefined, o: AiAsk<T>, messages: AiMessage[]): Promise<string> {
    const r = await this.http(s, '/api/chat', key, { model: s.model, stream: false, format: betaZodOutputFormat(o.schema).schema, messages: [{ role: 'system', content: o.system }, ...messages.map(m => { const p = parts(m), images = p.flatMap(x => x.type === 'image' ? [x.data] : []); return { role: m.role, content: p.flatMap(x => x.type === 'text' ? [x.text] : []).join('\n'), ...(images.length ? { images } : {}) } })] }, o.signal)
    if (r.status === 404) throw new AiError('model')
    if (r.status !== 200 || typeof r.json?.message?.content !== 'string') throw new AiError(r.status === 200 ? 'bad_answer' : 'rejected')
    if (r.json.done_reason === 'length') throw new AiError('too_long')
    return r.json.message.content
  }
  /** Names the provider offers, for the administrator's list. */
  async models(): Promise<string[]> {
    const s = this.saved(); if (!s) throw new AiError('not_configured')
    const key = this.key(s)
    if (s.provider === 'anthropic') try { const out: string[] = []; for await (const m of this.client(key!).models.list({ limit: 100 })) out.push(m.id); return out } catch (e) { throw this.anthropicError(e) }
    const r = await this.http(s, s.provider === 'ollama' ? '/api/tags' : '/models', key)
    return (s.provider === 'ollama' ? r.json?.models?.map((m: any) => m.name) : r.json?.data?.map((m: any) => m.id))?.filter((x: unknown) => typeof x === 'string').slice(0, 300) ?? []
  }
}
/** Answer for the browser when an AI request fails. Keeps the reason, never the provider's own words. */
export function aiFail(c: Context, e: unknown) {
  if (!(e instanceof AiError)) throw e
  return c.json({ error: `ai_${e.code}` }, e.code === 'not_configured' ? 409 : e.code === 'limit' ? 429 : e.code === 'address' ? 400 : 502)
}
