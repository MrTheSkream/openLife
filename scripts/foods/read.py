"""Reads the official food tables into one shape: id, en, fr (or None), group (Ciqual code), n (nutrients per 100 g), p (portions), water.
Definitions are brought to those of shared/src/schema.ts, which are the ones of Ciqual and of European labels:
- carbs are available carbohydrates: total carbohydrate "by difference" minus fibre (US and Canadian tables), or monosaccharide equivalents turned back into weight (UK table).
- salt is sodium x 2.5. vitamin A is in retinol equivalents (retinol + beta-carotene/6 + alpha-carotene/12 + cryptoxanthin/12), or RAE when the carotenes are not given.
- vitamin B3 is preformed niacin, B9 total folate, E alpha-tocopherol, K phylloquinone (K1), omega3 = ALA + EPA + DHA.
- energy is the kcal value each table publishes. US and Canadian tables count fibre almost like other carbohydrates, so fibre-rich foods read a few kcal higher than under the European rule.
A value the table does not give stays absent; a trace is 0."""
import csv, glob, re, zipfile
import xml.etree.ElementTree as ET

N = ['energy','protein','carbs','fat','fiber','sugar','satFat','salt','alcohol','calciumMg','ironMg','magnesiumMg','potassiumMg','phosphorusMg','zincMg','copperMg','manganeseMg',
 'iodineUg','seleniumUg','vitAUg','vitCMg','vitDUg','vitEMg','vitKUg','vitB1Mg','vitB2Mg','vitB3Mg','vitB5Mg','vitB6Mg','vitB9Ug','vitB12Ug','omega3','caffeineMg']
# Nutrient numbers shared by the US and Canadian tables.
NBR = {'208':'energy','203':'protein','204':'fat','291':'fiber','269':'sugar','606':'satFat','221':'alcohol','301':'calciumMg','303':'ironMg','304':'magnesiumMg','306':'potassiumMg','305':'phosphorusMg','309':'zincMg','312':'copperMg','315':'manganeseMg',
 '314':'iodineUg','317':'seleniumUg','401':'vitCMg','328':'vitDUg','323':'vitEMg','430':'vitKUg','404':'vitB1Mg','405':'vitB2Mg','406':'vitB3Mg','410':'vitB5Mg','415':'vitB6Mg','417':'vitB9Ug','418':'vitB12Ug','262':'caffeineMg'}
rows = lambda p: csv.DictReader(open(p, encoding='utf-8-sig', newline=''))

def american(v):
    """v: nutrient number -> amount. Total carbohydrate includes fibre here."""
    n = {k: v[c] for c, k in NBR.items() if c in v}
    if 'energy' not in n:
        for c in ('958', '957'):
            if c in v: n['energy'] = v[c]; break
    if 'sugar' not in n and '269.3' in v: n['sugar'] = v['269.3']
    if 'fiber' not in n and '293' in v: n['fiber'] = v['293']
    total = v.get('205')
    if total is not None:
        # Animal foods have no fibre line in some old records: nothing to take off when there is no carbohydrate.
        if 'fiber' in n: n['carbs'] = max(0, total - n['fiber'])
        elif total < 0.5: n['carbs'] = total
    if '307' in v: n['salt'] = v['307'] * 2.5 / 1000
    if '319' in v and '321' in v: n['vitAUg'] = v['319'] + v['321'] / 6 + (v.get('322', 0) + v.get('334', 0)) / 12
    elif '320' in v: n['vitAUg'] = v['320']
    ala = v.get('851', v.get('619'))
    if ala is not None and '621' in v and '629' in v: n['omega3'] = ala + v['621'] + v['629']
    return n

