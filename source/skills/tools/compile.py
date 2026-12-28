# Turns the skills list of the first edition (skills.json, read from its page) into the app's data. python3 compile.py skills.json ../data
import json,re,sys
S=json.load(open(sys.argv[1])); OUT=sys.argv[2]+'/'
KW='''0:|1:|2:computer operator|3:MIS executive|4:|5:|6:|7:|8:data entry operator|9:translator|10:|11:|12:research associate|13:data analyst fresher|14:prompt engineer|15:AI evaluator|16:automation specialist|17:|18:|19:|20:data visualization|21:customer service executive|22:purchase executive|23:sales executive|24:|25:|26:caregiver|27:|28:|29:python developer fresher|30:SQL analyst|31:power bi developer|32:data engineer|33:machine learning engineer|34:generative AI developer|35:AI agent developer|36:mlops engineer|37:AI governance|38:data annotator|39:react developer fresher|40:backend developer|41:flutter developer|42:|43:QA automation tester|44:devops engineer|45:cloud support associate|46:kubernetes engineer|47:linux system administrator|48:network engineer fresher|49:SOC analyst|50:VAPT|51:performance marketing executive|52:SEO executive|53:UI UX designer|54:video editor|55:AI content creator|56:technical writer|57:no code developer|58:RPA developer|59:salesforce administrator|60:SAP functional consultant|61:embedded engineer|62:VLSI design engineer|63:GIS analyst|64:arc welder|65:TIG welder|66:6G welder|67:NDT technician|68:CNC operator|69:CNC programmer|70:tool and die maker|71:industrial electrician|72:electrical supervisor|73:PLC programmer|74:robot maintenance technician|75:plumber|76:HVAC technician|77:bar bender|78:land surveyor|79:crane operator|80:forklift operator|81:quality inspector|82:mobile repair technician|83:home appliance technician|84:automobile technician|85:EV technician|86:EV charger technician|87:auto electrician|88:sewing machine operator|89:garment quality checker|90:modular furniture carpenter|91:beautician|92:commercial driver|93:general duty assistant|94:home care attendant|95:phlebotomist|96:lab technician DMLT|97:x ray technician|98:OT technician|99:dialysis technician|100:physiotherapy assistant|101:staff nurse|102:nurse germany|103:nurse gulf|104:medical coder fresher|105:preschool teacher|106:community health officer|107:solar technician|108:solar plant technician|109:solar design engineer|110:wind turbine technician|111:energy auditor|112:green hydrogen|113:waste management supervisor|114:ESG analyst|115:drone pilot|116:agri input sales|117:precision agriculture|118:food production executive|119:dairy technician|120:aquaculture technician|121:polyhouse supervisor|122:FPO manager|123:tally operator|124:GST executive|125:income tax executive|126:financial analyst|127:credit analyst|128:mutual fund distributor|129:insurance advisor|130:investment advisor|131:recruiter fresher|132:payroll executive|133:project coordinator|134:business analyst fresher|135:ecommerce executive|136:|137:export documentation executive|138:retail store associate|139:warehouse associate|140:delivery partner|141:customer support executive|142:food and beverage associate|143:commis chef|144:front office associate|145:travel consultant|146:airport ground staff|147:security guard|148:housekeeping supervisor|149:safety officer|150:process improvement|151:ISO auditor|152:data privacy analyst|153:internal auditor|154:paralegal|155:'''
kw=dict((int(a),b) for a,b in (x.split(':',1) for x in KW.replace('\n','').split('|')))
SLUG={0:'reading',1:'mental-maths',2:'using-a-computer',3:'excel',4:'work-email',5:'spoken-english',6:'upi-and-digital-payments',7:'online-safety',8:'typing',9:'translation',10:'job-search',14:'prompting',15:'checking-ai-output',16:'ai-automation',19:'learning-to-learn',55:'ai-content',37:'ai-governance',38:'data-annotation',61:'embedded-iot',62:'vlsi',72:'electrician-licence',85:'ev-technician',86:'ev-chargers',91:'beauty',92:'driving',94:'eldercare',102:'nursing-germany',103:'nursing-abroad',101:'nursing',106:'community-health',115:'agri-drone-pilot',123:'tally',128:'mutual-funds',129:'insurance',135:'online-selling',136:'start-a-small-business',140:'delivery-work',141:'customer-support',152:'data-protection',155:'government-jobs'}
def slug(s):
    if s['id'] in SLUG: return SLUG[s['id']]
    t=re.sub(r'\(.*?\)','',s['n']).lower().replace('&','and'); t=re.sub(r'[^a-z0-9]+','-',t).strip('-').split('-')
    stop={'and','the','of','in','for','to','with'}
    out=[]
    for w in t:
        if len([x for x in out if x not in stop])==3: break
        out.append(w)
    if len(out)<len(t) and 'and' in out: out=out[:len(out)-1-out[::-1].index('and')]
    while out and out[-1] in stop: out.pop()
    return '-'.join(out)
