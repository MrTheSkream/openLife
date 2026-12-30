// Where a nutrient is found: in foods the person already eats, then in everyday foods of the table. Always for a usual
// portion, so that a pinch of dried herbs never looks better than a plate of lentils.
import { plain, type CatalogRow } from './foods.ts'
import { habitKey, habits } from './habits.ts'
import { scale } from './nutrition.ts'
import type { DiaryEntry, Food, Nutrient, Nutrients } from './schema.ts'

/** Code of the table, usual portion in g, and the name used at the shop. Liver is left out on purpose: one plate holds many days of vitamin A. */
const EVERYDAY = `22010 110 Œufs|Eggs;26034 80 Sardines à l’huile|Sardines in oil;26019 120 Maquereau|Mackerel;25996 130 Saumon|Salmon;27014 130 Truite|Trout;25998 60 Hareng fumé|Smoked herring;26037 60 Saumon fumé|Smoked salmon;26180 80 Thon en boîte|Tinned tuna;25997 130 Cabillaud|Cod;26015 130 Lieu noir|Saithe;26120 130 Merlu|Hake
10013 100 Moules|Mussels;10011 80 Huîtres|Oysters;10007 90 Crevettes|Prawns;10004 90 Noix de Saint-Jacques|Scallops;36006 130 Cuisse de poulet|Chicken thigh;36308 130 Escalope de dinde|Turkey breast;6251 125 Steak haché 5 %|Lean minced beef;6200 125 Steak de bœuf|Beef steak;28203 125 Filet mignon de porc|Pork tenderloin;21503 120 Gigot d’agneau|Leg of lamb;6520 125 Escalope de veau|Veal;28900 45 Jambon blanc|Cooked ham
20360 200 Lentilles|Lentils;20507 180 Pois chiches|Chickpeas;20503 180 Haricots rouges|Kidney beans;20502 180 Haricots blancs|White beans;20513 180 Flageolets|Flageolet beans;20506 180 Pois cassés|Split peas;20037 150 Petits pois|Peas;20500 150 Fèves|Broad beans;20904 120 Tofu|Tofu;20917 100 Tempeh|Tempeh
9341 200 Quinoa|Quinoa;9103 200 Riz complet|Brown rice;9811 200 Pâtes|Pasta;9691 200 Boulgour|Bulgur;9683 200 Semoule|Couscous;7110 70 Pain complet|Wholemeal bread;7125 70 Pain de seigle|Rye bread;32140 50 Flocons d’avoine|Rolled oats;32141 50 Muesli|Muesli;9660 15 Germe de blé|Wheat germ;4003 200 Pommes de terre|Potatoes;4102 200 Patate douce|Sweet potato;15020 100 Châtaignes|Chestnuts
20027 180 Épinards|Spinach;20351 180 Brocoli|Broccoli;20309 150 Choux de Bruxelles|Brussels sprouts;20014 80 Chou rouge|Red cabbage;20017 180 Chou-fleur|Cauliflower;20301 180 Blettes|Chard;20030 180 Haricots verts|Green beans;20349 150 Asperges|Asparagus;20000 120 Artichaut|Artichoke;20353 150 Carottes|Carrots;20096 180 Potiron|Pumpkin;20021 180 Courgettes|Courgettes;20087 100 Poivron rouge|Red pepper;20276 120 Tomates|Tomatoes;20056 80 Champignons de Paris|Button mushrooms;20212 80 Shiitakés|Shiitake mushrooms
13004 75 Avocat|Avocado;20003 120 Betterave|Beetroot;20118 150 Fenouil|Fennel;20026 80 Endives|Chicory;20031 60 Laitue|Lettuce;20099 50 Mâche|Lamb’s lettuce;20217 40 Roquette|Rocket;20022 40 Cresson|Watercress;20327 150 Poireaux|Leeks;20066 100 Maïs doux|Sweetcorn;20019 150 Concombre|Cucumber;20045 80 Radis|Radishes
13034 150 Orange|Orange;13021 140 Kiwis|Kiwis;13014 150 Fraises|Strawberries;13015 125 Framboises|Raspberries;13029 125 Mûres|Blackberries;13028 125 Myrtilles|Blueberries;13007 100 Cassis|Blackcurrants;13024 140 Clémentines|Clementines;13002 150 Ananas|Pineapple;13025 150 Mangue|Mango;13005 120 Banane|Banana;13039 160 Pomme|Apple;13037 150 Poire|Pear;13043 150 Pêche|Peach;13000 120 Abricots|Apricots;13026 200 Melon|Melon;13395 125 Raisin|Grapes;13083 100 Goyave|Guava;13013 40 Figues sèches|Dried figs;13001 40 Abricots secs|Dried apricots;13042 40 Pruneaux|Prunes;13011 40 Dattes|Dates
15000 30 Amandes|Almonds;15004 30 Noisettes|Hazelnuts;15005 30 Noix|Walnuts;15054 30 Noix de cajou|Cashews;15044 30 Pistaches|Pistachios;15001 30 Cacahuètes|Peanuts;15011 20 Graines de tournesol|Sunflower seeds;15064 20 Graines de courge|Pumpkin seeds;15025 15 Pignons de pin|Pine nuts;15034 10 Graines de lin|Flax seeds;15047 10 Graines de chia|Chia seeds;15202 20 Beurre de cacahuète|Peanut butter;15203 15 Tahini|Tahini
19041 250 Lait demi-écrémé|Semi-skimmed milk;19593 125 Yaourt nature|Plain yogurt;19646 150 Fromage blanc|Fromage blanc;19865 200 Kéfir|Kefir;12115 30 Emmental|Emmental;12110 30 Comté|Comté;12120 20 Parmesan|Parmesan;12001 30 Camembert|Camembert;12812 30 Bûche de chèvre|Goat cheese;12060 40 Feta|Feta;19590 60 Mozzarella|Mozzarella;12726 30 Cheddar|Cheddar;18901 250 Boisson au soja enrichie en calcium|Soy drink with calcium
17130 12 Huile de colza|Rapeseed oil;17270 12 Huile d’olive|Olive oil;17220 12 Huile de noix|Walnut oil;17440 12 Huile de tournesol|Sunflower oil`
type Everyday = { code: string, g: number, fr: string, en: string }
const table: Everyday[] = EVERYDAY.split(/[;\n]/).map(l => { const [, code, g, fr, en] = /^(\S+) (\d+) (.+)\|(.+)$/.exec(l)!; return { code: code!, g: +g!, fr: fr!, en: en! } })

