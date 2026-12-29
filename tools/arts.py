"""Finds the truly different arts that Bandai's English card list leaves out, so "all arts" can show them.
Usage: python3 tools/arts.py   (needs Pillow and numpy; run daily after tools/prices.py)

TCGplayer lists thousands of extra printings. Most are the same picture with a stamp, a foil or a
"pre-release" mark, which Z doesn't want filling up search. So this compares PICTURES: for each TCGplayer
listing that isn't one of our versions, is the picture different from every version we already show?
  new    = a different drawing (or a recolored one, like the Winner Pack cards)
  border = the same drawing, but full art to the edge, where ours has a plain border
Everything else is left out of search (the card window still lists every printing with its price).

arts.json (the app reads it):  {"asOf": "...", "x": {cardNumber: [[productId, label, set, kind], ...]}}
tools/arts-seen.json:          a fingerprint of each card's printings, so a daily run only looks at what changed
tools/arts-by-hand.json:       {"never": [productId...], "always": [productId...]} to overrule the comparison
Set ARTS_CACHE to a folder to keep the downloaded pictures between runs.
"""
import collections, concurrent.futures, hashlib, io, json, os, re, sys, urllib.error, urllib.request
import numpy as np
from PIL import Image, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
at = lambda *p: os.path.join(ROOT, *p)
CACHE = os.environ.get('ARTS_CACHE')
TCG = 'https://tcgplayer-cdn.tcgplayer.com/product/%s_200w.jpg'
BANDAI = 'https://en.onepiece-cardgame.com/images/cardlist/card/%s.png'
W, H = 200, 279
DIFFERENT = .35   # share of the art that doesn't match: stamps and foils stay under this, other drawings go over it
PLAIN = 12        # how much the outermost edge changes from top to bottom: a plain border barely does


def read(path, default=None):
    if default is not None and not os.path.exists(path):
        return default
    return json.load(open(path, encoding='utf-8'))


def fetch(kind, key):
    """The picture at one size, or None if there isn't one (yet)."""
    path = CACHE and os.path.join(CACHE, kind, f'{key}.jpg')
    if path and os.path.exists(path):
        return Image.open(path).convert('RGB').resize((W, H))
    url = (TCG if kind == 't' else BANDAI) % key
    for attempt in range(3):
        try:
            raw = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30).read()
            im = Image.open(io.BytesIO(raw)).convert('RGBA')
            break
        except urllib.error.HTTPError as e:
            if e.code in (403, 404):   # how both sites say "no such picture"
                return None
            if attempt == 2:
                raise
        except OSError:
            if attempt == 2:
                raise
    bg = Image.new('RGBA', im.size, 'white')
    bg.alpha_composite(im)
    im = bg.convert('RGB').resize((W, H), Image.LANCZOS)
    if path:
        os.makedirs(os.path.dirname(path), exist_ok=True)
        im.save(path, quality=92)
    return im


class Pic:
    def __init__(self, im):
        self.gray = np.asarray(im.filter(ImageFilter.GaussianBlur(1.2)).resize((100, 140), Image.LANCZOS).convert('L'), float)
        a = np.asarray(im, float)
        self.edges = a[30:200, 1:5].mean(1), a[30:200, W - 5:W - 1].mean(1)
        self.edge = float(np.mean([e.mean(1).std() for e in self.edges]))
        # oversized or odd-shaped cards sit in the middle of a white photo
        self.odd = bool(a[40:240, :12].min() > 240 and a[40:240, -12:].min() > 240)


def tiles(a):
    t = a.reshape(13, 10, 9, 10).swapaxes(1, 2).reshape(13, 9, 100)
    t = t - t.mean(2, keepdims=True)
    return t, np.sqrt((t ** 2).mean(2))


def differs(p, q):
    """Share of the art (above the text box) that doesn't match, allowing the pictures to sit a little off."""
    a, sa = tiles(p.gray[4:134, 4:94])
    best = None
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            b, sb = tiles(q.gray[4 + dy:134 + dy, 4 + dx:94 + dx])
            m = ((a * b).mean(2) + 15) / (sa * sb + 15)
            best = m if best is None else np.maximum(best, m)
    return float((best[:8] < .5).mean())


def edge_gap(p, q):
    return float(np.mean([np.abs(x - y).mean() for x, y in zip(p.edges, q.edges)]))


def tags(name):
    """The words in brackets that name a printing: 'Nami (016) (Judge Pack)' -> 'Judge Pack'."""
    found = [(a or b).strip() for a, b in re.findall(r'\(([^()]*)\)|\[([^\[\]]*)\]', name)]
    return ' · '.join(t for t in found if t and not re.fullmatch(r'\d{3}|[A-Z]{1,3}\d{0,2}-\d{3}', t))


