"""Builds index.html from src/ (inlines the styles, data.js and the scripts).
Usage: python3 src/build.py          the site itself: index.html + version.json
       python3 src/build.py --test   the test version: test/index.html + test/version.json (see docs/test-version.md)"""
import shutil, os, sys, time, glob, hashlib, json
TEST = '--test' in sys.argv
SRC = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(SRC)
r = lambda f: open(os.path.join(SRC, f), encoding='utf-8').read()
# shared helpers in src/lib/*.js, then one file per screen (src/screens/*.js), then start-up runs
SCRIPTS = ['config.js', 'engine.js', 'app.js', 'lib/plugs.js'] + sorted(os.path.relpath(f, SRC) for f in glob.glob(os.path.join(SRC, 'lib', '*.js')) if not f.endswith('plugs.js')) + sorted(os.path.relpath(f, SRC) for f in glob.glob(os.path.join(SRC, 'screens', '*.js')))
# style.css first, then one file per piece (src/styles/*.css)
STYLES = ['style.css'] + sorted(os.path.relpath(f, SRC) for f in glob.glob(os.path.join(SRC, 'styles', '*.css')))
css = '\n'.join(r(f) for f in STYLES)
# version = fingerprint of everything that goes into the page; version.json tells open pages a newer one exists
VER = hashlib.sha1(''.join(r(f) for f in STYLES + ['data.js'] + SCRIPTS).encode()).hexdigest()[:12]
stamp = time.strftime('%b %d %H:%M UTC', time.gmtime())
html = '''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#b3a8ba"><meta name="referrer" content="no-referrer">
<title>%s</title>
<meta name="description" content="A clean One Piece TCG deck builder: search every card, build decks, track loops, and make buy lists with TCGplayer prices.">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Rye&display=swap" rel="stylesheet">
<style>%s</style></head><body><div id="app"></div>
<script>window.BUILD='%s';window.VER='%s';%s</script>
<script>%s</script>
<script>%s</script></body></html>''' % ('Skypiedia test' if TEST else 'Skypiedia', css, stamp, VER, 'window.TESTVER=1;' if TEST else '', r('data.js'), '\n'.join(r(f) for f in SCRIPTS) + '\nboot();')
OUT = os.path.join(ROOT, 'test') if TEST else ROOT
os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(html)
json.dump({'v': VER}, open(os.path.join(OUT, 'version.json'), 'w'))
if TEST:
    shutil.copy(os.path.join(ROOT, 'arts.json'), OUT)   # the real site doesn't have this file yet
print(len(html) // 1024, 'KB')