/** Nutrients people look for. Sugar, salt, alcohol and the like only ever have a limit. */
const LIMITS = new Set<Nutrient>(['energy', 'carbs', 'fat', 'sugar', 'satFat', 'salt', 'alcohol', 'caffeineMg'])
export const canFind = (k: Nutrient) => !LIMITS.has(k)
export const AVOID = ['meat', 'fish', 'eggs', 'dairy'] as const
export type Avoid = typeof AVOID[number]
/** What a food of the table is made of, from its group. */
const familyOf = (group: string): Avoid | null => /^040[1-4]/.test(group) ? 'meat' : /^040[5-9]/.test(group) ? 'fish' : group === '0410' ? 'eggs' : /^050|^0901/.test(group) ? 'dairy' : null
const ALLERGENS: [string, RegExp][] = [
  ['gluten', /\b(ble|froment|epeautre|seigle|orge|avoine|pain|pates|pate (?:a pizza|brisee|feuilletee|sablee)|semoule|boulgour|farine|biscuit|gateau|pizza|quiche|tarte|muesli|cereales|brioche|croissant|biere|pane|panee|crepe|sandwich|chapelure|biscotte|couscous|wheat|bread|pasta|barley|rye|oats?|flour)\b/], ['milk', /\b(lait|yaourt|fromage|beurre|creme|emmental|comte|parmesan|camembert|mozzarella|feta|cheddar|gruyere|gouda|roquefort|kefir|chevre|skyr|caseine|whey|quiche|pizza|milk|cheese|butter|cream|yogh?urt)\b/], ['eggs', /\b(oeuf|oeufs|mayonnaise|omelette|quiche|meringue|gateau|brioche|crepe|eggs?)\b/],
  ['nuts', /\b(amande|noisette|noix(?! de (?:coco|muscade|saint)| et corail)|pistache|pecan|cajou|praline|pralin|almonds?|hazelnuts?|walnuts?|cashews?|pistachios?|nuts?|pignons?)\b/], ['peanuts', /\b(cacahuetes?|arachide|peanuts?)\b/], ['soybeans', /\b(soja|tofu|tempeh|soya?|edamame)\b/], ['fish', /\b(poisson|saumon|thon|sardines?|maquereau|hareng|anchois|cabillaud|colin|merlu|lieu|truite|morue|surimi|fish|salmon|tuna|cod|mackerel|trout)\b/], ['crustaceans', /\b(crevette|crabe|homard|langoustine|langouste|tourteau|ecrevisse|surimi|shrimps?|prawns?|crab|lobster)\b/], ['molluscs', /\b(moule|huitre|saint jacques|calmar|poulpe|seiche|bulot|bigorneau|palourde|escargot|encornet|mussels?|oysters?|squid)\b/],
  ['celery', /\bceleri\b/], ['mustard', /\bmoutarde\b/], ['sesame-seeds', /\b(sesame|tahin|houmous)\b/], ['lupin', /\blupin\b/], ['sulphur-dioxide-and-sulphites', /\b(vin|cidre|sec|seche|secs|pruneau|raisin sec)\b/],
]
/** Allergens a food of the table may hold, read from its name and group. Cautious: it says yes when unsure, and is never shown as a promise. */
export function allergensOf(r: CatalogRow): string[] {
  const n = plain(r[1]), out = ALLERGENS.filter(([, re]) => re.test(n)).map(([a]) => a)
  // Goat's cheese in a chickpea salad is still milk, but soy or almond "milk" is not.
  const plant = /\b(soja|amande|avoine|riz|coco|vegetal\w*|cacahuete|cacao)\b/.test(n) && /\b(boisson|lait|creme|beurre|yaourt|fromage)\b/.test(n)
  if (plant && out.includes('milk') && !/^05/.test(r[3])) out.splice(out.indexOf('milk'), 1)
  if (/^040[56]/.test(r[3]) && !out.includes('fish')) out.push('fish')
  if (/^05/.test(r[3]) && !plant && !out.includes('milk')) out.push('milk')
  return out
}

