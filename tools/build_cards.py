"""Builds src/data.js from the punk-records English card data (all colors, every version).
Usage: python3 tools/build_cards.py <path to punk-records/english/>
Legal list: keeps the 'still legal', 'banned' and block number lists already in src/data.js (edit them there when the format changes;
blockX and blockAs come from Bandai's page "Overview of Cards Subject to Block Number Updates").
Carried over from Skypiedia 1; only the file paths changed."""
import json,glob,re,collections,sys,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R=os.path.join(sys.argv[1] if len(sys.argv)>1 else os.path.join(ROOT,'..','punk-records','english'),'')
packs=json.load(open(R+'packs.json'))
# Bandai prints "-" for an Event that costs 0, so the list comes with no cost at all: that means 0
def cost0(b): return 0 if b.get('cost') is None and b['category']!='Leader' else b.get('cost')
def plabel(pid):
    p=packs.get(pid,{}); t=p.get('title_parts',{}) or {}
    return (t.get('label') or '').strip('[]') or p.get('raw_title','')[:20]
by=collections.defaultdict(list)
for f in sorted(glob.glob(R+'cards/*/*.json')):
    d=json.load(open(f)); base=re.sub(r'_[pr]\d+$','',d['id']); by[base].append(d)
# promos Bandai's list leaves out (tools/extra-cards.json), until punk-records has them; their pictures come from TCGplayer
pics={}
PROMO=next(k for k,p in packs.items() if p.get('raw_title')=='Promotion card')
for d in json.load(open(os.path.join(ROOT,'tools','extra-cards.json'),encoding='utf-8'))['cards']:
    if d['id'] in by: print(f"{d['id']} is in punk-records now; its entry in tools/extra-cards.json can go"); continue
    pics[d['id']]=d['listings']; by[d['id']].append({**d,'rarity':'Promo','pack_id':PROMO})
# Bandai's corrections (tools/corrections.json); one whose old words are gone and whose new words aren't there needs a person
FIX=json.load(open(os.path.join(ROOT,'tools','corrections.json'),encoding='utf-8'))
for base,vs in by.items():
    n=FIX['blocks'].get(base.split('-')[0])
    if n:
        for d in vs: d['block_number']=n
for cid,field,old,new,src in FIX['fixes']:
    done=False
    for d in by.get(cid,[]):
        v=d.get(field)
        if field=='types':
            v=v or []
            if old in v: d[field]=[y for y in (new if x==old else x for x in v) if y]
            done|=old not in d[field] and (not new or new in d[field])
        else:
            d[field]=(v or '').replace(old,new); done|=new in d[field]
    if not done: print(f'::warning::Correction no longer fits {cid} ({field}); check {src}')
CL={'Red':'R','Blue':'B','Green':'G','Purple':'P','Yellow':'Y','Black':'K'}
CT={'Leader':'Leader','Character':'Character','Event':'Event','Stage':'Stage'}
KW=['Rush','Blocker','Banish','Double Attack','Unblockable']
TIM=['On Play','When Attacking','On K.O.','Activate: Main','Main','Counter','End of Your Turn','On Your Opponent\'s Attack','Your Turn',"Opponent's Turn",'Once Per Turn']
# a card's own ability tags start its text or follow the end of a sentence, and can sit in a row: "[On Play]/[On K.O.]", "[DON!! x1] [When Attacking]".
# (punk-records runs every effect together on one line, so looking only at line starts missed about 650 tags, fixed 2027-01-01)
# "this Character gains [Rush]", also "gains [Double Attack], [Banish] or [Blocker]" and "this Character cannot be K.O.'d ... and gains [Blocker]"
SELF=r"\b[Tt]his (?:Character|card|Leader)s? (?:also |cannot (?:[^.]|\.(?! ))*? and )?gains? (?:\[[^\]]+\](?:, or |, | and | or | ))*\["
tagre=re.compile(r'(?:^|(?<=[.)\]"”])|(?<=[.)\]"”] ))((?:\[[^\]]+\][ /]?)+)')
alias=re.compile(r"also treat this card's name as ((?:\[[^\]]+\][, ]*(?:and )?)+)",re.I)
out=[];kinds=collections.Counter()
for base,vs in by.items():
    vs.sort(key=lambda d:(d['id']!=base,d['id'],d['pack_id']))
    b=vs[0]
    eff=b.get('effect') or ''
    has=set()
    if b.get('trigger'): has.add('Trigger')
    eff=eff.replace('<br>',' ')
    for lead in tagre.findall(eff):
        for t in re.findall(r'\[([^\]]+)\]',lead):
            t2=re.sub(r' x\d+$','',t)
            if t2 in KW or t2 in ('On Play','When Attacking','On K.O.','Activate: Main','Main','Counter','End of Your Turn',"On Your Opponent's Attack"): has.add(t2)
    # printed keyword anywhere (tag + reminder text, not a grant to another card) or granted to this card itself
    for k in KW:
        K=re.escape(k)
        if re.search(r'(?<!gain )(?<!gains )\['+K+r'(?: x\d+)?\] ?\(',eff) or re.search(SELF+K+r'\]',eff): has.add(k)
    al=[x for m in alias.findall(eff) for x in re.findall(r'\[([^\]]+)\]',m)]
    seen=set();ver=[]
    for v in vs:
        vid=v['id']
        if vid in seen: vid=vid+'@'+v['pack_id']
        seen.add(vid)
        ver.append([vid,v.get('rarity') or '',plabel(v['pack_id'])])
    out.append([base,b['name'],CT.get(b['category'],b['category']),''.join(CL[c] for c in b['colors']),cost0(b),b.get('power'),b.get('counter'),max([v['block_number'] for v in vs if v.get('block_number') is not None] or [None],key=lambda x:-1 if x is None else x),eff,b.get('trigger') or '',b.get('types') or [],b.get('attributes') or [],sorted(has),al,ver])
out.sort(key=lambda r:r[0])
print(len(out), sum(len(r[14]) for r in out))
# legality
old=open(os.path.join(ROOT,'src','data.js'),encoding='utf-8').read();old=json.loads(old[old.index('{'):old.rindex('}')+1])
data={'asOf':old['asOf'],'still':old['still'],'banned':old['banned'],'blockX':old['blockX'],'blockAs':old['blockAs'],'added':old.get('added',[]),'pics':pics,'cards':out}
open(os.path.join(ROOT,'src','data.js'),'w',encoding='utf-8').write('window.DATA='+json.dumps(data,separators=(',',':'),ensure_ascii=False)+';')
print(os.path.getsize(os.path.join(ROOT,'src','data.js'))//1024,'KB')
c=collections.Counter(h for r in out for h in r[12]);print(c.most_common(14))
# sanity vs earlier R/Y non-leader base numbers
ry=[r for r in out if r[2]!='Leader' and set(r[3])<=set('RY') and r[3]]
print(len(ry), sum('Trigger' in r[12] for r in ry), sum('Rush' in r[12] for r in ry), sum('Blocker' in r[12] for r in ry), sum('Rev' in ' '.join(r[10]) or 'Revolutionary Army' in r[10] for r in ry))
