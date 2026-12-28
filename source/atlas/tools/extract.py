import re,glob,json,os
from bs4 import BeautifulSoup, NavigableString
D='/home/claude/look/Travel-Guide-PM/'
skip={'404','book','contents','index','india','top-100-lifetime-trips','Travellers-Atlas-World-Book'}
fs=[f for f in sorted(glob.glob(D+'*.html')) if not f.endswith('.dc.html') and os.path.basename(f)[:-5] not in skip]
def md(el):
    out=''
    for c in el.children:
        if isinstance(c,NavigableString): out+=str(c)
        elif c.name in('strong','b'): out+='**'+md(c).strip()+'**'+(' ' if md(c).endswith(' ') else '')
        elif c.name=='br': out+='\n'
        elif c.name in('style','script'): pass
        else: out+=md(c)
    return re.sub(r'[ \t\r\f\v]*\n\s*',' ',re.sub(r'[ \t]+',' ',out)) if el.name not in('div',) else re.sub(r'\s+',' ',out)
clean=lambda s: re.sub(r'\s+',' ',s).replace('****','').strip()
places={}; unknown={}
for f in fs:
    s=BeautifulSoup(open(f,encoding='utf8').read(),'html.parser'); pid=os.path.basename(f)[:-5]; p={'id':pid}
    h1=s.find('h1'); p['name']=clean(h1.get_text(' ')); 
    n=h1.find_next('p'); p['intro']=clean(md(n))
    fig=s.find('figcaption'); p['cap']=clean(fig.get_text(' ')) if fig else ''
    def stat(c):
        k=c.select_one('.card-kicker')
        if not k or c.select_one('.card-body') : return None
        v=k.find_next_sibling('div')
        if v is None or 'card-meta' in (v.get('class') or []): return None
        m=c.select_one('.card-meta'); return [clean(k.get_text(' ')),clean(v.get_text(' ')).replace(' /10','/10'),clean(md(m)) if m else '']
    heads=[h for h in s.find_all('h2') if h.find_previous_sibling('span') and re.fullmatch(r'\s*\d\d\s*',h.find_previous_sibling('span').get_text())]
    first=heads[0]; p['facts']=[]
    for c in s.select('.card'):
        if c.sourceline and first.sourceline and (c.sourceline,c.sourcepos)>(first.sourceline,first.sourcepos): break
        q=stat(c)
        if q: p['facts'].append(q)
    p['facts']=p['facts'][:4]; p['secs']=[]
    for h in heads:
        head=h.parent; sec=head.parent; num=clean(h.find_previous_sibling('span').get_text()); title=clean(h.get_text(' ')); blocks=[]
        def walk(el):
            for c in el.children:
                if isinstance(c,NavigableString):
                    if str(c).strip(): blocks.append(['p',clean(str(c))])
                    continue
                cl=c.get('class') or []
                if c is head or c.name in('style','script','i'): continue
                if c.name=='table':
                    th=[clean(x.get_text(' ')) for x in c.select('thead th')]; rows=[[clean(md(td)) for td in tr.find_all(['td','th'])] for tr in c.select('tbody tr')]; blocks.append(['t',th,rows])
                elif c.name in('ol','ul'): blocks.append(['l',[clean(md(li)) for li in c.find_all('li',recursive=False)]])
                elif 'card' in cl:
                    q=stat(c)
                    if q: blocks.append(['s']+q); continue
                    k=c.select_one('.card-kicker'); t=c.select_one('.card-title'); b=c.select('.card-body')
                    rest=[x for x in c.find_all(True,recursive=False) if x is not k and x is not t and x not in b and x.name!='i']
                    txt=' '.join(clean(md(x)) for x in b)+(' ' if rest else '')+' '.join(clean(md(x)) for x in rest)
                    blocks.append(['c',clean((k.get_text(' ') if k else '')),clean((('**'+t.get_text(' ')+'** ') if t else '')+txt)])
                elif c.name=='p':
                    if clean(md(c)): blocks.append(['p',clean(md(c))])
                elif c.name=='figure': pass
                elif c.name in('div','section'): walk(c)
                elif c.name in('h3','h4'): blocks.append(['h',clean(c.get_text(' '))])
                elif c.name in('strong','em','span','a','b'): blocks.append(['p',clean(md(c))])
                else: unknown.setdefault(c.name,[]).append(pid)
        walk(sec); p['secs'].append([num,title,blocks])
    places[pid]=p
json.dump(places,open('/tmp/atlas/raw.json','w'),ensure_ascii=False)
print(len(places),'places', {k:len(v) for k,v in unknown.items()}, 'bytes',os.path.getsize('/tmp/atlas/raw.json'))
import collections
c=collections.Counter(b[0] for p in places.values() for s in p['secs'] for b in s[2]); print(c)
for pid in ['jaipur','istanbul']:
    p=places[pid]; print(p['name'],'|',p['intro'][:120],'|',p['facts']); 
    for s in p['secs']: print('  ',s[0],s[1],[ (b[0], (b[1] if b[0]!='t' else b[1][:3]) if b[0]!='l' else len(b[1])) for b in s[2]][:6])
print([ (k,len(p['secs'])) for k,p in places.items() if len(p['secs'])!=14])
