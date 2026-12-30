import { Check, MessageCircle, Send, SlidersHorizontal, Trash2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { SHARES, applyProposals, shares, type Proposal, type Share } from '@openlife/shared/coach.ts'
import { newId, type Chat } from '@openlife/shared/schema.ts'
import { aiError, useAi } from '../lib/ai.ts'
import { api } from '../lib/api.ts'
import { setProfile, useExercises, useProfile } from '../lib/derive.ts'
import { L, cap, dayName, fmt, weekdayName } from '../lib/i18n.ts'
import { U, Ux } from '../lib/units.ts'
import { go } from '../lib/router.ts'
import { get, list, put, remove, save, syncNow, useList, useRec } from '../lib/store.ts'
import { Btn, Chip, Empty, Icon, Item, Page, Sheet, Switch, useUi } from '../ui/kit.tsx'
import './coach.css'

const shareName = (s: Share) => ({ training: L('Séances et programmes', 'Workouts and routines'), food: L('Repas et objectifs', 'Food and targets'), body: L('Poids et mensurations', 'Weight and body'), health: L('Sommeil, pas et cœur', 'Sleep, steps and heart'), notes: L('Notes et ressenti', 'Notes and how you feel') })[s]
function Options({ onClose }: { onClose: () => void }) {
  const p = useProfile(), ai = useAi(), set = (c: NonNullable<typeof p.coach>) => setProfile({ coach: { ...p.coach, ...c } })
  return <Sheet title={L('Réglages du coach', 'Coach settings')} onClose={onClose}><p className="b">{L('Ce qu’il peut lire', 'What it may read')}</p><div className="list">{SHARES.map(s => <div className="item" key={s}><span className="t">{shareName(s)}</span><Switch label={shareName(s)} on={shares(p, s)} onChange={v => set({ share: { ...p.coach?.share, [s]: v } })} /></div>)}</div>
    {ai?.on && <p className="small soft">{ai.local ? L(`Tes messages et ces données sont lus par ${ai.model} sur ${ai.host}, dans le réseau du serveur.`, `Your messages and this data are read by ${ai.model} on ${ai.host}, on the server’s network.`) : L(`Tes messages et ces données sont envoyés à ${ai.host} (${ai.model}) à chaque question.`, `Your messages and this data are sent to ${ai.host} (${ai.model}) with each question.`)}</p>}
    <div className="list"><div className="item"><span className="t">{L('Point de la semaine', 'Weekly review')}<small>{L('Le dimanche soir, sans que tu demandes', 'Sunday evening, without you asking')}</small></span><Switch label={L('Point de la semaine', 'Weekly review')} on={!!p.coach?.weekly} onChange={weekly => set({ weekly })} /></div></div>
    <label className="field"><span>{L('Ce qu’il doit savoir de toi', 'What it should know about you')}</span><textarea className="in" defaultValue={p.coach?.about ?? ''} placeholder={L('1 h 30 par séance, genou gauche fragile, je n’aime pas courir…', '90 minutes a session, weak left knee, I do not like running…')} onBlur={e => set({ about: e.target.value.slice(0, 1500) })} /></label><Btn k="p" wide onClick={onClose}>OK</Btn></Sheet>
}
function NoCoach() {
  const ai = useAi(); if (!ai || ai.on) return null
  return <Empty action={ai.why === 'off' ? <Btn k="t" onClick={() => go('/assistant')}>{L('Utiliser Claude à la place', 'Use Claude instead')}</Btn> : undefined}>{ai.why === 'local' ? L('Le coach demande un serveur openLife.', 'The coach needs an openLife server.') : ai.why === 'offline' ? L('Le coach a besoin du réseau. Tes anciennes discussions restent lisibles.', 'The coach needs the network. Your past talks stay readable.') : L('Aucune IA n’est réglée sur ce serveur. Son administrateur peut en ajouter une dans les réglages. Autre possibilité : relie Claude à openLife, il saura répondre et modifier tes séances.', 'No AI is set up on this server. Its administrator can add one in the settings. Or connect Claude to openLife: it can answer and change your routines.')}</Empty>
}
const STARTS = () => [L('Comment s’est passée ma semaine ?', 'How did my week go?'), L('Qu’est-ce que je dois améliorer en premier ?', 'What should I improve first?'), L('Crée-moi une séance de 45 minutes', 'Build me a 45 minute workout'), L('Est-ce que je mange assez de protéines ?', 'Do I eat enough protein?')]
export function CoachPage() {
  const l = [...useList('chat')].sort((a, b) => a.data.at < b.data.at ? 1 : -1), ai = useAi(), [opts, setOpts] = useState(false)
  return <Page title={L('Coach', 'Coach')} parent="/train" right={<Icon label={L('Réglages du coach', 'Coach settings')} onClick={() => setOpts(true)}><SlidersHorizontal size={21} /></Icon>}><NoCoach />{ai?.on && <section className="card stack"><p>{L('Pose une question sur tes séances, tes repas ou ta semaine. Il propose, tu décides.', 'Ask about your workouts, food or week. It suggests, you decide.')}</p><Btn k="p" onClick={() => go('/coach/new')}><MessageCircle size={18} />{L('Nouvelle discussion', 'New talk')}</Btn></section>}
    {l.length > 0 && <div className="list">{l.map(c => <Item key={c.id} href={`/coach/${c.id}`} title={<span className={c.data.unread ? 'b' : ''}>{c.data.title}</span>} sub={cap(dayName(c.data.at.slice(0, 10), { weekday: 'long', day: 'numeric', month: 'short' }))} value={c.data.unread ? <span className="tag" style={{ background: 'var(--act)', color: 'var(--on-act)' }}>{L('nouveau', 'new')}</span> : undefined} />)}</div>}{opts && <Options onClose={() => setOpts(false)} />}</Page>
}
function ProposalCard({ p, state, onTake, onDecline }: { p: Proposal, state: string, onTake: () => void, onDecline: () => void }) {
  const { nameOf } = useExercises(), old = p.type === 'routine' && p.routineId ? get('routine', p.routineId) : undefined
  return <section className="coach-prop"><b>{p.type === 'routine' ? old ? L(`Modifier « ${old.name} »`, `Change “${old.name}”`) : L(`Nouvelle séance : ${p.name}`, `New routine: ${p.name}`) : p.type === 'week' ? L('Nouveau planning', 'New weekly plan') : L('Nouveaux objectifs', 'New targets')}</b><p className="small soft">{p.why}</p>
    {p.type === 'routine' && <ul>{p.items.map((i, k) => <li key={k}>{i.group && <span className="tag">{i.group}</span>} {nameOf(i.exerciseId)} <span className="soft">{i.pyramid ? `${{ up: L('pyramide montante', 'ascending pyramid'), down: L('pyramide descendante', 'descending pyramid'), full: L('pyramide triangle', 'triangle pyramid') }[i.pyramid]}, ` : ''}{i.sets} × {i.reps ? `${i.reps}${i.repsMax ? `–${i.repsMax}` : ''}` : `${i.seconds} s`}{i.kg ? `, ${Ux(i.exerciseId).kg.s(i.kg, 2)}` : ''}</span></li>)}{old?.items.filter(o => !p.items.some(i => i.exerciseId === o.exerciseId)).map(o => <li key={o.exerciseId} style={{ textDecoration: 'line-through', opacity: .6 }}>{nameOf(o.exerciseId)}</li>)}</ul>}
    {p.type === 'week' && <ul>{[1, 2, 3, 4, 5, 6, 0].map(d => ({ d, r: p.days.find(x => x.weekday === d)?.routines ?? [] })).filter(x => x.r.length).map(x => <li key={x.d}>{cap(weekdayName(x.d))} : {x.r.join(' + ')}</li>)}</ul>}
    {p.type === 'targets' && <ul>{p.kcal && <li>{U.kcal.s(p.kcal)} {L('par jour', 'a day')}</li>}{p.proteinG && <li>{p.proteinG} g {L('de protéines', 'of protein')}</li>}{p.paceKgWeek && <li>{U.kg.s(p.paceKgWeek, 2)} {L('par semaine', 'a week')}</li>}</ul>}
    {state === 'open' ? <div className="row"><Btn sm k="p" className="grow" onClick={onTake}><Check size={17} />{L('Accepter', 'Accept')}</Btn><Btn sm className="grow" onClick={onDecline}><X size={17} />{L('Non merci', 'No thanks')}</Btn></div> : <p className="small b">{state === 'taken' ? <span className="ok">{L('Accepté', 'Accepted')}</span> : <span className="soft">{L('Refusé', 'Declined')}</span>}</p>}</section>
}
export function ChatPage({ id, workoutId, ask }: { id: string, workoutId?: string | null, ask?: string | null }) {
  const saved = useRec('chat', id), ai = useAi(), [text, setText] = useState(ask ?? ''), [wait, setWait] = useState<{ text: string, at: string } | null>(null), [err, setErr] = useState(''), { toast, ask: sure } = useUi(), end = useRef<HTMLDivElement>(null), own = useRef(id === 'new' ? newId() : id), cid = own.current, chat = useRec('chat', cid) ?? saved, p = useProfile()
  useEffect(() => { if (chat?.unread) put('chat', cid, { ...chat, unread: false }) }, [chat?.unread])
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [chat?.messages.length, wait])
  const send = async (t: string) => {
    if (!t.trim() || wait) return
    const at = new Date().toISOString(), mine = { role: 'me' as const, text: t.trim(), at }, before: Chat = get('chat', cid) ?? { title: t.trim().slice(0, 80), at, kind: workoutId ? 'workout' : 'chat', messages: [] }
    setText(''); setErr(''); setWait(mine)
    try {
      await syncNow() // The coach reads the server's copy: send the last sets and meals first.
      const r = await api<{ reply: string, proposals: Proposal[], dropped: number }>('/api/coach', { messages: [...before.messages, mine].map(({ role, text }) => ({ role, text })), ...(workoutId ? { workoutId } : {}) })
      put('chat', cid, { ...before, at, messages: [...before.messages, mine, { role: 'coach' as const, text: r.reply || '…', at: new Date().toISOString(), proposals: r.proposals, state: r.proposals.map(() => 'open' as const), ...(r.dropped ? { dropped: r.dropped } : {}) }].slice(-200) })
      if (id === 'new') go(`/coach/${cid}`, true)
    } catch (e) { setErr(aiError(e)); setText(t) }
    setWait(null)
  }
  const settle = (m: number, k: number, v: 'taken' | 'declined') => { const c = get('chat', cid)!; return { kind: 'chat' as const, id: cid, data: { ...c, messages: c.messages.map((x, i) => i === m ? { ...x, state: x.state!.map((s, j) => j === k ? v : s) } : x) } } }
  const take = (m: number, k: number) => {
    const msg = get('chat', cid)!.messages[m]!, l = msg.proposals as Proposal[], pr = l[k]!
    // A week can name routines of the same answer that are still waiting: they are taken with it.
    const also = pr.type === 'week' ? l.map((x, i) => ({ x, i })).filter(({ x, i }) => x.type === 'routine' && msg.state![i] === 'open' && pr.days.some(d => d.routines.some(n => n.toLowerCase() === x.name.toLowerCase()))) : []
    const edits = applyProposals([...also.map(a => a.x), pr], { routines: list('routine'), plan: get('plan', 'me'), profile: p })
    let c = settle(m, k, 'taken').data; for (const a of also) c = { ...c, messages: c.messages.map((x, i) => i === m ? { ...x, state: x.state!.map((s, j) => j === a.i ? 'taken' as const : s) } : x) }
    toast(L('C’est appliqué', 'Applied'), save([...edits, { kind: 'chat', id: cid, data: c }]))
  }
  const messages = chat?.messages ?? [], starts = useMemo(STARTS, [])
  return <main className="app coach"><div className="top"><Icon label={L('Retour', 'Back')} onClick={() => go('/coach', true)}><X /></Icon><h1 style={{ fontSize: '1.2rem' }}>{chat?.title ?? L('Coach', 'Coach')}</h1>{chat && <Icon label={L('Supprimer la discussion', 'Delete this talk')} onClick={async () => { if (await sure({ title: L('Supprimer cette discussion ?', 'Delete this talk?'), ok: L('Supprimer', 'Delete'), danger: true })) { toast(L('Discussion supprimée', 'Talk deleted'), remove('chat', cid)); go('/coach', true) } }}><Trash2 size={20} /></Icon>}</div>
    <div className="stack" aria-live="polite">{!messages.length && !wait && ai?.on && <div className="chips">{starts.map(s => <Chip key={s} onClick={() => void send(s)}>{s}</Chip>)}</div>}{!messages.length && <NoCoach />}
      {messages.map((m, i) => <div key={i} className={`msg ${m.role}`}><p>{m.text}</p>{(m.proposals as Proposal[] | undefined)?.map((x, k) => <ProposalCard key={k} p={x} state={m.state?.[k] ?? 'open'} onTake={() => take(i, k)} onDecline={() => save([settle(i, k, 'declined')])} />)}{!!m.dropped && <p className="small soft">{L(`${m.dropped} élément(s) écarté(s) : exercice inconnu ou objectif trop bas pour être sûr.`, `${m.dropped} item(s) left out: unknown exercise, or a target too low to be safe.`)}</p>}</div>)}
      {wait && <><div className="msg me"><p>{wait.text}</p></div><p className="soft" role="status">{L('Il regarde tes données…', 'Looking at your data…')}</p></>}{err && <p className="err" role="alert">{err}</p>}<div ref={end} /></div>
    {ai?.on && <form className="say" onSubmit={e => { e.preventDefault(); void send(text) }}><textarea className="in" rows={1} value={text} aria-label={L('Ton message', 'Your message')} placeholder={L('Écris au coach', 'Write to the coach')} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(text) } }} /><button className="btn p" type="submit" disabled={!text.trim() || !!wait} aria-label={L('Envoyer', 'Send')}><Send size={20} /></button></form>}
  </main>
}
