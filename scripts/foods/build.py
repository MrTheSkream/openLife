#!/usr/bin/env python3
"""Builds shared/data/foods-more.json: the official tables that complete Ciqual. Standard library only.
Usage: python3 -I scripts/foods/build.py <download folder, outside git>       downloads what is not there yet, then builds
Sources and licences: docs/FOODS.md. The Ciqual table itself is made by scripts/ciqual.py and is not touched here."""
import collections, json, math, os, re, sys, urllib.request, zipfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
import names, read
from read import N

FDC = 'https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_'
GET = {'cnf.zip': 'https://open.canada.ca/data/dataset/1b6139bd-ed7e-4043-bc28-ff00e10f3109/resource/019f2a90-e3a9-489d-b6e1-f74f4ba1d006/download/cnf_fcen_all-files-data_2026.zip',
 'survey.zip': FDC + 'survey_food_csv_2024-10-31.zip', 'legacy.zip': FDC + 'sr_legacy_food_csv_2018-04.zip', 'foundation.zip': FDC + 'foundation_food_csv_2026-10-29.zip',
 'swiss-en.xlsx': 'https://naehrwertdaten.ch/wp-content/uploads/2026/07/Swiss_food_composition_database.xlsx', 'swiss-fr.xlsx': 'https://naehrwertdaten.ch/wp-content/uploads/2026/07/Base_de_donnees_suisse_des_valeurs_nutritives.xlsx',
 'uk.xlsx': 'https://assets.publishing.service.gov.uk/media/60538b91e90e07527df82ae4/McCance_Widdowsons_Composition_of_Foods_Integrated_Dataset_2021..xlsx'}
D = os.path.abspath(sys.argv[1]); os.makedirs(D, exist_ok=True)
for f, u in GET.items():
    p = f'{D}/{f}'
    if not os.path.exists(p):
        print('download', f); r = urllib.request.urlopen(urllib.request.Request(u, headers={'user-agent': 'Mozilla/5.0 food-table-build'}), timeout=300); open(p + '.part', 'wb').write(r.read()); os.rename(p + '.part', p)
    if f.endswith('.zip') and not os.path.isdir(p[:-4]): zipfile.ZipFile(p).extractall(p[:-4])  # extractall keeps every file inside the folder
where = lambda d, f: next(a + '/' for a, _, l in os.walk(f'{D}/{d}') if f in l)

ours = {}
for f, pre in (('uk.txt', 'uk-'), ('usda.txt', 'usda-')):
    for l in open(f'{HERE}/{f}', encoding='utf-8').read().splitlines():
        c, t = l.split(' ', 1)
        if pre == 'usda-' and int(c) < 100000: c = str(int(c) + 2700000)
        assert pre + c not in ours, l
        ours[pre + c] = t

# 1. What is no use outside its country, or is a variant of a food already there.
CNF = re.compile(r"babyfood|infant|formula|muktuk|blubber|\bseal\b|whale|walrus|beluga|narwhal|oolichan|with salt$|salt added$|Turkey, tom\b|opossum|raccoon|sea lion|tunughnak|agutuk|tipnuk|squirrel|composite|\bhuman\b|polar bear|[oe]*sophagus", re.I)
BRAND = re.compile(r"Quaker(?!.*(oats|bran))|Nature's Path|Rogers|President's Choice|Barbara's|\bPost\b|Kashi|Robin Hood|Our Compliments|No Name|Red River|Sunny Boy|Dorset|Back to Nature|Arrowhead|Health Valley|McDonald|Burger King|Wendy|KFC|Subway|Tim Horton|Taco Bell|Pizza Hut|Domino|A&W|Dairy Queen|Boost|Ensure|Glucerna|Slim|PediaSure|Isagenix|Clif|General Mills|Weight Watcher|Hamburger Helper|Lean Cuisine|Reddi|Candies, bars, [A-Z0-9]|Goobers|York Bites|Rolo|Bit-O|Double Fruit|Muscle M|Chunky$|Oh Henry|Crispix|, Selection$|Cream Hill|Alpha-bits", re.I)
PARTS = re.compile(r"(Indigenous|Game meat).*(lung|spleen|pancreas|brain|marrow|stomach|intestin|tongue|\beye|blood|bone|kidney|hoof|head|tendon|\bfat\b|roe|liver|skin|gizzard|tail|aged|broth|heart)", re.I)
def unwanted(x):
    if x['src'] == 'cnf': return x['cat'] == '3' or CNF.search(x['en']) or BRAND.search(x['en']) or PARTS.search(x['en'])
    return x['src'] != 'swiss' and x['id'] not in ours