CNF_G = {'1':'0501','2':'1005','3':'11','4':'0902','5':'0402','6':'0102','7':'0403','8':'0707','9':'0204','10':'0402','11':'0201','12':'0205','13':'0402','14':'0602','15':'0406','16':'0203','17':'0402','18':'0302','19':'0702','20':'0301','21':'0105','22':'0103','25':'0303'}
FDC_G = {'Dairy and Egg Products':'1','Spices and Herbs':'2','Baby Foods':'3','Fats and Oils':'4','Poultry Products':'5','Soups, Sauces, and Gravies':'6','Sausages and Luncheon Meats':'7','Breakfast Cereals':'8','Fruits and Fruit Juices':'9','Pork Products':'10','Vegetables and Vegetable Products':'11',
 'Nut and Seed Products':'12','Beef Products':'13','Beverages':'14','Finfish and Shellfish Products':'15','Legumes and Legume Products':'16','Lamb, Veal, and Game Products':'17','Baked Products':'18','Sweets':'19','Cereal Grains and Pasta':'20','Fast Foods':'21','Meals, Entrees, and Side Dishes':'22','Snacks':'25','Restaurant Foods':'21','American Indian/Alaska Native Foods':'17'}

def cnf(d):
    v = {}
    for r in rows(f'{d}/Nutrient_Amount.csv'): v.setdefault(r['Food_Code'], {})[r['Nutrient_Code']] = float(r['Nutrient_Amount'])
    name = {r['Measure_Code']: (r['Measure_Description_and_Unit_EN'].strip(), r['Measure_Description_and_Unit_FR'].strip()) for r in rows(f'{d}/Measure_Name.csv')}
    p = {}
    for r in rows(f'{d}/Measure_Weight_Conversion.csv'):
        if r['Measure_Type_Code'] == '6' and r['Measure_Code'] in name: p.setdefault(r['Food_Code'], []).append((*name[r['Measure_Code']], float(r['Measure_Weight_Conversion'])))
    for r in rows(f'{d}/Food_Name.csv'):
        c = r['Food_Code']; x = v.get(c, {})
        yield dict(id=f'cnf-{c}', en=r['Food_Description_EN'].strip(), fr=r['Food_Description_FR'].strip(), alt=r['Alternate_Description_FR'].strip(), cat=r['CNF_Food_Group_Code'], g=CNF_G[r['CNF_Food_Group_Code']], n=american(x), total=x.get('205'), p=p.get(c, []), water=x.get('255'), ndb=r['USDA_NDB_Code'].strip().lstrip('0'), kind=r['Food_Source_Code'])

def fdc(d):
    nbr = {r['id']: r['nutrient_nbr'].removesuffix('.0') for r in rows(f'{d}/nutrient.csv')}; known = set(nbr.values())
    keep = {'survey_fndds_food', 'sr_legacy_food', 'foundation_food'}
    foods = {r['fdc_id']: r for r in rows(f'{d}/food.csv') if r['data_type'] in keep}
    v, p = {}, {}
    for r in rows(f'{d}/food_nutrient.csv'):
        if r['fdc_id'] in foods and r['amount'] != '':
            c = nbr.get(r['nutrient_id']) or (r['nutrient_id'] if r['nutrient_id'] in known else None)
            if c: v.setdefault(r['fdc_id'], {})[c] = float(r['amount'])
    unit = {r['id']: r['name'] for r in rows(f'{d}/measure_unit.csv')}
    for r in rows(f'{d}/food_portion.csv'):
        if r['fdc_id'] not in foods or not r['gram_weight']: continue
        q, u, w = r['amount'].removesuffix('.0'), unit.get(r['measure_unit_id'], ''), r['modifier'] if not r['modifier'].isdigit() else ''
        text = r['portion_description'] if r['portion_description'] and not r['portion_description'].isdigit() else ' '.join(x for x in (q or '1', '' if u == 'undetermined' else u, w) if x)
        p.setdefault(r['fdc_id'], []).append((text, None, float(r['gram_weight'])))
    wweia = {r['wweia_food_category']: r['wweia_food_category_description'] for r in rows(f'{d}/wweia_food_category.csv')} if glob.glob(f'{d}/wweia_food_category.csv') else {}
    cat = {r['id']: r['description'] for r in rows(f'{d}/food_category.csv')} if glob.glob(f'{d}/food_category.csv') else {}
    ndb = {r['fdc_id']: r['NDB_number'] for f in ('sr_legacy_food', 'foundation_food') if glob.glob(f'{d}/{f}.csv') for r in rows(f'{d}/{f}.csv')}
    code = {r['fdc_id']: r['food_code'] for r in rows(f'{d}/survey_fndds_food.csv')} if wweia else {}
    for i, r in foods.items():
        c = wweia.get(r['food_category_id']) or cat.get(r['food_category_id'], ''); x = v.get(i, {})
        yield dict(id=f'usda-{i}', en=r['description'].strip(), fr=None, cat=c, g=CNF_G.get(FDC_G.get(c, ''), ''), n=american(x), total=x.get('205'), p=p.get(i, []), water=x.get('255'), ndb=ndb.get(i, '').lstrip('0'), kind=r['data_type'], code=code.get(i))