def judge(listings, versions, owned, pics, blank, hand):
    """-> ([[productId, label, set, kind]], a picture was missing)"""
    ours = []
    for v in versions:
        p = pics.get(('t', owned[v])) if v in owned else None
        if p is None or differs(blank, p) < .1:
            p = pics.get(('b', v.split('@')[0]))
        if p is not None:
            ours.append(p)
    out, missing = [], False
    for pid, name, _, group in sorted(listings):
        if pid in owned.values() or pid in hand['never']:
            continue
        p = pics.get(('t', pid))
        if p is None or differs(blank, p) < .1:
            missing = True
            continue
        if pid in hand['always']:
            kind = 'new'
        elif p.odd or not ours:
            continue
        else:
            gaps = [(differs(o, p), o) for o in ours]
            same = [o for d, o in gaps if d < DIFFERENT]
            if not same:
                kind = 'new'
            elif tags(name) and p.edge > PLAIN and all(o.edge <= PLAIN and edge_gap(o, p) > PLAIN for o in same):
                kind = 'border'
            else:
                continue
        out.append([pid, tags(name) or group, group, kind])
        ours.append(p)   # two event packs with one drawing: show it once
    return out, missing


def main():
    raw = open(at('src', 'data.js'), encoding='utf-8').read()
    data = json.loads(raw[raw.index('{'):raw.rindex('}') + 1])
    prices = read(at('prices.json'))
    old = read(at('arts.json'), {'x': {}})['x']
    seen = read(at('tools', 'arts-seen.json'), {})
    hand = read(at('tools', 'arts-by-hand.json'), {'never': [], 'always': []})
    known = {}
    todo, found = [], {}
    for r in data['cards']:
        cid, versions, listings = r[0], [v[0] for v in r[14]], prices['c'].get(r[0], [])
        owned = {v: prices['v'][v][0] for v in versions if v in prices['v']}
        if all(l[0] in owned.values() for l in listings):
            continue
        key = hashlib.sha1(json.dumps([versions, owned, sorted([l[0], l[1]] for l in listings), hand]).encode()).hexdigest()[:10]
        if seen.get(cid) == key:
            known[cid] = key
            if cid in old:
                found[cid] = old[cid]
        else:
            todo.append((cid, versions, listings, owned, key))
    blank = Pic(Image.open(at('tools', 'coming-soon.jpg')).convert('RGB').resize((W, H)))  # TCGplayer's "Image Coming Soon"
    print(f'{len(todo)} cards to look at, {len(known)} unchanged')

    def one(job):
        cid, versions, listings, owned, key = job
        pics = {}
        for k in [('t', l[0]) for l in listings] + [('b', v.split('@')[0]) for v in versions if v not in owned]:
            im = fetch(*k)
            pics[k] = im and Pic(im)
        for v in versions:   # our own listing has no picture yet: use Bandai's
            if v in owned and (pics.get(('t', owned[v])) is None or differs(blank, pics[('t', owned[v])]) < .1):
                im = fetch('b', v.split('@')[0])
                pics[('b', v.split('@')[0])] = im and Pic(im)
        return cid, key, judge(listings, versions, owned, pics, blank, hand)

    failed = 0
    with concurrent.futures.ThreadPoolExecutor(8) as pool:
        for f, job in [(pool.submit(one, j), j) for j in todo]:
            try:
                cid, key, (arts, missing) = f.result()
            except Exception as e:   # a site hiccup: keep what we had and look again tomorrow
                failed += 1
                if job[0] in old:
                    found[job[0]] = old[job[0]]
                print('try again tomorrow:', job[0], e, file=sys.stderr)
                continue
            if arts:
                found[cid] = arts
            if not missing:   # a picture still to come means looking again tomorrow
                known[cid] = key
    if todo and failed > len(todo) / 2:
        sys.exit(f'STOPPED: {failed} of {len(todo)} cards could not be looked at; nothing saved')
    order = lambda d: {k: d[k] for k in sorted(d)}
    json.dump({'asOf': prices['asOf'], 'x': order(found)}, open(at('arts.json'), 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
    json.dump(order(known), open(at('tools', 'arts-seen.json'), 'w'), separators=(',', ':'))
    kinds = collections.Counter(a[3] for v in found.values() for a in v)
    print(f'{sum(kinds.values())} extra arts on {len(found)} cards {dict(kinds)}; {failed} failed')


if __name__ == '__main__':
    main()
