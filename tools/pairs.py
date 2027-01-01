"""Names the TCGplayer listing of promo arts that tools/prices.py can't pair by name alone, by comparing pictures.
Usage: python3 tools/pairs.py   (needs Pillow and numpy; run it when new promos are out)

A wrong price or link is worse than a dash (owner's side, 2027-01-01), so only the clear ones are kept:
  - the two pictures are the same (well under the line arts.py uses for "different"), and
  - no other unpaired printing of that card from the same place has that picture, on Bandai's side or on TCGplayer's
    (stamped and foil look-alikes share a picture, so nobody could tell which is which: they stay a dash), and
  - both come from the same place: the same set, or both promos, and no twin of the listing is missing its picture, and
  - for promos, the picture isn't one of the card's already paired arts (it could be one of many stamped copies).
Listings prices.py is already sure about are never touched.

src/lib/pairs_data.js (built into the app):  const PAIRS={versionId: productId, ...}
Set ARTS_CACHE to a folder to keep the downloaded pictures between runs.
"""
import concurrent.futures, json, re, sys
from PIL import Image
from arts import Pic, at, differs, fetch, read, edge_gap, PLAIN, DIFFERENT, W, H

SAME = .30        # the same drawing; foil and Bandai's "now designing" mark cost up to this (all 73 between .12 and .30 looked at, 2027-01-01: all right)
PROMO = ('Promotion card', 'Other Product Card')


def place(name):
    """'OP-05' and 'OP05' -> 'OP05'; promos -> 'promo'. TCGplayer's groups without a set number are promos too."""
    s = name.replace('-', '')
    return s if name not in PROMO and re.fullmatch(r'(?:[A-Z]{2,3}\d\d)+', s) else 'promo'


def twins(a, b):
    """'Luffy (Regional) [Winner]' and 'Luffy (Regional) [Finalist]', or 'Nami (Yabuki)' and 'Nami (Yabuki) (Gold Stamped)':
    printings that may well share a drawing. In a numbered set any two listings may."""
    words = lambda l: {x for x in re.findall(r'\(([^()]*)\)', l[1]) if not re.fullmatch(r'\d{3}|[A-Z]{1,3}\d{0,2}-\d{3}', x)}
    return place(a[2]) != 'promo' or bool(words(a) & words(b))


def alike(p, q):
    """The same drawing with the same kind of edge (a full-art print isn't its plain-border twin)."""
    full = [x.edge > PLAIN for x in (p, q)]
    return differs(p, q) < SAME and not (full[0] != full[1] and edge_gap(p, q) > PLAIN)


def near(p, q):
    """Close enough that a person could mix them up."""
    return min(differs(p, q), differs(q, p)) < DIFFERENT


def pair(versions, listings, vp, lp, blank, known=()):
    """versions [(id, set)] and listings [(pid, name, set)] nobody has paired yet -> {version: pid}, why not"""
    lost = lambda p: p is None or differs(blank, p) < .1
    out, why = {}, {}
    for v, s in versions:
        pool = [l for l in listings if place(l[2]) == place(s)]
        mates = [x for x, t in versions if x != v and place(t) == place(s)]
        p = vp.get(v)
        if p is None or not pool:
            why[v] = 'no picture' if p is None else 'no listing'
            continue
        if any(vp.get(x) is None or near(p, vp[x]) for x in mates):
            why[v] = 'another printing looks the same'
            continue
        if place(s) == 'promo' and any(near(p, k) for k in known):
            why[v] = 'a stamped copy of a paired art'
            continue
        blind = [l for l in pool if lost(lp.get(l[0]))]
        close = [l for l in pool if l not in blind and near(p, lp[l[0]])]
        if len(close) != 1:
            why[v] = 'several listings look the same' if close else 'no listing looks like it'
        elif any(twins(l, close[0]) for l in blind):
            why[v] = 'a likely twin has no picture'
        elif not alike(p, lp[close[0][0]]):
            why[v] = 'not close enough'
        else:
            out[v] = close[0][0]
    return out, why


def main():
    raw = open(at('src', 'data.js'), encoding='utf-8').read()
    data = json.loads(raw[raw.index('{'):raw.rindex('}') + 1])
    prices, extra = read(at('prices.json')), {a[0] for l in read(at('arts.json'), {'x': {}})['x'].values() for a in l}
    blank = Pic(Image.open(at('tools', 'coming-soon.jpg')).convert('RGB').resize((W, H)))
    jobs = []
    for r in data['cards']:
        owned = {prices['v'][v[0]][0] for v in r[14] if v[0] in prices['v']}
        vs = [(v[0], v[2]) for v in r[14] if v[0] not in prices['v']]
        ls = [(l[0], l[1], l[3]) for l in prices['c'].get(r[0], []) if l[0] not in owned]
        if vs and ls:
            jobs.append((vs, ls, owned))

    def one(job):
        vs, ls, owned = job
        get = lambda k, x: (lambda im: im and Pic(im))(fetch(k, x))
        return pair(vs, ls, {v: get('b', v.split('@')[0]) for v, _ in vs}, {l[0]: get('t', l[0]) for l in ls}, blank,
                    [k for k in (get('t', x) for x in owned) if k is not None and differs(blank, k) >= .1] if any(place(s) == 'promo' for _, s in vs) else ())

    # arts.py already shows the 'extra' ones as arts of their own, so they never become one of Bandai's
    found, whys = {}, {}
    with concurrent.futures.ThreadPoolExecutor(8) as pool:
        for out, why in pool.map(one, jobs):
            found.update({v: p for v, p in out.items() if p not in extra})
            for w in why.values():
                whys[w] = whys.get(w, 0) + 1
    twice = [p for p in found.values() if list(found.values()).count(p) > 1]
    found = {v: p for v, p in sorted(found.items()) if p not in twice}
    with open(at('src', 'lib', 'pairs_data.js'), 'w', encoding='utf-8') as f:
        f.write('/* Promo arts paired with their TCGplayer listing by picture. Made by tools/pairs.py; only the clear ones. */\n')
        f.write('const PAIRS=' + json.dumps(found, separators=(',', ':')) + ';\n')
    print(f'{len(found)} paired; left as a dash: {whys}; listing wanted twice: {len(twice)}')


if __name__ == '__main__':
    sys.exit(main())
