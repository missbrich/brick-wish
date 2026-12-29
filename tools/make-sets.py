#!/usr/bin/env python3
"""Make site/sets/ from Rebrickable's free downloads (https://rebrickable.com/downloads/).
Usage: python3 tools/make-sets.py FOLDER   (FOLDER holds the .csv.gz files)
One file per last two digits of the set number, so the phone only fetches the part it needs."""
import csv, gzip, json, os, re, shutil, sys
from collections import Counter, defaultdict

src, out = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'site', 'sets')
def rows(name):
    with gzip.open(os.path.join(src, name + '.csv.gz'), 'rt', encoding='utf-8', newline='') as f:
        yield from csv.DictReader(f)

names = {r['part_num']: r['name'] for r in rows('parts')}
# printed (P) and moulded (M) versions of a piece build the same way: point each at its plain piece
parent = {}
for r in rows('part_relationships'):
    if r['rel_type'] in 'PM': parent.setdefault(r['child_part_num'], r['parent_part_num'])
def base(p):
    seen = set()
    while p in parent and p not in seen: seen.add(p); p = parent[p]
    return p

themes = {r['id']: r for r in rows('themes')}
def duplo(t):
    while t in themes:
        if 'duplo' in themes[t]['name'].lower(): return True
        t = themes[t]['parent_id']
    return False

number = {r['id']: r['set_num'] for r in rows('inventories')}
lists = defaultdict(Counter)
for r in rows('inventory_parts'):
    if r['is_spare'] == 'False': lists[r['inventory_id']][r['part_num'], int(r['color_id'])] += int(r['quantity'])
figs = {s: i for i, s in number.items() if s.startswith('fig-')}
for r in rows('inventory_minifigs'):
    for k, q in lists.get(figs.get(r['fig_num']), {}).items(): lists[r['inventory_id']][k] += q * int(r['quantity'])
total = {r['set_num']: int(r['num_parts']) for r in rows('sets')}
# a set can have several lists; keep the one whose count is closest to the box
pieces = {}
for i, s in sorted(number.items(), key=lambda x: int(x[0])):
    if s in total and lists[i] and (s not in pieces or abs(sum(lists[i].values()) - total[s]) < abs(sum(pieces[s].values()) - total[s])): pieces[s] = lists[i]

shards = defaultdict(lambda: {'n': {}, 's': {}})
for r in rows('sets'):
    s = r['set_num']
    # only what a box can have on it: 3 to 7 digits
    if not re.fullmatch(r'\d{3,7}-\d+', s) or s not in pieces: continue
    sh = shards[s.split('-')[0][-2:]]
    img = r['img_url'].replace('https://cdn.rebrickable.com/media/sets/', '')
    sh['s'][s] = [r['name'], int(r['year']), sum(pieces[s].values()), int(duplo(r['theme_id'])), img,
                  [[p, c, q] for (p, c), q in sorted(pieces[s].items(), key=lambda x: -x[1])]]
    for p, _ in pieces[s]:
        b = base(p); sh['n'][p] = names[p] if b == p else [names[p], b]

shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
def write(f, d):
    with open(os.path.join(out, f), 'w', encoding='utf-8') as fh: json.dump(d, fh, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
for k, d in shards.items(): write(k + '.json', d)
write('colors.json', {r['id']: [r['name'], r['rgb']] for r in rows('colors')})
print(sum(len(d['s']) for d in shards.values()), 'sets in', len(shards), 'files')