# 2. Values that hold together.
ANIMAL = {'1', '5', '7', '10', '13', '15'}
def doubtful(x):
    n = x['n']
    if any(k not in n for k in ('energy', 'protein', 'fat')): return 'values missing'
    if 'carbs' not in n: return 'fibre unknown'
    dry = n['protein'] + n['carbs'] + n['fat'] + n.get('fiber', 0) + n.get('alcohol', 0)
    if dry > 103 or dry + (x['water'] or 0) > 108: return 'more than 100 g'
    if n.get('sugar', 0) > n['carbs'] * 1.08 + 3 or n.get('satFat', 0) > n['fat'] * 1.05 + 0.5: return 'part above the whole'
    # 4-4-9-7 with fibre at 2 kcal (Europe) up to 4 (North America); bran, cocoa, vinegar, polyols and spices are known exceptions of these factors.
    low = 4 * n['protein'] + 4 * n['carbs'] + 9 * n['fat'] + 2 * n.get('fiber', 0) + 7 * n.get('alcohol', 0); high = low + 2 * n.get('fiber', 0)
    if not low * 0.6 - 15 <= n['energy'] <= high * 1.2 + 25: return 'energy off'

# 3. The same everyday food kept once.
STOP = set('and with or of the a in to for all varieties commercial type style made from average not no added fresh variety types as prepared recipe homemade home includes including assorted various flavoured flavored flavour flavor'.split())
SAME = {'broiled': 'grilled', 'boiled': 'cooked', 'steamed': 'cooked', 'poached': 'cooked', 'yoghurt': 'yogurt', 'yogourt': 'yogurt', 'aubergine': 'eggplant', 'courgette': 'zucchini', 'dry': 'dried', 'chips': 'chip', **dict.fromkeys('flesh semi unenriched enriched fluid kernel drained unsalted water retail prepacked solids separable meat edible'.split(), '')}
HOT = {'cooked', 'fried', 'roasted', 'baked', 'grilled', 'stewed', 'braised', 'canned', 'dried', 'toasted'}
def tokens(s):
    o = set()
    for t in re.sub(r'[^a-z0-9%]+', ' ', s.lower().replace("'s", '')).split():
        t = '' if t in STOP else SAME.get(t, t)
        if len(t) > 3: t = re.sub(r'(?<=o)e$', '', re.sub(r'(?<!s)s$', '', re.sub(r'ies$', 'y', t)))
        if t: o.add(t)
    return frozenset(o)
def close(a, b, k=1): return all(q not in a or q not in b or abs(a[q] - b[q]) <= max(ab, rel * max(a[q], b[q])) * k for q, ab, rel in (('energy', 14, .13), ('protein', 2, .18), ('fat', 2, .2), ('carbs', 3, .18)))
plain = lambda s: ' '.join(sorted(re.sub(r'[xs]$', '', w) if len(w) > 3 else w for w in re.sub(r'[^a-z0-9%]+', ' ', s.lower().replace('œ', 'oe').translate(str.maketrans('àâäçéèêëîïôöùûüÿñ', 'aaaceeeeiioouuuyn'))).split() if w not in ('de', 'du', 'des', 'd', 'la', 'le', 'les', 'l', 'a', 'au', 'aux', 'et', 'en')))

