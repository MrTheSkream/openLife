#!/usr/bin/env python3
"""Turns the Ciqual 2025 XML files (Anses, CC BY 4.0, doi 10.5281/zenodo.17550133) into shared/data/ciqual.json.
Usage: scripts/ciqual.py <folder with the xml files>"""
import json, re, sys, glob, html
d = sys.argv[1]
KEY = {328:'energy',25000:'protein',31000:'carbs',40000:'fat',34100:'fiber',32000:'sugar',40302:'satFat',10004:'salt',60000:'alcohol',
 10200:'calciumMg',10260:'ironMg',10120:'magnesiumMg',10190:'potassiumMg',10150:'phosphorusMg',10300:'zincMg',10290:'copperMg',10251:'manganeseMg',
 10530:'iodineUg',10340:'seleniumUg',51104:'vitAUg',55100:'vitCMg',52100:'vitDUg',53100:'vitEMg',54101:'vitKUg',56100:'vitB1Mg',56200:'vitB2Mg',56310:'vitB3Mg',
 56400:'vitB5Mg',56500:'vitB6Mg',56700:'vitB9Ug',56600:'vitB12Ug'}
OMEGA3 = (41833, 42053, 42263)
def one(p): return open(sorted(glob.glob(f'{d}/{p}'))[-1], encoding='utf-8-sig').read()
def tag(b, t):
    m = re.search(rf'<{t}>(.*?)</{t}>', b, re.S)
    return html.unescape(m.group(1).strip()) if m else None
def val(s):
    if not s or s == '-': return None
    if s.lower() == 'traces': return 0.0
    if s.startswith('<'): return float(s[1:].strip().replace(',', '.')) / 2
    return float(s.replace(',', '.'))
groups = {}
for b in re.findall(r'<ALIM_GRP>(.*?)</ALIM_GRP>', one('alim_grp_2*.xml'), re.S): groups[tag(b,'alim_grp_code')] = tag(b,'alim_grp_nom_eng')
foods = {}
for b in re.findall(r'<ALIM>(.*?)</ALIM>', one('alim_2*.xml'), re.S):
    foods[tag(b,'alim_code')] = dict(fr=tag(b,'alim_nom_fr'), en=tag(b,'alim_nom_eng'), g=tag(b,'alim_ssgrp_code') or tag(b,'alim_grp_code'), n={}, o={})
for b in re.findall(r'<COMPO>(.*?)</COMPO>', one('compo*.xml'), re.S):
    f, c = foods.get(tag(b,'alim_code')), int(tag(b,'const_code'))
    if f is None or (c not in KEY and c not in OMEGA3): continue
    v = val(tag(b,'teneur'))
    if v is None: continue
    if c in KEY: f['n'][KEY[c]] = round(v, 3)
    else: f['o'][c] = v
out = []
for code, f in foods.items():
    n = f['n']
    if len(f['o']) == 3: n['omega3'] = round(sum(f['o'].values()), 3)
    if 'energy' not in n and all(k in n for k in ('protein','carbs','fat')): n['energy'] = round(n['protein']*4+n['carbs']*4+n['fat']*9+n.get('alcohol',0)*7+n.get('fiber',0)*2)
    if 'energy' not in n: continue
    out.append([code, f['fr'], f['en'], f['g'], {k: (int(v) if v == int(v) else v) for k, v in n.items()}])
# Missing from Ciqual and eaten every day. Typical label values, rounded, entered by us.
out += [
 ['ol-skyr', 'Skyr nature (valeurs typiques)', 'Plain skyr (typical values)', '0501', dict(energy=60, protein=10.5, carbs=4, fat=0.2, sugar=4, satFat=0.1, salt=0.1)],
 ['ol-whey', 'Protéine de lait en poudre, whey (valeurs typiques)', 'Whey protein powder (typical values)', '0501', dict(energy=385, protein=75, carbs=8, fat=6, sugar=6, satFat=3.5, salt=0.5)],
 ['ol-casein', 'Caséine en poudre (valeurs typiques)', 'Casein powder (typical values)', '0501', dict(energy=360, protein=78, carbs=6, fat=2, sugar=4, satFat=1.2, salt=0.4)],
]
json.dump(out, open('shared/data/ciqual.json','w'), ensure_ascii=False, separators=(',',':'))
print(len(foods), 'foods read,', len(out), 'kept')
from collections import Counter
print(Counter(x[3] for x in out).most_common(80))
