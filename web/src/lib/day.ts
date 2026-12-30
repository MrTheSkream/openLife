import type { Profile } from '@openlife/shared/schema.ts'
import { L } from './i18n.ts'

/** Cards of the day screen in their usual order. `off` ones only show once chosen; `module` ones follow their switch. */
export const CARDS: { id: string, name: () => string, module?: string, off?: true }[] = [
  { id: 'band', name: () => L('La journée en une ligne', 'The day on one line') }, { id: 'macros', name: () => L('Calories et macros', 'Calories and macros'), module: 'food' }, { id: 'recap', name: () => L('Bilans et saison', 'Recaps and season') }, { id: 'tiles', name: () => L('Tuiles', 'Tiles') }, { id: 'water', name: () => L('Eau', 'Water'), module: 'water' }, { id: 'rough', name: () => L('Conseil les jours difficiles', 'Advice on rough days') }, { id: 'train', name: () => L('Séance du jour', 'Workout of the day'), module: 'train' }, { id: 'muscles', name: () => L('Muscles du jour', 'Muscles of the day'), module: 'train' },
  { id: 'plan', name: () => L('Plan de repas à cocher', 'Meal plan to tick'), module: 'food' }, { id: 'meals', name: () => L('Repas', 'Meals'), module: 'food' }, { id: 'activities', name: () => L('Activités et récupération', 'Activities and recovery') }, { id: 'balance', name: () => L('Bilan de la semaine', 'The week’s balance'), module: 'food', off: true },
  { id: 'drinks', name: () => L('Boissons : sucre, alcool, caféine', 'Drinks: sugar, alcohol, caffeine'), module: 'food', off: true }, { id: 'supplements', name: () => L('Compléments', 'Supplements'), module: 'supplements' }, { id: 'fasting', name: () => L('Jeûne', 'Fasting'), module: 'fasting' }, { id: 'feel', name: () => L('Comment tu te sens', 'How you feel'), module: 'feel' },
]
/** Saved order first; a card added to the app later takes its usual place after the one before it. */
export function cardsOf(p: Pick<Profile, 'cards'>): { id: string, on: boolean }[] {
  const out = (p.cards ?? []).map(c => ({ id: c.replace(/^-/, ''), on: !c.startsWith('-') })).filter((c, i, l) => CARDS.some(k => k.id === c.id) && l.findIndex(x => x.id === c.id) === i)
  CARDS.forEach((k, i) => { if (out.some(c => c.id === k.id)) return; const before = CARDS.slice(0, i).reverse().find(b => out.some(c => c.id === b.id)), at = before ? out.findIndex(c => c.id === before.id) + 1 : 0; out.splice(at, 0, { id: k.id, on: !k.off }) })
  return out
}
export const saveCards = (l: { id: string, on: boolean }[]) => l.map(c => (c.on ? '' : '-') + c.id)
export const TILES: { id: string, name: () => string }[] = [
  { id: 'sleep', name: () => L('Sommeil', 'Sleep') }, { id: 'steps', name: () => L('Pas', 'Steps') }, { id: 'heart', name: () => L('Cœur', 'Heart') }, { id: 'weight', name: () => L('Poids', 'Weight') }, { id: 'left', name: () => L('Calories restantes', 'Calories left') }, { id: 'protein', name: () => L('Protéines', 'Protein') }, { id: 'fiber', name: () => L('Fibres', 'Fibre') }, { id: 'sugar', name: () => L('Sucres', 'Sugars') }, { id: 'salt', name: () => L('Sel', 'Salt') }, { id: 'water', name: () => L('Eau', 'Water') },
  { id: 'caffeine', name: () => L('Caféine', 'Caffeine') }, { id: 'alcohol', name: () => L('Alcool', 'Alcohol') }, { id: 'week', name: () => L('Bilan de la semaine', 'Week balance') }, { id: 'active', name: () => L('Calories actives', 'Active calories') }, { id: 'distance', name: () => L('Distance', 'Distance') }, { id: 'hrv', name: () => L('Variabilité (HRV)', 'Variability (HRV)') },
]
export const USUAL_TILES = ['sleep', 'steps', 'heart', 'weight']
export const tilesOf = (p: Pick<Profile, 'tiles'>) => (p.tiles ?? USUAL_TILES).filter(t => TILES.some(x => x.id === t))
