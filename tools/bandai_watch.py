#!/usr/bin/env python3
"""Reads Bandai's English One Piece card pages and says what changed since the last saved look.
  python3 tools/bandai_watch.py <folder>          look, print what's new, keep it as "pending"
  python3 tools/bandai_watch.py <folder> --save   call after dealing with it: pending becomes the last look
Nothing is forgotten if a run stops halfway: the same news shows again until --save.
Ends with code 2 if any page couldn't be read, so an empty answer is never mistaken for "nothing new".
Watches: the news list, the events and products pages, every event page linked there, product and notice pages
from recent posts, the pages behind our own calendar dates, and the official shop, ban list, card rule and block number pages (ALWAYS)."""
import datetime, difflib, html, json, os, re, subprocess, sys, time, urllib.parse
from concurrent.futures import ThreadPoolExecutor
SITE = 'https://en.onepiece-cardgame.com'
ALWAYS = ['/events/', '/products/', '/events/official-shop-us-en.html', '/news/restriction.html', '/topics/013.php', '/news/blockicon-card.html']
RECENT = 90     # days a post's own page stays watched
LEAST = 200     # letters; a page with less than this didn't really load

def get(url):
    for n in range(3):
        r = subprocess.run(['curl', '-sSL', '--compressed', '-m', '40', '-w', '\n%{http_code}', url], capture_output=True)
        body, _, code = r.stdout.decode('utf-8', 'replace').rpartition('\n')
        if code == '200': return body
        if code == '404': break
        time.sleep(2 * (n + 1))
    raise IOError(f'answer {code or "none"}')

def words(page):
    m = re.search(r'<main\b.*?</main>', page, re.S)
    s = re.sub(r'<(script|style)\b.*?</\1>|<!--.*?-->', '', m.group(0) if m else page, flags=re.S)
    s = re.sub(r'</?(?:span|b|strong|i|em|font|sup|sub|a|wbr)\b[^>]*>', '', s)
    s = html.unescape(re.sub(r'<[^>]+>', '\n', s)).replace('\u200b', '')
    return [l for l in (re.sub(r'\s+', ' ', x).strip() for x in s.split('\n')) if l]

def posts():
    q = urllib.parse.urlencode({'start': 0, 'limit': 100, 'data': json.dumps({'category': 'INFORMATION', 'subcategory': [''], 'is_history': True})})
    L = json.loads(get(f'{SITE}/common/templates/api/article_list.php?{q}'))['data']['article_list']
    if len(L) < 20: raise IOError(f'only {len(L)} posts')
    out = {}
    for a in L:
        to = [r.get('url') or '' for r in ((a.get('onepiece') or {}).get('related_item') or {}).get('en') or []]
        out[a['_id']] = {'day': a['dspdate'][:10].replace('/', '-'), 'kind': a['categories']['subcategory'][0]['code'],
                         'title': a['title'].strip(), 'link': path(to[0]) if to else a['url']}
    return out

def path(u):
    """one spelling per page: our site's pages as /events/x.html, anything else untouched"""
    if u.startswith(SITE): u = u[len(SITE):] or '/'
    if u.startswith('/') and not u.startswith('//'):
        u = u.split('#')[0]
        if not re.search(r'(/|\.\w+)(\?.*)?$', u): u += '.html'
    return u

def look(calendar, today):
    now, bad = {'posts': {}, 'pages': {}}, []
    try: now['posts'] = posts()
    except Exception as e: bad.append(f'the news list ({e})')
    raw = {}
    def read(p):
        try:
            raw[p] = get(SITE + p); w = words(raw[p])
            if len(''.join(w)) < LEAST: raise IOError('nearly empty')
            now['pages'][p] = w
        except Exception as e: bad.append(f'{p} ({e})')
    with ThreadPoolExecutor(4) as ex: list(ex.map(read, ALWAYS))
    since = (today - datetime.timedelta(RECENT)).isoformat()
    want = {path(u) for u in re.findall(r"u:'([^']+)'", calendar)}
    want |= {path(u) for u in re.findall(r'href="([^"]+)"', raw.get('/events/', ''))}
    want |= {p['link'] for p in now['posts'].values() if p['day'] >= since}
    want = sorted(p for p in want if re.match(r'/(events|products|news)/.+', p) and '?' not in p and 'list_end' not in p and p not in ALWAYS)
    with ThreadPoolExecutor(4) as ex: list(ex.map(read, want))
    return now, bad

def report(old, now, bad):
    out = []
    for i, p in now['posts'].items():
        if p != old['posts'].get(i):
            out.append(f"{'POST CHANGED' if i in old['posts'] else 'NEW POST'} {p['day']} [{p['kind']}] {p['title']} -> {p['link']}")
    for p, w in now['pages'].items():
        was = old['pages'].get(p)
        if was is None: out.append(f'NEW PAGE {p}\n' + '\n'.join('  ' + l for l in w[:120]))
        elif was != w:
            d = [l for l in difflib.unified_diff(was, w, lineterm='', n=1) if not l.startswith(('---', '+++'))]
            out.append(f'PAGE CHANGED {p}\n' + '\n'.join('  ' + l for l in d[:150]) + ('\n  (more lines left out)' if len(d) > 150 else ''))
    if bad: out.append("COULDN'T READ: " + '; '.join(bad))
    return out

def main():
    folder = sys.argv[1]; os.makedirs(folder, exist_ok=True)
    last, pend = os.path.join(folder, 'last.json'), os.path.join(folder, 'pending.json')
    if '--save' in sys.argv:
        os.replace(pend, last); print('saved'); return 0
    old = json.load(open(last, encoding='utf-8')) if os.path.exists(last) else None
    here = os.path.dirname(os.path.abspath(__file__))
    now, bad = look(open(os.path.join(here, '../src/lib/comingup_data.js'), encoding='utf-8').read(), datetime.date.today())
    print(f"read {len(now['posts'])} posts and {len(now['pages'])} pages")
    if old: print('\n\n'.join(report(old, now, bad)) or 'NOTHING NEW')
    else: print('first look, nothing to compare with' + (". COULDN'T READ: " + '; '.join(bad) if bad else ''))
    # keep what we knew about anything that couldn't be read today or has left the lists
    keep = {k: {**(old or {}).get(k, {}), **now[k]} for k in ('posts', 'pages')}
    with open(pend, 'w', encoding='utf-8') as f: json.dump(keep, f, ensure_ascii=False, indent=1)
    return 2 if bad else 0

if __name__ == '__main__': sys.exit(main())
