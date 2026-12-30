// Offline shell. Hashed files are kept forever, the page itself is refreshed whenever there is a network.
const C = 'openlife-2'
// The list changes with each build; files that are no longer in it are dropped.
async function keepApp() {
  const c = await caches.open(C), r = await fetch('/precache.json', { cache: 'no-store' })
  if (!r.ok) return
  const list = await r.json(), have = new Set((await c.keys()).map(k => new URL(k.url).pathname))
  await Promise.all(list.filter(f => !have.has(f)).map(f => c.add(f).catch(() => {})))
  await Promise.all([...have].filter(f => f.startsWith('/assets/') && !list.includes(f)).map(f => c.delete(f)))
}
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.add(new Request('/', { cache: 'no-store' }))).then(keepApp).then(() => self.skipWaiting())))
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin || /^\/(api|oauth|mcp|\.well-known)/.test(u.pathname)) return
  if (u.pathname.startsWith('/assets/')) return e.respondWith(caches.match(e.request).then(r => r ?? fetch(e.request).then(n => { if (n.ok) { const k = n.clone(); caches.open(C).then(c => c.put(e.request, k)) } return n })))
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).then(n => { if (n.ok) { const k = n.clone(); e.waitUntil(caches.open(C).then(c => c.put('/', k)).then(keepApp).catch(() => {})) } return n }).catch(() => caches.match('/')))
})
self.addEventListener('push', e => { let d = {}; try { d = e.data.json() } catch {} e.waitUntil(self.registration.showNotification(d.title ?? 'openLife', { body: d.body, tag: d.tag, icon: '/icon-192.png', data: d.url ?? '/' })) })
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => l[0] ? l[0].focus().then(w => w.navigate(e.notification.data)) : self.clients.openWindow(e.notification.data))) })
