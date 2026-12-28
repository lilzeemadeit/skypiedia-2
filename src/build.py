"""Builds index.html from src/ (inlines style.css, data.js and the scripts).
Usage: python3 src/build.py"""
import os, time, glob, hashlib, json
SRC = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(SRC)
r = lambda f: open(os.path.join(SRC, f), encoding='utf-8').read()
# shared helpers in src/lib/*.js, then one file per screen (src/screens/*.js), then start-up runs
SCRIPTS = ['config.js', 'engine.js', 'app.js'] + sorted(os.path.relpath(f, SRC) for f in glob.glob(os.path.join(SRC, 'lib', '*.js'))) + sorted(os.path.relpath(f, SRC) for f in glob.glob(os.path.join(SRC, 'screens', '*.js')))
# version = fingerprint of everything that goes into the page; version.json tells open pages a newer one exists
VER = hashlib.sha1(''.join(r(f) for f in ['style.css', 'data.js'] + SCRIPTS).encode()).hexdigest()[:12]
stamp = time.strftime('%b %d %H:%M UTC', time.gmtime())
html = '''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#b3a8ba"><meta name="referrer" content="no-referrer">
<title>Skypiedia</title>
<meta name="description" content="A clean One Piece TCG deck builder: search every card, build decks, track loops, and make buy lists with TCGplayer prices.">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Rye&display=swap" rel="stylesheet">
<style>%s</style></head><body><div id="app"></div>
<script>window.BUILD='%s';window.VER='%s';</script>
<script>%s</script>
<script>%s</script></body></html>''' % (r('style.css'), stamp, VER, r('data.js'), '\n'.join(r(f) for f in SCRIPTS) + '\nboot();')
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(html)
json.dump({'v': VER}, open(os.path.join(ROOT, 'version.json'), 'w'))
print(len(html) // 1024, 'KB')