def sheets(p):
    z, X = zipfile.ZipFile(p), '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
    text = [''.join(t.text or '' for t in s.iter(X + 't')) for s in ET.fromstring(z.read('xl/sharedStrings.xml'))]
    for i, s in enumerate(ET.fromstring(z.read('xl/workbook.xml')).iter(X + 'sheet'), 1):
        out = []
        for r in ET.fromstring(z.read(f'xl/worksheets/sheet{i}.xml')).iter(X + 'row'):
            c = {}
            for q in r.iter(X + 'c'):
                k = 0
                for ch in re.match('[A-Z]+', q.get('r')).group(): k = k * 26 + ord(ch) - 64
                w = q.find(X + 'v'); c[k - 1] = '' if w is None else text[int(w.text)] if q.get('t') == 's' else w.text
            out.append([c.get(j, '') for j in range(max(c) + 1)] if c else [])
        yield s.get('name'), out

def amount(s):
    s = str(s).strip()
    if s.lower() in ('tr', 'tr.', 'traces', 'trace'): return 0.0
    if s.startswith('<'): return float(s[1:]) / 2
    try: return float(s.strip('()'))
    except ValueError: return None

SWISS = {'Energy, kilocalories (kcal)':'energy','Fat, total (g)':'fat','Fatty acids, saturated (g)':'satFat','Carbohydrates, available (g)':'carbs','Sugars (g)':'sugar','Dietary fibres (g)':'fiber','Protein (g)':'protein','Salt (NaCl) (g)':'salt','Alcohol (g)':'alcohol','Vitamin A activity, RE (µg)':'vitAUg','Vitamin B1 (thiamine) (mg)':'vitB1Mg','Vitamin B2 (riboflavin) (mg)':'vitB2Mg','Vitamin B6 (pyridoxine) (mg)':'vitB6Mg',
 'Vitamin B12 (cobalamin) (µg)':'vitB12Ug','Niacin (mg)':'vitB3Mg','Folate (µg)':'vitB9Ug','Pantothenic acid (mg)':'vitB5Mg','Vitamin C (ascorbic acid) (mg)':'vitCMg','Vitamin D (calciferol) (µg)':'vitDUg','Vitamin E (α-tocopherol) (mg)':'vitEMg','Potassium (K) (mg)':'potassiumMg','Calcium (Ca) (mg)':'calciumMg','Magnesium (Mg) (mg)':'magnesiumMg','Phosphorus (P) (mg)':'phosphorusMg','Iron (Fe) (mg)':'ironMg','Iodide (I) (µg)':'iodineUg','Zinc (Zn) (mg)':'zincMg','Selenium (Se) (µg)':'seleniumUg'}