/** `share` is part of the daily target. `entry` is ready to be logged. */
export type Source = { key: string, name: string, shop: string, g?: number | undefined, value: number, share: number, foodId?: string | undefined, entry: DiaryEntry, times?: number }
type Known = (id: string) => (Pick<Food, 'allergens'> & { brand?: string | undefined }) | undefined
export function sourcesOf(k: Nutrient, o: { rows: CatalogRow[], diary: DiaryEntry[], today: string, target: number, lang: 'fr' | 'en', allergens?: string[], avoid?: readonly string[] | undefined, food?: Known }): { mine: Source[], common: Source[], /** part of the everyday foods the table gives no value for */ unknown: number } {
  const row = new Map(o.rows.map(r => [`ciqual-${r[0]}`, r])), bad = new Set(o.allergens ?? []), no = new Set(o.avoid ?? [])
  const refused = (id: string | undefined, name: string) => { const r = id ? row.get(id) : undefined, a = r ? allergensOf(r) : [...(id && o.food?.(id)?.allergens) || [], ...allergensOf(['', name, name, '', {}])], f = r && familyOf(r[3]); return a.some(x => bad.has(x)) || !!f && no.has(f) }
  const worth = (l: Source[]) => l.filter(s => s.share >= 0.05).sort((a, b) => b.value - a.value)
  const mine = worth(habits(o.diary, { today: o.today, order: 'count', limit: 400 }).flatMap((h): Source[] => {
    const g = h.e.grams ? h.usualG : undefined, n = g ? scale(h.e.nutrients, g / h.e.grams!) : h.e.nutrients, v = n[k]
    if (!v || (n.alcohol ?? 0) > 1 || refused(h.e.foodId, h.e.name)) return []
    const { planned: _, time: __, group: ___, importId: ____, note: _____, ...e } = h.e, code = h.e.foodId?.startsWith('ciqual-') ? table.find(x => `ciqual-${x.code}` === h.e.foodId) : undefined
    return [{ key: h.key, name: h.e.name, shop: code?.[o.lang] ?? h.e.name.split(',')[0]!, ...(g ? { g } : {}), value: v, share: v / o.target, foodId: h.e.foodId, times: h.times, entry: { ...e, nutrients: n, ...(g ? { grams: g, ...(e.ml != null ? { ml: g } : {}) } : {}) } }]
  }))
  const have = new Set(mine.flatMap(m => [m.key, plain(m.shop)]))
  const common = worth(table.flatMap((x): Source[] => {
    const id = `ciqual-${x.code}`, r = row.get(id), v = r?.[4][k]; if (!r || !v || have.has(id) || have.has(plain(x[o.lang])) || refused(id, r[1])) return []
    const n: Nutrients = scale(r[4], x.g / 100)
    return [{ key: id, name: x[o.lang], shop: x[o.lang], g: x.g, value: n[k]!, share: n[k]! / o.target, foodId: id, entry: { date: o.today, slot: '', name: o.lang === 'en' && r[2] ? r[2] : r[1], nutrients: n, foodId: id, grams: x.g, ...(/^06/.test(r[3]) ? { ml: x.g } : {}) } }]
  }))
  return { mine, common, unknown: table.filter(x => row.get(`ciqual-${x.code}`)?.[4][k] == null).length / table.length }
}
export { habitKey }
export const everydayCodes = table.map(x => x.code)