# Two tables naming the same food in French: "bouilli" is "cuit a l'eau", "preemballe" and "toutes especes" say nothing more.
CORE = {**dict.fromkeys('preemballe preemballee commerce toute espece aliment moyen moyenne seule seul viande eau egoutte egouttee chair ou type nature'.split(), ''), 'bouilli': 'cuit', 'bouillie': 'cuit', 'cuite': 'cuit', 'crue': 'cru', 'crues': 'cru', 'rotie': 'roti', 'grillee': 'grille', 'frite': 'frit', 'seche': 'sec', 'sechee': 'sec'}
core = lambda s: ' '.join(sorted({CORE.get(w, w) for w in plain(s).split()} - {''}))

# 4. Household measures: one vocabulary, French and English.
UNIT = [(re.compile(a, re.I), f, e) for a, f, e in [
 (r'^1 (large |medium |small |extra large |whole )?eggs?\b(?! (white|yolk|roll))', '1 œuf', '1 egg'), (r'^1 egg white', '1 blanc', '1 white'), (r'^1 (egg )?yolk', '1 jaune', '1 yolk'), (r'^1 (medium |regular |any size )?drumstick', '1 pilon', '1 drumstick'), (r'^1 (medium |regular )?thigh', '1 haut de cuisse', '1 thigh'), (r'^1 (medium |regular )?wing', '1 aile', '1 wing'), (r'^1 (medium )?breast(?! quarter)', '1 blanc', '1 breast'), (r'^1 (medium )?leg(?! quarter)', '1 cuisse', '1 leg'),
 (r'^1 (medium |regular |small/regular )?fillet', '1 filet', '1 fillet'), (r'^1 (loin |rib |pork )?chop\b', '1 côte', '1 chop'), (r'^1 (medium )?steak\b', '1 steak', '1 steak'), (r'^1 (medium |cake or )?patty', '1 galette', '1 patty'), (r'^1 (medium )?meatball', '1 boulette', '1 meatball'), (r'^1 (link|sausage|frankfurter|bun-size)', '1 saucisse', '1 sausage'), (r'^1 nugget', '1 nugget', '1 nugget'),
 (r'^1 (regular |large |double )?(sandwich|submarine)', '1 sandwich', '1 sandwich'), (r'^1 (cheeseburger|hamburger|burger|double cheeseburger|double hamburger)', '1 burger', '1 burger'), (r'^1 (burrito|taco|enchilada|quesadilla|fajita|tamale|gordita|pupusa|samosa|empanada|calzone|egg roll|crepe|quiche|flauta|regular taquito)\b', None, None), (r'^1 hot ?dog', '1 hot-dog', '1 hot dog'),
 (r'^1 (small |frozen )?(personal size|individual) (pizza|pie|quiche)', '1 individuelle', '1 individual'), (r'^1 piece, medium pizza|^1/8 (of )?(a )?(\d+"? )?(pizza|pie|cake|tart)|^1 piece \(1/8|^1/8 (tarte|gâteau)', '1 part', '1 piece'),
 (r'^1 (medium or regular|medium|regular|average|regular/thin|slice)?,? ?slice|^1 slice', '1 tranche', '1 slice'), (r'^1 (medium|regular)?/?(medium |regular )?(cookie|biscuit)\b', '1 biscuit', '1 cookie'), (r'^1 (cracker)', '1 cracker', '1 cracker'), (r'^1 (medium |regular )?muffin', '1 muffin', '1 muffin'), (r'^1 (medium |regular )?bagel(?! (bite|thin))', '1 bagel', '1 bagel'), (r'^1 (medium |regular )?(doughnut|donut)', '1 donut', '1 doughnut'), (r'^1 croissant', '1 croissant', '1 croissant'),
 (r'^1 (medium |regular )?waffle', '1 gaufre', '1 waffle'), (r'^1 (medium |regular )?pancake', '1 pancake', '1 pancake'), (r'^1 (medium |hamburger |medium/regular/sandwich size )?(roll|bun)\b', '1 petit pain', '1 roll'), (r'^1 (medium )?tortilla', '1 tortilla', '1 tortilla'), (r'^1 (medium |regular |granola )?bar\b', '1 barre', '1 bar'), (r'^1 (medium |regular )?cupcake', '1 cupcake', '1 cupcake'), (r'^1 (medium )?stick', '1 bâtonnet', '1 stick'),
 (r'^1 (medium |regular )?scoop', '1 boule', '1 scoop'), (r'^1 cone', '1 cornet', '1 cone'), (r'^1 (fruit|apple|orange|pear|peach|plum|kiwi|banana|tomato|onion|carrot|potato|pepper|mushroom|leaf|stalk|clove|ear|head|floweret|spear|avocado|cucumber|date|fig|olive|lemon|lime|mango|papaya|apricot|nectarine|tangerine|sweet ?potato)\b(?!.*(cup|ml))', None, None),
 (r'^1 (medium|regular|small/regular|medium/regular|item|whole)( \([^)]*\)|, any size)?$', '1 pièce moyenne', '1 medium'), (r'^1 small( \([^)]*\))?$', '1 petite pièce', '1 small'), (r'^1 large( \([^)]*\))?$', '1 grande pièce', '1 large'), (r'^1 (piece|item)(,? (NFS|any size))?$|^1 piece/slice', '1 morceau', '1 piece'),
 (r'^1 (individual|single serving|5\.3 oz|6 oz|small)? ?(container|tub|carton)\b', '1 pot', '1 container'), (r'^1 (small |medium )?single serving bag|^1 (packet|pouch|envelope|individual packet)\b(?!.*yield)', '1 sachet', '1 packet'), (r'^1 (standard |regular )?can\b', '1 boîte ou canette', '1 can'), (r'^1 bottle', '1 bouteille', '1 bottle'), (r'^1 (drink|glass|cocktail)', '1 verre', '1 glass'), (r'^1 (serving|portion|order|entree|meal|dinner|salad)\b', '1 portion', '1 serving'),
 (r'^(1 )?(cup|250 ?ml)( \(8 fl oz\))?(,? (cooked|NFS|sliced|slices|chopped|diced|cubed|chopped or diced|pieces|shredded|mashed|whole|raw))?$|^1 cup$', '1 tasse', '1 cup'), (r'^125 ?ml(,? (sliced|slices|chopped|diced|cubed|chopped or diced|pieces|shredded|mashed|whole))?$', '½ tasse', '½ cup'), (r'^(1 (tablespoon|tbsp)|15 ?ml)$', '1 c. à soupe', '1 tbsp'), (r'^(1 (teaspoon|tsp)|5 ?ml)$', '1 c. à café', '1 tsp')]]
