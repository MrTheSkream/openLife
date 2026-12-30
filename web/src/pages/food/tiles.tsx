import { Activity, Candy, Coffee, Droplets, Flame, HeartPulse, Route, Scale, Shell, Wheat, Wine, Beef } from 'lucide-react'
import { useMemo, type CSSProperties, type ReactNode } from 'react'
import { drinkSum } from '@openlife/shared/drinks.ts'
import { weekBalance } from '@openlife/shared/foodstats.ts'
import { dayTotals, targetsOn } from '@openlife/shared/summary.ts'
import { useBody, useSource } from '../../lib/derive.ts'
import { L, fmt, signed } from '../../lib/i18n.ts'
import { U } from '../../lib/units.ts'
import { go } from '../../lib/router.ts'
import { useList, useRec } from '../../lib/store.ts'
import { Bar } from '../../ui/kit.tsx'
import { useEnergy } from './common.tsx'
import { glassText } from './drinks.tsx'

/** Extra tiles a person can put on the day screen. */
export function FoodTile({ id, date }: { id: string, date: string }) {
  const s = useSource(), b = useBody(s), p = s.profile, h = useRec('health', date), { e, u } = useEnergy(), water = useList('water'), l = useMemo(() => s.diary.filter(d => d.data.date === date).map(d => d.data), [s.diary, date]), n = dayTotals(l).eaten, t = targetsOn(s, b, date), d = drinkSum(l), kj = p.energyUnit === 'kJ' ? 4.184 : 1
  const tile = (c: string, icon: ReactNode, label: string, value: ReactNode, sub?: ReactNode, to = '/food') => <button type="button" className="tile" style={{ '--c': c } as CSSProperties} onClick={() => go(to)}><span className="lab">{icon}{label}</span><span className="num">{value}</span><span className="small soft">{sub ?? ' '}</span></button>
  const g = (v: number | undefined) => v != null ? <>{fmt(v, v < 10 ? 1 : 0)} <small>g</small></> : '–', day = date === s.today ? '/food' : `/food/${date}`
  switch (id) {
    case 'left': { const v = t ? t.kcal - (n.energy ?? 0) : null; return tile('var(--food)', <Flame size={17} />, v != null && v < 0 ? L('En trop', 'Over') : L('Restantes', 'Left'), v != null ? <>{e(Math.abs(v))} <small>{u}</small></> : '–', t ? `${L('sur', 'of')} ${e(t.kcal)}` : undefined, day) }
    case 'protein': return tile('var(--move)', <Beef size={17} />, L('Protéines', 'Protein'), g(n.protein ?? 0), t && <Bar value={n.protein ?? 0} max={t.protein} color="var(--move)" />, day)
    case 'fiber': return tile('var(--ok)', <Wheat size={17} />, L('Fibres', 'Fibre'), g(n.fiber), t && <Bar value={n.fiber ?? 0} max={t.fiber} color="var(--ok)" />, day)
    case 'sugar': return tile('var(--food)', <Candy size={17} />, L('Sucres', 'Sugars'), g(n.sugar), undefined, day)
    case 'salt': return tile('var(--ink)', <Shell size={17} />, L('Sel', 'Salt'), g(n.salt), L('repère : 5 g', 'guide: 5 g'), day)
    case 'water': { const ml = water.filter(w => w.data.date === date).reduce((a, w) => a + w.data.ml, 0) + (p.waterFromDrinks ? d.waterMl : 0); return tile('var(--water)', <Droplets size={17} />, L('Eau', 'Water'), <>{U.water(ml)} <small>{U.waterU()}</small></>, <Bar value={ml} max={p.waterGoalMl} color="var(--water)" />, '/') }
    case 'caffeine': return tile('var(--ink)', <Coffee size={17} />, L('Caféine', 'Caffeine'), <>{fmt(d.caffeineMg)} <small>mg</small></>, L('repère : 400 mg', 'guide: 400 mg'), day)
    case 'alcohol': return tile('var(--sleep)', <Wine size={17} />, L('Alcool', 'Alcohol'), <small style={{ fontSize: '1.2rem', color: 'var(--ink)' }}>{glassText(d.alcohol)}</small>, d.alcohol ? `${fmt(d.alcohol, 1)} g` : undefined, day)
    case 'week': { const w = weekBalance(s, b, p.weekStart, date < s.today ? date : s.today); return tile('var(--food)', <Scale size={17} />, L('Semaine', 'Week'), w.counted ? <>{signed(w.sum * kj, 0)} <small>{u}</small></> : '–', w.counted ? `${U.kg.d(w.kg, 2)}` : undefined, '/food') }
    case 'active': return tile('var(--move)', <Activity size={17} />, L('Actives', 'Active'), h?.activeKcal != null ? <>{e(h.activeKcal)} <small>{u}</small></> : '–', undefined, '/steps')
    case 'distance': return tile('var(--move)', <Route size={17} />, L('Distance', 'Distance'), h?.distanceM != null ? <>{U.km.n(h.distanceM, 1)} <small>{U.km.u()}</small></> : '–', undefined, '/steps')
    case 'hrv': return tile('var(--heart)', <HeartPulse size={17} />, 'HRV', h?.hrvMs != null ? <>{fmt(h.hrvMs)} <small>ms</small></> : '–', undefined, '/heart')
    default: return null
  }
}
