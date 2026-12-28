"""Checks punk-records for new or changed cards and rebuilds the site if there are any.
Usage: python3 tools/update_cards.py <path to punk-records/english/>
Run daily by .github/workflows/cards.yml. Stops with an error, changing nothing that gets
published, if the new data has lost any card or version (that means the source is broken, not Bandai)."""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'src', 'data.js')


def cards():
    s = open(DATA, encoding='utf-8').read()
    return {c[0]: c for c in json.loads(s[s.index('{'):s.rindex('}') + 1])['cards']}


before_text = open(DATA, encoding='utf-8').read()
old = cards()
subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'build_cards.py'), sys.argv[1]], check=True)
new = cards()
versions = lambda d: {v[0] for c in d.values() for v in c[14]}
lost = sorted(set(old) - set(new)) + sorted(versions(old) - versions(new))
if lost:
    open(DATA, 'w', encoding='utf-8').write(before_text)
    sys.exit(f'STOPPED: {len(lost)} cards or versions went missing from the source: {lost[:20]}')
added = sorted(set(new) - set(old))
changed = sorted(k for k in old if old[k] != new[k])
if not added and not changed:
    open(DATA, 'w', encoding='utf-8').write(before_text)
    print('No new cards.')
    sys.exit(0)
print(f'{len(added)} new cards: {added}\n{len(changed)} changed cards: {changed}')
subprocess.run([sys.executable, os.path.join(ROOT, 'src', 'build.py')], check=True)
