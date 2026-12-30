// Stands for the outside world during the walk-through: a webhook receiver, a WebDAV folder and Strava. node e2e/fakes.mjs <port>
import { createServer } from 'node:http'
const files = new Map([['/dav/', Buffer.alloc(0)]]), sent = []; let broken = false
createServer((q, r) => { const l = []; q.on('data', c => l.push(c)); q.on('end', () => {
  const body = Buffer.concat(l), u = new URL(q.url, 'http://x'), p = u.pathname, end = (s, b = '', h = {}) => { r.writeHead(s, h); r.end(b) }
  if (p === '/hook') return end(broken ? 500 : 200); if (p === '/break' || p === '/mend') { broken = p === '/break'; return end(200) }
  if (p === '/oauth/authorize') return end(302, '', { location: `${u.searchParams.get('redirect_uri')}?state=${u.searchParams.get('state')}&code=c&scope=read,activity:write` })
  if (p === '/api/v3/oauth/token') return end(200, JSON.stringify({ access_token: 'a', refresh_token: 'r', expires_at: Date.now() / 1000 + 9999, athlete: { firstname: 'Ada', lastname: 'Lovelace' } }))
  if (p === '/api/v3/activities') { sent.push(body.toString()); return end(201, '{}') } if (p === '/strava-sent') return end(200, JSON.stringify(sent))
  if (!p.startsWith('/dav/')) return end(404)
  if (q.headers.authorization !== `Basic ${Buffer.from('ada:pw').toString('base64')}`) return end(401)
  if (q.method === 'PROPFIND') return files.has(p) ? end(207, `<d:multistatus xmlns:d="DAV:">${[...files].filter(([f]) => f === p || (q.headers.depth === '1' && f.startsWith(p))).map(([f, b]) => `<d:response><d:href>${f}</d:href><d:getcontentlength>${b.length}</d:getcontentlength></d:response>`).join('')}</d:multistatus>`) : end(404)
  if (q.method === 'MKCOL') { files.set(p, Buffer.alloc(0)); return end(201) } if (q.method === 'PUT') { files.set(p, body); return end(201) } if (q.method === 'DELETE') { files.delete(p); return end(204) }
  return files.has(p) ? end(200, files.get(p)) : end(404)
}) }).listen(Number(process.argv[2]), '127.0.0.1')
