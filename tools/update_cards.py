"""Checks punk-records for new or changed cards and rebuilds the site if there are any.
Usage: python3 tools/update_cards.py <path to punk-records/english/>
Run daily by .github/workflows/cards.yml. Stops with an error, changing nothing that gets
published, if the new data has lost any card or version (that means the source is broken, not Bandai)."""
import datetime, json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'src', 'data.js')


def load():
    s = open(DATA, encoding='utf-8').read()
    return json.loads(s[s.index('{'):s.rindex('}') + 1])


def cards():
    return {c[0]: c for c in load()['cards']}


before_text = open(DATA, encoding='utf-8').read()
old = cards()
subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'build_cards.py'), sys.argv[1]], check=True)
new = cards()
# a promo we typed in ourselves may come back under another picture number; only the card itself must stay
hand = {c['id'] for c in json.load(open(os.path.join(ROOT, 'tools', 'extra-cards.json'), encoding='utf-8'))['cards']}
versions = lambda d: {v[0] for c in d.values() for v in c[14]}
lost = sorted(set(old) - set(new)) + sorted(versions(old) - versions(new) - hand)
if lost:
    open(DATA, 'w', encoding='utf-8').write(before_text)
    sys.exit(f'STOPPED: {len(lost)} cards or versions went missing from the source: {lost[:20]}')
added = sorted(set(new) - set(old))
changed = sorted(k for k in old if old[k] != new[k])
if not added and not changed:
    open(DATA, 'w', encoding='utf-8').write(before_text)
    print('No new cards.')
    sys.exit(0)
if added:  # newest first: [[date, [card numbers]], ...]
    data = load()
    data['added'].insert(0, [datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d'), added])
    open(DATA, 'w', encoding='utf-8').write('window.DATA=' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';')
# sets, types, attributes and rarities reach the filters by themselves; a keyword Bandai invents needs a person
KNOWN = {'Rush', 'Rush: Character', 'Blocker', 'Banish', 'Double Attack', 'Unblockable'}
odd = sorted({k for i in added for k in re.findall(r'\[([A-Z][^\]]{2,30})\] ?\(', new[i][8])} - KNOWN)
if odd:
    print(f'::warning::New keywords the filters do not know yet: {odd}')
kept = load()
listed = set(kept['blockX']).union(*kept['blockAs'].values())
blank = [i for i in added if new[i][7] is None and i not in listed]
if blank:
    print(f'::warning::No block number yet (block X?), so the block filter skips them: {blank}')
# reads every sentence again: our tags' card lists, and anything search might skip (tools/needs-a-look.json)
subprocess.run(['node', os.path.join(ROOT, 'tools', 'read_effects.cjs')], check=True)
print(f'{len(added)} new cards: {added}\n{len(changed)} changed cards: {changed}')
subprocess.run([sys.executable, os.path.join(ROOT, 'src', 'build.py')], check=True)
