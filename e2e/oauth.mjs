// The way an assistant is connected, in a real browser: sign in, allow, get a token, use a tool.
import { createHash } from 'node:crypto'
import { chromium } from 'playwright'
const url = process.argv[2], back = 'https://assistant.invalid/callback', verifier = 'x'.repeat(50)
const j = async (p, body, h = {}) => { const r = await fetch(url + p, { method: 'POST', headers: { 'content-type': 'application/json', ...h }, body: JSON.stringify(body) }); return r.json() }
await j('/api/auth/register', { name: 'ada', password: 'long enough pass', code: 'SETUP12345', device: 'x' })
const { client_id } = await j('/oauth/register', { client_name: 'Claude', redirect_uris: [back] })
const b = await chromium.launch(), p = await (await b.newContext({ locale: 'fr-FR', viewport: { width: 393, height: 852 } })).newPage(), errors = []; p.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
let landed = ''; p.on('request', r => { if (r.url().startsWith(back)) landed = r.url() })
await p.goto(`${url}/oauth/authorize?${new URLSearchParams({ client_id, redirect_uri: back, response_type: 'code', code_challenge: createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256', state: 's', resource: `${url}/mcp` })}`)
await p.getByLabel('Nom').fill('ada'); await p.getByLabel('Mot de passe').last().fill('long enough pass'); await p.locator('button[type=submit]').click()
await p.getByText('Autoriser Claude').waitFor(); if (process.argv[3]) await p.screenshot({ path: `${process.argv[3]}/oauth.png` })
await p.getByRole('button', { name: 'Autoriser' }).click(); await p.waitForTimeout(800)
const code = new URL(landed).searchParams.get('code'), t = await (await fetch(`${url}/oauth/token`, { method: 'POST', body: new URLSearchParams({ grant_type: 'authorization_code', code, code_verifier: verifier, client_id, redirect_uri: back }) })).json()
if (!t.access_token) console.log('token', t, landed.replace(/code=[^&]+/, 'code=…'))
const r = await j('/mcp', { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'get_day', arguments: {} } }, { authorization: `Bearer ${t.access_token}`, accept: 'application/json, text/event-stream' })
console.log(r.result?.content?.[0]?.text?.includes('isToday') ? 'ok   assistant connected' : `FAIL assistant ${JSON.stringify(r)}`, errors); await b.close()