WORD = dict(burrito='burrito', taco='taco', enchilada='enchilada', quesadilla='quesadilla', fajita='fajita', tamale='tamale', gordita='gordita', pupusa='pupusa', samosa='samoussa', empanada='empanada', calzone='calzone', quiche='quiche', flauta='flauta', crepe='crêpe', fruit='fruit', apple='pomme', orange='orange', pear='poire', peach='pêche', plum='prune', kiwi='kiwi', banana='banane', tomato='tomate', onion='oignon', carrot='carotte', potato='pomme de terre', pepper='poivron', mushroom='champignon', leaf='feuille', stalk='branche', clove='gousse', ear='épi', head='tête', floweret='fleurette', spear='tige', avocado='avocat', cucumber='concombre', date='datte', fig='figue', olive='olive', lemon='citron', lime='citron vert', mango='mangue', papaya='papaye', apricot='abricot', nectarine='nectarine', tangerine='tangerine', sweetpotato='patate douce')
WORD['egg roll'] = 'rouleau'; WORD['regular taquito'] = 'taquito'; WORD['sweet potato'] = 'patate douce'
vocabulary, order = {}, {}
def portions(x):
    got = {}
    for en, _, g in x['p']:
        en = re.sub(r'\s+', ' ', en.replace(', NS as to size', '')).strip()
        for i, (r, f, e) in enumerate(UNIT):
            m = r.search(en)
            if not m: continue
            if f is None: w = m[1].lower(); f, e = f'1 {WORD[w]}', f'1 {w}'
            if 3 <= g <= 900 and (f, e) not in got: got[f, e] = (i, g)
            break
    # The thing itself first (it is the one counted in "2 crepes"), then cups and spoons.
    l = sorted(got.items(), key=lambda q: q[1][0])
    if any(k[0] == '1 pièce moyenne' for k, _ in l) and len(l) > 3: l = [q for q in l if q[0][0] not in ('1 petite pièce', '1 grande pièce')]
    return [v for (k, (_, g)) in l[:4] for v in (vocabulary.setdefault(k, len(vocabulary)), int(g) if g >= 20 or g == int(g) else round(g, 1))]

