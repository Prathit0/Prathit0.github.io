import json,re
P=json.load(open('/tmp/atlas/raw.json'))
def money(t):
    t=t.replace('**','').replace('≈','').replace('~','').strip(); 
    if re.match(r'^(included|incl|—|-|nil|free|walk)',t,re.I) and '₹' not in t: return [0,0]
    m=re.search(r'₹\s*([\d,.]+)\s*(lakh|k|L)?\s*(?:[–-]\s*₹?\s*([\d,.]+)\s*(lakh|k|L)?)?',t)
    if not m: return None
    def v(n,u): x=float(n.replace(',','').rstrip('.')); return x*(1e5 if u in('lakh','L') else 1e3 if u=='k' else 1)
    a,ua,b,ub=m.groups()
    if b is None: x=v(a,ua); return [round(x),round(x)]
    if ua is None and ub: # "2.7–3.5 lakh" shares the unit, "61,000–1.15 lakh" does not
        ua=ub if float(a.replace(',',''))<1000 else None
    return [round(v(a,ua)),round(v(b,ub))]
RULE=[('p','f',r'flight|⇄|gatimaan|^train|trains? ×|train ×|train /|air fare|nonstop'),('p','f',r'visa|insurance|eta\b|nzeta|permit|levy|vaccin'),('r','n',r'\bstay|hotel|nights|camp\b|resort|ryokan|houseboat|guesthouse|homestay|accommodation|lodge|villa|haveli|tent|\brooms?\b|bungalow'),('p','n',r'food|meals|dining|eat'),('p','h',r'safari|dive|diving|activit|experience|attraction|entr(y|ies)|ticket|excursion|tours?\b|show|trek|museum|spa\b|class|balloon|rafting|sightseeing|monument|temple|park|fees|boat ride|shikara|gondola|yoga|passes|theatre|adventure|cruise|jeep|kayak|surf'),('v','n',r'transport|\bcar\b|driver|taxi|uber|bike|scooter|rental|transfer|cab|auto|jeep|boats?|fuel|campervan|metro|rail|bus|ferry|ferries|moving|getting')]
if __name__=='__main__':
    un=[]
    for k,p in P.items():
        b=[s for s in p['secs'] if s[1].startswith('Budget')][0]; t=[x for x in b[2] if x[0]=='t'][0]; rows=[r for r in t[2]]; tot=[r for r in rows if 'otal' in r[0]][0]; body=[r for r in rows if r is not tot]
        S=[0,0]; H=[0,0]; out=[]
        for r in body:
            m,h=money(r[1]),money(r[2]) if len(r)>2 else None; c=next(((a,b) for a,b,x in RULE if re.search(x,r[0],re.I)),('?','?')); 
            if m is None or h is None: un.append((k,r))
            m=m or [0,0]; h=h or [0,0]
            S=[S[0]+m[0],S[1]+m[1]]; H=[H[0]+h[0],H[1]+h[1]]; out.append(f"{c[0]}{c[1]} {r[0][:52]} {m[0]//1000}-{m[1]//1000}")
        T,TH=money(tot[1]),money(tot[2]); f=lambda a,b: f"{a[0]/max(1,b[0]):.2f}/{a[1]/max(1,b[1]):.2f}"
        flag='' if all(0.93<=x/y<=1.07 for x,y in zip(S+H,T+TH)) else '  <<<'
        print(k,'|',t[1][0].replace('Line item — ',''),'| sum/total mid',f(S,T),'high',f(H,TH),flag); print('    ',' ; '.join(out))
    print('unread:',un)
