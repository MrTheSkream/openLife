// The online demo: the real app without an account, filled with invented data that stays in this browser.
import { exerciseById } from '@openlife/shared/exercises.ts'
import { kindNames } from '@openlife/shared/schema.ts'
import { loadEveryday } from '../lib/foods.ts'
import { L, getLang } from '../lib/i18n.ts'
import { go } from '../lib/router.ts'
import { all, get, save } from '../lib/store.ts'
import { demoRecords } from './data.ts'

const KEY = 'ol.demo', stamp = () => new Date().toDateString()
/** New data on the first visit, and on each new day so that "today" is never empty. */
export async function fill(force = false) {
  if (!force && localStorage.getItem(KEY) === stamp() && get('profile', 'me')) return
  const old = kindNames.flatMap(kind => all(kind).map(r => ({ kind, id: r.id })))
  if (old.length) save(old)
  const lang = getLang()
  save(demoRecords(await loadEveryday(), id => { const e = exerciseById.get(id); return (lang === 'fr' ? e?.name : e?.en) ?? id }, lang))
  localStorage.setItem(KEY, stamp())
}
export function DemoBar() {
  return <div className="demo"><span>{L('Démo, données inventées', 'Demo, invented data')}</span><button onClick={() => void fill(true).then(() => go('/'))}>{L('Remettre à zéro', 'Start over')}</button><a href="https://github.com/MrTheSkream/openLife#install" target="_blank" rel="noreferrer">{L('Installer', 'Install')}</a></div>
}
