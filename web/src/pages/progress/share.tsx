import { Download, ImagePlus, Share2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { oneEach, recordLog } from '@openlife/shared/progress.ts'
import { recap, type Period } from '@openlife/shared/recap.ts'
import type { Muscle, Workout } from '@openlife/shared/schema.ts'
import { byDate, muscleSets, setsOf, volumeOf } from '@openlife/shared/training.ts'
import { useExercises, useProfile, useWorkouts } from '../../lib/derive.ts'
import { L, cap, dayName, fmt } from '../../lib/i18n.ts'
import { native } from '../../lib/native.ts'
import { giveFile } from '../../lib/files.ts'
import { useRec } from '../../lib/store.ts'
import { Ux } from '../../lib/units.ts'
import { SHAPES } from '../../ui/Figure.tsx'
import { Btn, Chip, Empty, Field, Page, Seg, useUi } from '../../ui/kit.tsx'
import { kgText, minText, recordValue, tonnes, trophyText, useLog, whatValue } from './common.tsx'
import { periodName } from './recaps.tsx'

type Fact = { id: string, label: string, value: string }
type Card = { title: string, sub: string, facts: Fact[], lines: Fact[], muscles: Partial<Record<Muscle, number>> }
const SIZE = { story: [1080, 1920], post: [1080, 1350], square: [1080, 1080] } as const
export const COLORS = { blue: ['#1c2f9e', '#ffd35c'], green: ['#0a5a50', '#ffcf6b'], purple: ['#43278f', '#ffb27a'], ink: ['#141a2a', '#93a8ff'], rust: ['#8c3212', '#ffe08a'] } as const
type Look = { size: keyof typeof SIZE, color: keyof typeof COLORS, off: string[], map: boolean, name: string, photo: ImageBitmap | null, shade: number, shift: number }

function wrap(g: CanvasRenderingContext2D, text: string, width: number): string[] { const out: string[] = []; let l = ''; for (const w of text.split(' ')) { const t = l ? `${l} ${w}` : w; if (l && g.measureText(t).width > width) { out.push(l); l = w } else l = t } return [...out, l] }
/** The whole picture, drawn here: the photo never leaves the device unless the person shares the result. */
export function paint(c: HTMLCanvasElement, card: Card, k: Look) {
  const [w, h] = SIZE[k.size], g = c.getContext('2d')!, [ground, bright] = COLORS[k.color], M = 84, head = "'Bricolage Grotesque Variable',system-ui,sans-serif", body = "'Figtree Variable',system-ui,sans-serif"; c.width = w; c.height = h
  g.fillStyle = ground; g.fillRect(0, 0, w, h)
  if (k.photo) { const s = Math.max(w / k.photo.width, h / k.photo.height), pw = k.photo.width * s, ph = k.photo.height * s; g.drawImage(k.photo, (w - pw) / 2, (h - ph) * k.shift, pw, ph); g.fillStyle = `rgba(8,12,24,${k.shade})`; g.fillRect(0, 0, w, h); const f = g.createLinearGradient(0, h * 0.35, 0, h); f.addColorStop(0, 'rgba(8,12,24,0)'); f.addColorStop(1, 'rgba(8,12,24,.72)'); g.fillStyle = f; g.fillRect(0, 0, w, h) }
  g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'
  const facts = card.facts.filter(f => !k.off.includes(f.id)), first = facts[0], tall = k.size === 'story', lines = card.lines.filter(f => !k.off.includes(f.id)).slice(0, 5), rest = facts.slice(1, 7)
  let y = tall ? 250 : 130
  if (k.name) { g.font = `600 40px ${body}`; g.globalAlpha = 0.85; g.fillText(k.name, M, y); g.globalAlpha = 1; y += 70 } else y += 10
  g.font = `700 ${tall ? 84 : 70}px ${head}`; for (const l of wrap(g, card.title, w - 2 * M).slice(0, 3)) { y += tall ? 40 : 30; g.fillText(l, M, y); y += tall ? 52 : 44 }
  g.font = `500 38px ${body}`; g.globalAlpha = 0.85; y += 18; g.fillText(card.sub, M, y); g.globalAlpha = 1
  // Everything else is stacked from the bottom, so a photo keeps its middle free. Lines leave first when room is short.
  let b = h - (tall ? 190 : 84); const big = tall ? 230 : k.size === 'post' ? 180 : 150, needs = () => 78 + lines.length * 78 + (lines.length ? 10 : 0) + Math.ceil(rest.length / 3) * 142 + 20 + 62 + big * 0.78 + 40
  while (needs() > b - y && lines.length > 1) lines.pop()
  while (needs() > b - y && rest.length > 3) rest.pop()
  while (needs() > b - y && (lines.length || rest.length)) if (lines.length) lines.pop(); else rest.pop()
  g.font = `700 34px ${head}`; g.globalAlpha = 0.8; g.fillText('openLife', M, b); g.globalAlpha = 1; b -= 78
  for (const l of [...lines].reverse()) { g.font = `600 36px ${body}`; g.textAlign = 'right'; g.fillText(l.value, w - M, b); const vw = g.measureText(l.value).width; g.textAlign = 'left'; let t = l.label; g.font = `500 36px ${body}`; while (g.measureText(t).width > w - 2 * M - vw - 40 && t.length > 4) t = `${t.slice(0, -2).trimEnd()}…`; g.fillText(t, M, b); b -= 38; g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(M, b - 14, w - 2 * M, 2); g.fillStyle = '#fff'; b -= 40 }
  if (lines.length) b -= 10
  const cols = 3, cw = (w - 2 * M) / cols, rows = Math.ceil(rest.length / cols)
  rest.forEach((f, i) => { const x = M + i % cols * cw, yy = b - (rows - 1 - Math.floor(i / cols)) * 142; g.font = `500 30px ${body}`; g.globalAlpha = 0.85; g.fillText(f.label, x, yy, cw - 16); g.globalAlpha = 1; g.font = `700 54px ${head}`; g.fillText(f.value, x, yy - 44, cw - 16) }); b -= rows * 142 + (rows ? 20 : 0)
  if (first) { g.font = `500 42px ${body}`; g.fillText(first.label, M, b); let px = big; g.font = `700 ${px}px ${head}`; while (g.measureText(first.value).width > w - 2 * M && px > 90) { px -= 10; g.font = `700 ${px}px ${head}` } g.fillStyle = bright; g.fillText(first.value, M - px * 0.03, b - 62); g.fillStyle = '#fff'; b -= 62 + px * 0.78 }
  const room = b - 40 - (y + 30)
  if (k.map && room > 220) { const s = Math.min(room / 184, (w - 2 * M) / 184, 4.6), x0 = (w - 184 * s) / 2 - 8 * s, y0 = y + 30 + (room - 184 * s) / 2, top = Math.max(1, ...Object.values(card.muscles)); g.save(); g.translate(x0, y0); g.scale(s, s); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = 'rgba(255,255,255,.16)'
    // One silhouette is drawn on its own layer, so that its overlapping strokes do not show.
    const layer = document.createElement('canvas'); layer.width = w; layer.height = h; const q = layer.getContext('2d')!; q.translate(x0, y0); q.scale(s, s); q.lineCap = q.lineJoin = 'round'; q.strokeStyle = q.fillStyle = '#fff'
    for (const x of [50, 150]) { q.beginPath(); q.arc(x, 13, 10, 0, 7); q.fill(); const st = (d: string, n: number, fill = false) => { const p = new Path2D(d); q.lineWidth = n; q.stroke(p); if (fill) q.fill(p) }; st(`M${x} 20V34`, 10); st(`M${x - 15} 43H${x + 15}L${x + 10} 72L${x + 11} 92H${x - 11}L${x - 10} 72Z`, 13, true); for (const e of [-1, 1]) { st(`M${x + e * 21} 46L${x + e * 25} 68L${x + e * 26} 94`, 12); st(`M${x + e * 10} 96L${x + e * 11} 132L${x + e * 10} 172`, 16) } }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.18; g.drawImage(layer, 0, 0); g.globalAlpha = 1; g.translate(x0, y0); g.scale(s, s)
    for (const z of SHAPES) { const v = Math.max(0, ...z.m.map(m => card.muscles[m] ?? 0)) / top; if (!v) continue; g.globalAlpha = 0.3 + 0.7 * v; g.fillStyle = bright; g.fill(new Path2D(z.d)) } g.restore(); g.globalAlpha = 1 }
}
const saved = () => { try { return JSON.parse(localStorage.getItem('ol.share') ?? '{}') as Partial<Look> } catch { return {} } }
function Editor({ card, file }: { card: Card, file: string }) {
  const p = useProfile(), canvas = useRef<HTMLCanvasElement>(null), input = useRef<HTMLInputElement>(null), { toast } = useUi(), [k, setK] = useState<Look>(() => ({ size: 'story', color: 'blue', off: ['weight'], map: true, name: p.name, shade: 0.3, shift: 0.5, ...saved(), photo: null })), set = (c: Partial<Look>) => setK(o => ({ ...o, ...c })), [fonts, setFonts] = useState(false)
  useEffect(() => { void Promise.all(["700 80px 'Bricolage Grotesque Variable'", "600 40px 'Figtree Variable'"].map(f => document.fonts.load(f))).finally(() => setFonts(true)) }, [])
  useEffect(() => { if (canvas.current) paint(canvas.current, card, k); const { photo: _, ...keep } = k; try { localStorage.setItem('ol.share', JSON.stringify(keep)) } catch { /* private window */ } }, [k, card, fonts])
  const flip = (id: string) => set({ off: k.off.includes(id) ? k.off.filter(x => x !== id) : [...k.off, id] })
  const send = () => canvas.current!.toBlob(b => { if (b) void giveFile(b, `openlife-${file}.jpg`).catch(() => toast(L('Partage impossible sur cet appareil', 'Sharing is not possible on this device'))) }, 'image/jpeg', 0.92)
  return <><canvas ref={canvas} className="share" role="img" aria-label={[card.title, ...card.facts.filter(f => !k.off.includes(f.id)).map(f => `${f.label} ${f.value}`)].join(', ')} /><Btn k="p" wide onClick={send}>{native || matchMedia('(pointer:coarse)').matches ? <Share2 size={18} /> : <Download size={18} />}{L('Partager ou enregistrer', 'Share or save')}</Btn>
    <section className="card stack"><Seg label={L('Format', 'Format')} value={k.size} onValue={size => set({ size })} options={[['story', 'Story'], ['post', 'Post'], ['square', L('Carré', 'Square')]]} /><Field label={L('Couleur', 'Colour')}><div className="row" role="group">{(Object.keys(COLORS) as (keyof typeof COLORS)[]).map((x, i) => <button type="button" key={x} aria-label={[L('Bleu', 'Blue'), L('Vert', 'Green'), L('Violet', 'Purple'), L('Nuit', 'Night'), L('Rouille', 'Rust')][i]} aria-pressed={k.color === x} onClick={() => set({ color: x })} style={{ width: '2.75rem', height: '2.75rem', borderRadius: '.9rem', background: COLORS[x][0], boxShadow: k.color === x ? '0 0 0 3px var(--card),0 0 0 6px var(--act)' : 'none' }} />)}</div></Field>
      <input ref={input} type="file" accept="image/*" hidden onChange={async e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) try { set({ photo: await createImageBitmap(f) }) } catch { toast(L('Image illisible', 'Unreadable image')) } }} />{k.photo ? <><Btn onClick={() => set({ photo: null })}><X size={18} />{L('Retirer ma photo', 'Remove my photo')}</Btn><Field label={L('Assombrir', 'Darken')}><input type="range" min="0" max="80" value={k.shade * 100} onChange={e => set({ shade: +e.target.value / 100 })} style={{ height: '2.5rem' }} /></Field><Field label={L('Cadrer en hauteur', 'Move up or down')}><input type="range" min="0" max="100" value={k.shift * 100} onChange={e => set({ shift: +e.target.value / 100 })} style={{ height: '2.5rem' }} /></Field></> : <Btn onClick={() => input.current?.click()}><ImagePlus size={18} />{L('Mettre ma photo en fond', 'Use my photo as background')}</Btn>}<p className="small soft">{L('L’image est fabriquée sur ton appareil. Ta photo n’est envoyée nulle part.', 'The image is made on your device. Your photo is not sent anywhere.')}</p></section>
    <section className="card stack"><h2 style={{ margin: 0 }}>{L('Ce que je montre', 'What I show')}</h2><div className="chips">{[...card.facts, ...card.lines].map(f => <Chip key={f.id} on={!k.off.includes(f.id)} onClick={() => flip(f.id)}>{f.label}</Chip>)}{Object.keys(card.muscles).length > 0 && <Chip on={k.map} onClick={() => set({ map: !k.map })}>{L('Carte des muscles', 'Muscle map')}</Chip>}</div><Field label={L('Mon nom (vide : pas de nom)', 'My name (empty: no name)')}><input className="in" value={k.name} maxLength={40} onChange={e => set({ name: e.target.value })} /></Field></section></>
}
export function SharePeriod({ period, date }: { period: Period, date: string }) {
  const l = useLog(), { nameOf } = useExercises(), r = useMemo(() => recap(l, period, date), [l, period, date]), card = useMemo((): Card => ({
    title: { week: L('Ma semaine', 'My week'), month: cap(dayName(r.from, { month: 'long', year: 'numeric' })), year: L(`Mon année ${r.from.slice(0, 4)}`, `My ${r.from.slice(0, 4)}`) }[period], sub: period === 'week' ? periodName(period, r.from, l.profile.weekStart) : L(`${r.activeDays.length} jours actifs`, `${r.activeDays.length} active days`),
    facts: [r.workouts > 0 && { id: 'workouts', label: r.workouts > 1 ? L('séances', 'workouts') : L('séance', 'workout'), value: fmt(r.workouts) }, r.volume > 0 && { id: 'volume', label: L('soulevés', 'lifted'), value: tonnes(r.volume) }, r.minutes > 0 && { id: 'minutes', label: L('en salle', 'in the gym'), value: minText(r.minutes) }, r.sportMin > 0 && { id: 'sport', label: L('de sport', 'of sport'), value: minText(r.sportMin) }, r.records.length > 0 && { id: 'records', label: r.records.length > 1 ? L('records', 'records') : L('record', 'record'), value: fmt(r.records.length) }, r.steps && { id: 'steps', label: L('pas par jour', 'steps a day'), value: fmt(r.steps.mean) }, r.sleep && { id: 'sleep', label: L('par nuit', 'a night'), value: minText(r.sleep.mean) }, r.streak > 1 && { id: 'streak', label: L('semaines de suite', 'weeks in a row'), value: fmt(r.streak) }, r.weight && { id: 'weight', label: L('sur la balance', 'on the scale'), value: `${r.weight.to - r.weight.from > 0 ? '+' : '−'}${kgText(Math.abs(r.weight.to - r.weight.from))}` }].filter(x => !!x) as Fact[],
    lines: [r.topRecord && { id: 'top', label: nameOf(r.topRecord.exerciseId, r.topRecord.name), value: recordValue(r.topRecord) }, ...r.sports.slice(0, 2).filter(x => x.distanceM).map(x => ({ id: `km-${x.type}`, label: L('Distance', 'Distance'), value: whatValue('steps', Math.round(x.distanceM / 1000)) + ' km' })).slice(0, 1), r.trophies[0] && { id: 'trophy', label: L('Trophée', 'Trophy'), value: trophyText(r.trophies.at(-1)!.id, r.trophies.at(-1)!.need) }].filter(x => !!x) as Fact[], muscles: r.muscles,
  }), [r, period, nameOf, l])
  return <Page title={L('Image à partager', 'Image to share')} parent="/recaps">{card.facts.length ? <Editor card={card} file={`${period}-${r.from}`} /> : <Empty>{L('Rien à montrer sur cette période.', 'Nothing to show for this period.')}</Empty>}</Page>
}
export function ShareWorkout({ id }: { id: string }) {
  const w = useRec('workout', id), all = useWorkouts(), { of, nameOf } = useExercises(), p = useProfile(), card = useMemo((): Card | null => {
    if (!w) return null
    const hits = oneEach(recordLog(all.filter(x => byDate(x, w) < 0 && x !== w).concat({ ...w, active: false } as Workout), p.oneRm)).filter(h => h.date === w.date && w.exercises.some(e => e.exerciseId === h.exerciseId)), best = w.exercises.flatMap((e, i) => { const s = e.sets.filter(x => x.done && x.type !== 'warmup').sort((a, b) => (b.kg ?? 0) - (a.kg ?? 0) || (b.reps ?? 0) - (a.reps ?? 0))[0]; return s ? [{ id: `e${i}`, label: nameOf(e.exerciseId, e.name), value: s.kg ? `${s.reps ?? 0} × ${kgText(s.kg, 2, Ux(e.exerciseId))}` : s.reps ? `${s.reps} reps` : s.sec ? minText(s.sec / 60) : '' }] : [] })
    return { title: w.name, sub: cap(dayName(w.date)), facts: [volumeOf(w) > 0 && { id: 'volume', label: L('soulevés', 'lifted'), value: tonnes(volumeOf(w)) }, { id: 'sets', label: L('séries', 'sets'), value: fmt(setsOf(w)) }, w.durationSec && { id: 'minutes', label: L('de séance', 'of training'), value: minText(w.durationSec / 60) }, hits.length > 0 && { id: 'records', label: hits.length > 1 ? L('records', 'records') : L('record', 'record'), value: fmt(hits.length) }].filter(x => !!x) as Fact[], lines: best, muscles: muscleSets([w], of, w.date, w.date) }
  }, [w, all, of, nameOf, p.oneRm])
  return <Page title={L('Image à partager', 'Image to share')} parent={`/workout/${id}`}>{card ? <Editor card={card} file={w!.date} /> : <Empty>{L('Cette séance n’existe plus.', 'This workout no longer exists.')}</Empty>}</Page>
}