num=lambda x: float(x.replace(',',''))
def pay(p):
    m=re.search(r'€([\d,]+)–([\d,]+)',p)
    if m: return [num(m[1])*98,num(m[2])*98]
    m=re.search(r'₹([\d.]+)–([\d.]+) LPA',p)
    if m: return [num(m[1])*1e5/12,num(m[2])*1e5/12]
    m=re.search(r'₹([\d,.]+)( L)?–([\d,.]+)\+?( L)?',p)
    if m and '/mo' in p and not re.search(r'premium',p) :
        a=num(m[1])*(1e5 if m[2] else 1); b=num(m[3])*(1e5 if m[4] else 1); return [a,b] if a>=3000 else None
    m=re.search(r'₹([\d,]+)–([\d,.]+)',p)
    if m and re.search(r'start|metro|depending|years|B\.Sc|incentives|fresher|employed',p): return [num(m[1]),num(m[2])]
    return None
def say(p):
    for a,b in (('/mo tools',' a month for tools'),('/mo',' a month'),(' LPA',' lakh a year'),('/yr',' a year'),('/day',' a day'),(' entry',' to start')): p=p.replace(a,b)
    p=re.sub(r'(\d)k\b',r'\1,000',p)
    return re.sub(r'(\d) ?L\b',r'\1 lakh',p)
def edu(e):
    if e=='Any': return 'no certificate'
    e=re.sub(r'\b(8|10|12)th\b',r'Class \1',e).replace('Class 8/Class 10','Class 8 or 10').replace('Class 10/Class 12','Class 10 or 12').replace('ITI/Diploma','ITI or diploma').replace('Diploma/Degree','a diploma or degree').replace('Class 12/Diploma','Class 12 or a diploma')
    e=re.sub(r'^Degree','a degree',e); e=re.sub(r'^Diploma$','a diploma',e); e=re.sub(r'^Engineering degree','an engineering degree',e); e=re.sub(r'^Any \+ ','a ',e)
    return e
idx=[]; full={}; seen={}
for s in sorted(S,key=lambda s:s['id']):
    k=slug(s); assert k not in seen,(k,s['n'],seen.get(k)); seen[k]=s['n']
    p=pay(s['pay']); r=s['r']
    idx.append({'k':k,'n':s['n'],'c':s['c'],'ai':s['ai'],'w':s['w'],'wl':s['wl'],'co':s['co'],'col':say(s['col']),'eg':s['egRank'],'e':edu(s['e']),'d':{'high':2,'med':1,'low':0}[s['d']],'pay':say(s['pay']),'p':[round(x) for x in p] if p else None,'ov':s['ov'],'v':s['vol'],'r':[r[x] for x in ('ppl','hand','math','tech','lang','crea','phys','logic','det')]})
    full[k]={x:s[x] for x in ('how','pf','jb','in','fl','nt','wi','ap')}|{'res':s['res'],'q':s.get('q',''),'kw':kw[s['id']]}
json.dump(idx,open(OUT+'index.json','w'),ensure_ascii=False,separators=(',',':')); json.dump(full,open(OUT+'skills.json','w'),ensure_ascii=False,separators=(',',':'))
import os
os.makedirs(OUT+'../public/s',exist_ok=True)
for k,v in full.items(): json.dump(v,open(OUT+'../public/s/'+k+'.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(idx)); print([i['k'] for i in idx]); print(sorted({i['e'] for i in idx}))
