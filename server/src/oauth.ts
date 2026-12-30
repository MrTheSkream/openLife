import { createHash } from 'node:crypto'
import { Hono, type Context } from 'hono'
import { html } from 'hono/html'
import { Limiter, clientIp, sameOrigin, secret, type Auth, type Env } from './auth.ts'
import { config } from './config.ts'

/** The small part of OAuth 2.1 an assistant needs to reach /mcp: registration, PKCE, refresh. */
export function oauth(auth: Auth) {
  const app = new Hono<Env>(), u = config.publicUrl, reg = new Limiter(20, 3600000)
  const resource = { resource: `${u}/mcp`, authorization_servers: [u], scopes_supported: ['life'], bearer_methods_supported: ['header'], resource_name: 'openLife' }
  app.get('/.well-known/oauth-protected-resource', c => c.json(resource))
  app.get('/.well-known/oauth-protected-resource/mcp', c => c.json(resource))
  app.get('/.well-known/oauth-authorization-server', c => c.json({
    issuer: u, authorization_endpoint: `${u}/oauth/authorize`, token_endpoint: `${u}/oauth/token`, registration_endpoint: `${u}/oauth/register`, revocation_endpoint: `${u}/oauth/revoke`,
    response_types_supported: ['code'], grant_types_supported: ['authorization_code', 'refresh_token'], code_challenge_methods_supported: ['S256'], token_endpoint_auth_methods_supported: ['none'], scopes_supported: ['life'],
  }))
  const okRedirect = (s: unknown): boolean => { try { const x = new URL(String(s)); return !x.hash && (x.protocol === 'https:' || (x.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(x.hostname))) } catch { return false } }
  app.post('/oauth/register', async c => {
    if (!reg.ok(clientIp(c))) return c.json({ error: 'temporarily_unavailable' }, 429)
    const b = await c.req.json().catch(() => null) as any, redirects = b?.redirect_uris
    if (!Array.isArray(redirects) || !redirects.length || redirects.length > 10 || !redirects.every(okRedirect)) return c.json({ error: 'invalid_redirect_uri' }, 400)
    const id = secret(18), name = String(b.client_name ?? 'Assistant').slice(0, 80)
    // Forget registrations nobody ever used.
    auth.db.prepare('DELETE FROM oauth_clients WHERE created<? AND id NOT IN (SELECT client_id FROM sessions WHERE client_id IS NOT NULL)').run(Date.now() - 7 * 86400000)
    auth.db.prepare('INSERT INTO oauth_clients(id,name,redirects,created) VALUES(?,?,?,?)').run(id, name, JSON.stringify(redirects), Date.now())
    return c.json({ client_id: id, client_name: name, redirect_uris: redirects, token_endpoint_auth_method: 'none', grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'] }, 201)
  })
  const client = (id: string | undefined) => {
    const r = id && auth.db.prepare('SELECT id,name,redirects FROM oauth_clients WHERE id=?').get(id) as any
    return r ? { id: r.id as string, name: r.name as string, redirects: JSON.parse(r.redirects) as string[] } : null
  }
  const page = (c: Context, body: unknown, status: 200 | 400 = 200, formTo = '') => {
    // Browsers apply form-action to the redirect that follows the form, so the client's origin is listed.
    c.header('Content-Security-Policy', `default-src 'none'; style-src 'unsafe-inline'; form-action 'self' ${formTo}; frame-ancestors 'none'; base-uri 'none'`)
    c.header('Cache-Control', 'no-store')
    // With "no-referrer" the browser would send Origin: null and our own form would be refused.
    c.header('Referrer-Policy', 'same-origin')
    return c.html(html`<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>openLife</title>
<style>:root{color-scheme:light dark}body{font:17px/1.5 system-ui;margin:0;min-height:100dvh;display:grid;place-items:center;background:light-dark(#eef1f6,#0d111c);color:light-dark(#141a2a,#edf1fa)}main{width:min(23rem,calc(100% - 3rem));padding:2rem 0}h1{font-size:1.5rem;line-height:1.2;margin:0 0 1rem}ul{padding-left:1.2rem}button,a.b{font:inherit;font-weight:650;display:block;width:100%;box-sizing:border-box;padding:.85rem;border:0;border-radius:.9rem;margin-top:.7rem;text-align:center;text-decoration:none;cursor:pointer}.go{background:light-dark(#1f3fd6,#93a8ff);color:light-dark(#fff,#0d1433)}.no{background:transparent;color:inherit;border:1px solid light-dark(#0003,#fff3)}small{opacity:.75}</style><main>${body}</main></html>`, status)
  }
  const check = (q: Record<string, string>) => {
    const cl = client(q.client_id)
    if (!cl || !cl.redirects.includes(q.redirect_uri ?? '')) return { fatal: true as const }
    const bad = q.response_type !== 'code' ? 'unsupported_response_type' : q.code_challenge_method !== 'S256' || !/^[\w-]{43}$/.test(q.code_challenge ?? '') ? 'invalid_request' : q.resource && q.resource.replace(/\/$/, '') !== `${u}/mcp` && q.resource.replace(/\/$/, '') !== u ? 'invalid_target' : null
    return { fatal: false as const, cl, bad }
  }
  const back = (c: Context, q: Record<string, string>, more: Record<string, string>) => { const x = new URL(q.redirect_uri!); for (const [k, v] of Object.entries(more)) x.searchParams.set(k, v); if (q.state) x.searchParams.set('state', q.state); return c.redirect(x.href, 302) }
  app.get('/oauth/authorize', c => {
    const q = c.req.query() as Record<string, string>, r = check(q)
    if (r.fatal) return page(c, html`<h1>Demande non reconnue</h1><p>Relance la connexion depuis ton assistant.</p>`, 400)
    if (r.bad) return back(c, q, { error: r.bad })
    const me = auth.fromCookie(c)
    if (!me) return c.redirect(`/?next=${encodeURIComponent(c.req.url.slice(c.req.url.indexOf('/oauth/')))}`, 302)
    const to = new URL(q.redirect_uri!)
    const hidden = ['client_id', 'redirect_uri', 'response_type', 'code_challenge', 'code_challenge_method', 'state', 'resource', 'scope'].filter(k => q[k]).map(k => html`<input type="hidden" name="${k}" value="${q[k]!}">`)
    return page(c, html`<h1>Autoriser ${r.cl.name} à utiliser ton openLife ?</h1><p>Compte : <b>${me.user.name}</b><br><small>Retour vers ${to.host}</small></p><p>Il pourra :</p><ul><li>lire tes repas, séances, poids, sommeil, pas et rythme cardiaque ;</li><li>ajouter, modifier et supprimer tes repas, séances et programmes.</li></ul><p><small>Tu peux retirer cet accès dans Réglages, Appareils.</small></p><form method="post" action="/oauth/authorize">${hidden}<button class="go" name="ok" value="1">Autoriser</button><button class="no" name="ok" value="0">Refuser</button></form>`, 200, to.origin)
  })
  app.post('/oauth/authorize', async c => {
    const q = Object.fromEntries(Object.entries(await c.req.parseBody()).map(([k, v]) => [k, String(v)])), me = auth.fromCookie(c), r = check(q)
    if (!me || r.fatal || r.bad || !sameOrigin(c)) return page(c, html`<h1>La demande a expiré</h1><p>Relance la connexion depuis ton assistant.</p>`, 400)
    if (q.ok !== '1') return back(c, q, { error: 'access_denied' })
    const code = auth.code('oauth', secret(), 300000, me.user.id, { client: r.cl.id, redirect: q.redirect_uri, challenge: q.code_challenge })
    return back(c, q, { code, iss: u })
  })
  const tokens = (user: string, cl: { id: string, name: string }) => ({ access_token: auth.issue(user, 'mcp', cl.name, 3600000 * 8, cl.id), token_type: 'Bearer', expires_in: 3600 * 8, refresh_token: auth.issue(user, 'refresh', cl.name, 90 * 86400000, cl.id), scope: 'life' })
  app.post('/oauth/token', async c => {
    c.header('Cache-Control', 'no-store')
    const b = await c.req.parseBody() as Record<string, string>, cl = client(b.client_id)
    if (!cl) return c.json({ error: 'invalid_client' }, 401)
    if (b.grant_type === 'authorization_code') {
      const r = auth.take('oauth', b.code ?? '')
      const ok = r?.userId && r.data.client === cl.id && r.data.redirect === b.redirect_uri && createHash('sha256').update(b.code_verifier ?? '').digest('base64url') === r.data.challenge
      return ok ? c.json(tokens(r.userId!, cl)) : c.json({ error: 'invalid_grant' }, 400)
    }
    if (b.grant_type === 'refresh_token') {
      const s = auth.find(b.refresh_token ?? '', ['refresh'])
      if (!s || s.clientId !== cl.id) return c.json({ error: 'invalid_grant' }, 400)
      auth.revoke(s.hash)
      auth.db.prepare("DELETE FROM sessions WHERE client_id=? AND user_id=? AND kind='mcp' AND expires<?").run(cl.id, s.user.id, Date.now())
      return c.json(tokens(s.user.id, cl))
    }
    return c.json({ error: 'unsupported_grant_type' }, 400)
  })
  app.post('/oauth/revoke', async c => { const b = await c.req.parseBody() as Record<string, string>, s = auth.find(b.token ?? '', ['mcp', 'refresh']); if (s && s.clientId === b.client_id) auth.revoke(s.hash); return c.body(null, 200) })
  return app
}