DRINK = re.compile(r'coffee|\btea\b|juice|soft drink|drinks|liquor|beer|wine|water|smoothie|beverage|spirits', re.I); POWDER = re.compile(r"poudre(?!.*(préparé|avec|eau))|\bsec\b|sèche|sirop|non dilué|concentrée? surgelée? *$|dessert glacé|barre", re.I)
UKG = {'A': '0301', 'B': '0502', 'C': '0410', 'D': '0201', 'F': '0204', 'G': '0205', 'H': '1005', 'I': '1101', 'J': '0406', 'M': '0402', 'O': '0902', 'P': '0602', 'Q': '0603', 'S': '0702', 'W': '1001'}
SWG = [('Alcoholic', '0603'), ('Non-alcoholic', '0602'), ('Fruit/Fruit juices', '0602'), ('Fruit', '0204'), ('Vegetables', '0201'), ('Meat', '0402'), ('Sausages', '0403'), ('Fish', '0406'), ('Milk', '0502'), ('Eggs', '0410'), ('Nuts', '0205'), ('Bread', '0302'), ('Cereal', '0301'), ('Fats', '0902'), ('Sweets', '0709'), ('Savoury', '0303'), ('Prepared', '0103'), ('Plant based protein foods and alternaives to animal products/Plant based drinks', '0602'), ('Plant', '0403')]
def group(x):
    c = x['cat']
    if x['src'] == 'swiss': return next((g for p, g in SWG if c.startswith(p)), '1003')
    if x['src'] == 'uk': g = {'DR': '0103', 'MR': '0103', 'BL': '0503', 'BP': '0801'}.get(c) or UKG.get(c[:1], '0103')
    elif x['src'] == 'cnf': g = '0602' if x['fr'].startswith(('Jus ', 'Boisson')) else x['g'] or '0103'
    else: g = ('0603' if re.search('liquor|beer|wine', c, re.I) else '0602') if DRINK.search(c) or re.match(r'(Vin|Nectar|Boisson|Jus) ', x['fr']) else x['g'] or '0103'
    return '0702' if g.startswith('06') and POWDER.search(x['fr']) else g

def english(s):
    s = re.sub(r'vegetables\s+including\s+carrots,?\s+broccoli,?\s+and/or\s+dark-\s?green leafy', 'vegetables', s); s = s.replace('; no potatoes,', ',').replace(', NFS', '').replace(' (Includes foods for USDA\'s Food Distribution Program)', '')
    return names.cap(re.sub(r'\s+', ' ', s.replace(';', ',')).strip(' ,'))

