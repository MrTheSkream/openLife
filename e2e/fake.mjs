// A pretend AI service and a pretend Hevy, so the walk-through never needs a real key. node e2e/fake.mjs <port>
import { createServer } from 'node:http'
const meal = { items: [{ name: 'Saumon grillé', grams: 140, kcal: 290, protein: 30, carbs: 0, fat: 18, fiber: 0, sugar: 0, satFat: 3, salt: 0.2 }, { name: 'Riz blanc cuit', grams: 180, kcal: 234, protein: 4.5, carbs: 51, fat: 0.5, fiber: 1, sugar: 0, satFat: null, salt: null }], unsure: 'La quantité d’huile de cuisson.' }
const label = { readable: true, name: 'Granola maison', brand: 'Test', liquid: false, per: '100', servingG: 45, kcal: 440, protein: 10, carbs: 58, fat: 17, fiber: 8, sugar: 15, satFat: 3, salt: 0.1, caffeineMg: null, alcohol: null }
const it = (exerciseId, o = {}) => ({ exerciseId, sets: 3, reps: 10, repsMax: 12, seconds: null, kg: null, restSec: 60, group: null, rule: 'double', stepKg: 1, note: null, pyramid: null, ...o })
const coach = { reply: 'Voici une séance courte pour tes bras.\nTu peux la faire mardi.', proposals: [{ type: 'routine', why: 'Tes bras n’ont eu aucune série cette semaine.', routineId: null, name: 'Bras rapide', notes: null, items: [it('curl-db'), it('triceps-pushdown'), it('magic-lift'), it('plank', { reps: null, repsMax: null, seconds: 45, rule: 'time' })] }, { type: 'week', why: 'Le mardi est libre.', days: [{ weekday: 2, routines: ['Bras rapide'] }] }, { type: 'targets', why: 'Un peu plus de protéines.', kcal: 2300, proteinG: null, paceKgWeek: null }] }
createServer((q, r) => {
  let t = ''; q.on('data', c => t += c).on('end', () => {
    const send = (s, j) => r.writeHead(s, { 'content-type': 'application/json' }).end(JSON.stringify(j)), u = new URL(q.url, 'http://x')
    if (u.pathname === '/v1/models') return send(200, { data: [{ id: 'fake-vision' }, { id: 'fake-small' }] })
    if (u.pathname === '/v1/chat/completions') { const b = JSON.parse(t), n = b.response_format?.json_schema?.name; return send(200, { choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(n === 'meal' ? meal : n === 'label' ? label : n === 'coach' ? coach : { ok: true }) } }] }) }
    if (u.pathname === '/v1/workouts') { if (q.headers['api-key'] !== 'good-key-1234') return send(401, {}); const p = +u.searchParams.get('page'); return p > 2 ? send(404, {}) : send(200, { page: p, page_count: 2, workouts: [{ title: `Séance ${p}`, start_time: `2026-11-0${p}T17:00:00Z`, end_time: `2026-11-0${p}T18:00:00Z`, exercises: [{ title: 'Squat (Barbell)', sets: [{ type: 'normal', weight_kg: 80, reps: 5 }] }] }] }) }
    send(404, {})
  })
}).listen(+process.argv[2], '127.0.0.1')
