// Fills an account with eight weeks of invented data, for screenshots and for trying the app.
// node scripts/demo.mjs <server> <token> [fr|en]
import { readFileSync } from 'node:fs'
import { exerciseById } from '../shared/src/exercises.ts'
import { demoRecords } from '../web/src/demo/data.ts'
const [, , url, token, lang = 'en'] = process.argv, now = +(process.env.DEMO_NOW ?? Date.now())
const foods = JSON.parse(readFileSync(new URL('../shared/data/ciqual.json', import.meta.url), 'utf8'))
const out = demoRecords(foods, id => { const e = exerciseById.get(id); return lang === 'fr' ? e.name : e.en }, lang, now).map(r => ({ ...r, updatedAt: Date.now() }))
for (let i = 0; i < out.length; i += 1500) { const r = await fetch(`${url}/api/sync`, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify({ since: 0, changes: out.slice(i, i + 1500) }) }), j = await r.json(); if (j.invalid?.length || !r.ok) { console.error(j.invalid?.slice(0, 3) ?? j); process.exit(1) } }
console.log(out.length, 'records')