def swiss(en, fr):
    names = {r[0]: (r[3].strip(), r[4]) for _, t in list(sheets(fr))[:2] for r in t if r and r[0].isdigit()}
    for _, t in list(sheets(en))[:2]:
        h = next(r for r in t if r and r[0] == 'ID')
        for r in t:
            if not r or not r[0].isdigit(): continue
            x = {k: amount(q) for k, q in zip(h, r)}; n = {k: x[c] for c, k in SWISS.items() if x.get(c) is not None}
            o = [x.get(c) for c in ('Alpha-linolenic acid (g)', 'Eicosapentaenoic acid EPA (g)', 'Docosahexaenoic acid (DHA) (g)')]
            if None not in o: n['omega3'] = sum(o)
            unit = r[h.index('Matrix unit')]
            yield dict(id=f'swiss-{r[0]}', en=r[3].strip(), fr=names[r[0]][0], alt=names[r[0]][1].replace(';', ', '), cat=r[5], g='', n=n, p=[], water=x.get('Water (g)'), kind=unit, ndb='')

UK = {'Protein (g)':'protein','Fat (g)':'fat','Energy (kcal) (kcal)':'energy','Total sugars (g)':'sugar','AOAC fibre (g)':'fiber','Satd FA /100g fd (g)':'satFat','Alcohol (g)':'alcohol','Potassium (mg)':'potassiumMg','Calcium (mg)':'calciumMg','Magnesium (mg)':'magnesiumMg','Phosphorus (mg)':'phosphorusMg','Iron (mg)':'ironMg','Copper (mg)':'copperMg','Zinc (mg)':'zincMg','Manganese (mg)':'manganeseMg','Selenium (µg)':'seleniumUg','Iodine (µg)':'iodineUg',
 'Vitamin D (µg)':'vitDUg','Vitamin E (mg)':'vitEMg','Vitamin K1 (µg)':'vitKUg','Thiamin (mg)':'vitB1Mg','Riboflavin (mg)':'vitB2Mg','Niacin (mg)':'vitB3Mg','Vitamin B6 (mg)':'vitB6Mg','Vitamin B12 (µg)':'vitB12Ug','Folate (µg)':'vitB9Ug','Pantothenate (mg)':'vitB5Mg','Vitamin C (mg)':'vitCMg','Retinol Equivalent (µg)':'vitAUg'}
def uk(p):
    f = {}
    for name, t in sheets(p):
        if not name.startswith(('1.3', '1.4', '1.5')): continue
        h = t[0]
        for r in t[3:]:
            if not r or not re.match(r'\d+-\d+', r[0]): continue
            x = f.setdefault(r[0], dict(en=r[1].strip(), cat=r[3], about=r[2], v={}))
            for k, q in zip(h[7:], r[7:]):
                a = amount(q)
                if a is not None: x['v'][k] = a
    for c, x in f.items():
        v = x['v']; n = {k: v[q] for q, k in UK.items() if q in v}
        # Weight of the sugars and starch themselves, from monosaccharide equivalents.
        if 'Carbohydrate (g)' in v:
            cho, single, double = v['Carbohydrate (g)'], sum(v.get(k + ' (g)', 0) for k in ('Glucose', 'Fructose', 'Galactose')), sum(v.get(k + ' (g)', 0) for k in ('Sucrose', 'Maltose', 'Lactose'))
            starch = max(0, cho - v.get('Total sugars (g)', 0)) if 'Total sugars (g)' in v else v.get('Starch (g)', cho)
            sugar = v.get('Total sugars (g)', max(0, cho - starch)); split = double / (single + double) if single + double else 0.5
            real = sugar * (1 - split + split / 1.05); n['carbs'] = starch / 1.1 + real
            if 'sugar' in n: n['sugar'] = real
        if 'Sodium (mg)' in v: n['salt'] = v['Sodium (mg)'] * 2.5 / 1000
        yield dict(id=f'uk-{c}', en=x['en'], fr=None, cat=x['cat'], g='', n=n, p=[], water=v.get('Water (g)'), kind='uk', ndb='', about=x['about'])
