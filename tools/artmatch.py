"""Match card versions to TCGplayer listings by their pictures.

Used by prices.py for the versions it can't match by name alone (for example a card
with an alternate art and a manga art in the same set: TCGplayer's listing order
doesn't follow Bandai's version numbers). For each card and set it compares the
official Bandai picture of every unmatched version with the TCGplayer picture of
every unmatched listing, and pairs them up only when the pictures clearly agree.

Picture fingerprints are kept in tools/art-hashes.json so each picture is only
downloaded once; after the first run only new cards need downloading.
"""
import io, itertools, json, os, time, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, 'art-hashes.json')
BANDAI = 'https://en.onepiece-cardgame.com/images/cardlist/card/{}.png'
TCG = 'https://tcgplayer-cdn.tcgplayer.com/product/{}_200w.jpg'
MAX_DIST = 0.30      # a pair must be at least this alike (0 = identical, 1 = nothing alike)
MIN_MARGIN = 0.06    # and clearly better than the next-best way of pairing them

try:
    from PIL import Image
except ImportError:  # the job still runs without picture matching
    Image = None


def fingerprint(raw):
    """Fingerprint of the art area: a 16x16 difference hash plus an 8x8 colour thumbnail."""
    im = Image.open(io.BytesIO(raw)).convert('RGB')
    w, h = im.size
    art = im.crop((int(w * .06), int(h * .07), int(w * .94), int(h * .62)))  # the picture, not the shared text box
    g = art.convert('L').resize((17, 16), Image.LANCZOS)
    px = list(g.getdata())
    bits = ''.join('1' if px[r * 17 + c] > px[r * 17 + c + 1] else '0' for r in range(16) for c in range(16))
    col = list(art.resize((8, 8), Image.LANCZOS).getdata())
    return {'h': '%064x' % int(bits, 2), 'c': bytes(v for p in col for v in p).hex()}


def distance(a, b):
    """0 (same picture) .. 1 (nothing alike): average of the hash difference and the colour difference."""
    hd = bin(int(a['h'], 16) ^ int(b['h'], 16)).count('1') / 256
    ca, cb = bytes.fromhex(a['c']), bytes.fromhex(b['c'])
    cd = sum(abs(x - y) for x, y in zip(ca, cb)) / (len(ca) * 255)
    return (hd + 2 * cd) / 3


class Matcher:
    def __init__(self, budget=2500):
        self.cache = {}
        if os.path.exists(CACHE):
            try:
                self.cache = json.load(open(CACHE))
            except Exception:
                self.cache = {}
        self.budget = budget  # most pictures to download in one run
        self.fetched = 0
        self.failed = 0

    def _fp(self, key, url):
        hit = self.cache.get(key)
        if hit and 'miss' not in hit:
            return hit
        if hit and time.time() - hit['miss'] < 7 * 86400:
            return None  # missing last time: try again after a week, not every day
        if Image is None or self.fetched >= self.budget:
            return None
        self.fetched += 1
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (skypiedia price sync)'})
            fp = fingerprint(urllib.request.urlopen(req, timeout=30).read())
        except Exception:
            self.failed += 1
            self.cache[key] = {'miss': int(time.time())}
            return None
        self.cache[key] = fp
        time.sleep(0.05)
        return fp

    def version(self, vid):
        return self._fp('v:' + vid, BANDAI.format(vid))

    def listing(self, pid):
        return self._fp('t:%d' % pid, TCG.format(pid))

    def pair(self, vids, pids):
        """Best way to pair versions with listings by picture. Returns {vid: (pid, distance)} for the sure pairs only."""
        if not vids or not pids or len(vids) > 7 or len(pids) > 9:
            return {}
        vf = {v: self.version(v) for v in vids}
        pf = {p: self.listing(p) for p in pids}
        vids = [v for v in vids if vf[v]]
        pids = [p for p in pids if pf[p]]
        if not vids or not pids:
            return {}
        d = {(v, p): distance(vf[v], pf[p]) for v in vids for p in pids}
        # every way of giving each version a different listing (at most 7 versions, so this stays small)
        k = min(len(vids), len(pids))
        best = None
        for vs in itertools.permutations(vids, k) if len(vids) > len(pids) else [tuple(vids)]:
            for ps in itertools.permutations(pids, k):
                cost = sum(d[v, p] for v, p in zip(vs, ps)) / k
                if best is None or cost < best[0]:
                    best = (cost, list(zip(vs, ps)))
        out = {}
        for v, p in best[1]:
            dist = d[v, p]
            # the next-best listing for this version must be clearly worse
            others = [d[v, q] for q in pids if q != p] + [d[w, p] for w in vids if w != v]  # and no other version looks just as close to this listing
            margin = (min(others) - dist) if others else 1
            if dist <= MAX_DIST and margin >= MIN_MARGIN:
                out[v] = (p, round(dist, 3))
        return out

    def save(self):
        json.dump(self.cache, open(CACHE, 'w'), separators=(',', ':'))