def main():
    # Better sources first: Switzerland and Canada have official French names, then the United Kingdom, then the United States.
    all_ = []
    for src, l in (('swiss', read.swiss(f'{D}/swiss-en.xlsx', f'{D}/swiss-fr.xlsx')), ('cnf', read.cnf(where('cnf', 'Food_Name.csv'))), ('uk', read.uk(f'{D}/uk.xlsx')), ('usda', read.fdc(where('foundation', 'food.csv'))), ('usda', read.fdc(where('survey', 'food.csv'))), ('usda', read.fdc(where('legacy', 'food.csv')))):
        for x in l:
            x['src'] = src
            if 'carbs' not in x['n'] and x.get('total') is not None and x['cat'] in ANIMAL: x['n']['carbs'] = x['total']
            all_.append(x)
    ciqual = json.load(open(f'{ROOT}/shared/data/ciqual.json', encoding='utf-8'))
    kept, inv, french, cores, why, log = [], collections.defaultdict(list), {}, collections.defaultdict(list), collections.Counter(), []
    pool = [dict(src='ciqual', id='ciqual-' + c[0], en=c[2] or '', fr=c[1], n=c[4]) for c in ciqual]; todo = []
    for x in all_:
        r = 'not wanted' if unwanted(x) else doubtful(x)
        if r: why[x['src'], r] += 1; r != 'not wanted' and log.append((r, x['id'], x['en']))
        else: todo.append(x)
    df = collections.Counter(t for x in pool + todo for t in tokens(x['en'])); size = len(pool) + len(todo); idf = {t: math.log(size / (1 + c)) + .3 for t, c in df.items()}
    for x in pool + todo:
        t = tokens(x['en']); w = sum(idf[q] for q in t)
        if x['src'] != 'ciqual':
            x['en'] = english(x['en']); x['fr'] = names.cap(names.lig(ours[x['id']])) if x['id'] in ours else names.tidy(x['fr'], x['src'] == 'cnf', x['en'])
            x['fr'] = names.FIX.get(x['id'], x['fr'])
            share, twin = collections.Counter(), french.get(plain(x['fr'])) or next((y for y in cores[core(x['fr'])] if y['src'] != x['src']), None)
            for q in t:
                for i in inv[q]: share[i] += idf[q]
            for i, s in ([] if twin else share.most_common(12)):
                y = kept[i]; j = s / (w + y['w'] - s)
                if ('raw' in t) != ('raw' in y['t']) and (t | y['t']) & HOT: continue
                if (j > .999 and close(x['n'], y['n'], .8)) if y['src'] == x['src'] else (j > .93 or j > .62 and close(x['n'], y['n']) or j > .5 and close(x['n'], y['n'], .35)): twin = y; break
            if twin: why[x['src'], 'same as ' + twin['src']] += 1; log.append(('same', x['id'], x['en'], x['fr'], twin['id'], twin['en'], twin['fr'])); continue
        x['t'], x['w'] = t, w; kept.append(x); french.setdefault(plain(x['fr']), x); cores[core(x['fr'])].append(x)
        for q in t: inv[q].append(len(kept) - 1)
    out, short = [], lambda v: (lambda r: int(r) if r == int(r) else r)(float(f'{v:.3g}') if abs(v) < 100 else round(v))
    for x in kept[len(pool):]:
        v = [short(max(0, x['n'][k])) if k in x['n'] else None for k in N]
        while v[-1] is None: v.pop()
        out.append([x['id'], x['fr'], x['en'], group(x), v, *([portions(x)] if x['p'] else [])])
        if len(out[-1]) == 6 and not out[-1][5]: out[-1].pop()
    words = [list(k) for k in vocabulary]
    with open(f'{ROOT}/shared/data/foods-more.json', 'w', encoding='utf-8') as f: f.write('{"nutrients":' + json.dumps(N, separators=(',', ':')) + ',"portions":' + json.dumps(words, ensure_ascii=False, separators=(',', ':')) + ',"foods":[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in out) + '\n]}\n')
    open(f'{D}/left-out.txt', 'w', encoding='utf-8').write('\n'.join('\t'.join(map(str, l)) for l in log))
    for k, v in sorted(why.items()): print(*k, v)
    c = collections.Counter(r[0].split('-')[0] for r in out); print(dict(c), len(out), '+', len(ciqual), 'Ciqual =', len(out) + len(ciqual))
main()
