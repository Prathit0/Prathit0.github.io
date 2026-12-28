import json,re,sys,os
sys.path.insert(0,'/tmp/atlas')
from cost import money,RULE
from tidy import tidy
P=json.load(open('/tmp/atlas/raw.json')); OUT='/home/claude/prathit0.github.io/source/atlas/data/'
# id: name, short, code, country, motif, palette, wants, nights in the budget, [ideal days], extra travel days, months Jan..Dec (b best, o fine, x avoid), note
M='''agra|Agra|AGR|India|dome|0|history|2|2,2|0|bbboxxooobbb|The Taj is closed on Fridays.
alleppey|Alleppey & Kumarakom|COK|India|boat|1|water|3|3,3|0|bbbooooobbbb|August brings the snake-boat races. The monsoon is cheap and green.
amsterdam|Amsterdam|AMS|Netherlands|canal|5|city|4|3,4|1|ooobbooobooo|Tulips peak in mid-April.
andaman|Andaman|IXZ|India|island|3|beach|6|6,7|0|bbbbxxxxxobb|Seas are rough and ferries stop often from May to September.
bali|Bali|DPS|Indonesia|temple|2|beach|7|6,8|1|ooobbbbbbboo|On Nyepi in March the whole island shuts for a day.
bangkok|Bangkok|BKK|Thailand|temple|4|city|4|3,4|0|bboooooooobb|April is the hottest month, and Songkran.
cairo-luxor|Cairo & Luxor|CAI|Egypt|pyramid|0|history|7|6,8|1|bbbbxxxxxbbb|Luxor touches 38 to 45°C from May to September.
cappadocia|Cappadocia|ASR|Türkiye|balloon|6|history|3|2,3|1|ooobbboobboo|Balloons need calm air, so keep a spare morning. The cost here includes the flight to Istanbul.
coorg|Coorg|IXE|India|hills|3|hills|3|4,4|0|bbboooooobbb|June to August is full green at half the price.
cusco-machu-picchu|Cusco & Machu Picchu|CUZ|Peru|peaks|4|hills|7|6,8|2|oxoobbbbbooo|The Inca Trail shuts in February.
darjeeling|Darjeeling|IXB|India|peaks|1|hills|4|4,5|0|oobbbxxxxbbo|October has the clearest views. Rain brings landslides from June to September.
dubai|Dubai|DXB|UAE|skyline|0|city|5|4,5|0|bbbooxxxxobb|It passes 42°C from June to September.
goa|Goa|GOI|India|beach|2|beach|5|5,7|0|bboooooooobb|From June to September the sea is unsafe but the land is green and cheap.
gokarna|Gokarna|GOI|India|beach|5|beach|3|4,4|0|bboooxxxxobb|Shacks shut and the cliff path is unsafe in the rains.
hampi|Hampi|VDY|India|gopuram|6|history|2|3,3|0|bboxxooooobb|April and May pass 40°C.
hanoi-halong|Hanoi & Ha Long|HAN|Vietnam|karst|1|city|6|5,6|1|oobbooooobbb|June to August is hot, with typhoons about.
iceland|Iceland|KEF|Iceland|falls|7|snow|8|8,10|1|bbboobbbbbbb|June to August for the midnight sun, September to March for the aurora.
interlaken|Interlaken|ZRH|Switzerland|peaks|7|snow|5|4,5|1|bbboobbbboob|Many lifts close in April, May and November.
istanbul|Istanbul|IST|Türkiye|dome|5|city history|5|4,5|1|ooobbboobbbo|
jaipur|Jaipur|JAI|India|palace|2|history|3|3,3|0|bbbxxxooobbb|April to June is a health hazard in the forts.
jaisalmer|Jaisalmer|JSA|India|dunes|0|history|2|3,3|0|bboxxxoooobb|April to June touches 47°C.
kutch|Rann of Kutch|BHJ|India|moon|5|wild|3|3,4|0|bboxxxxxxxbb|The white desert is under water from July to October. Go at full moon.
ladakh|Leh & Ladakh|IXL|India|peaks|0|hills snow|7|7,9|0|xxxxobbbboxx|Most roads and hotels shut for winter.
lakshadweep|Lakshadweep|AGX|India|island|1|beach|4|5,5|0|bbboxxxxxbbb|The monsoon stops the ferries.
london|London|LHR|United Kingdom|bridge|4|city|5|5,5|1|oooobboobooo|December is for the lights. Pack for rain in every month.
maldives|Maldives|MLE|Maldives|island|2|beach|5|4,5|0|bbbbooooooob|May to November is the wet season, with manta rays and half-price villas.
manali|Manali & Kullu|KUU|India|peaks|3|hills snow|5|5,6|0|bbbbbbxxobbb|Landslides cut the roads in July and August.
masai-mara|Masai Mara|NBO|Kenya|acacia|0|wild|5|4,6|1|bboooobbbboo|The great migration is there from July to October.
meghalaya|Meghalaya|SHL|India|falls|3|hills|5|6,6|0|oooooooobbbo|June to August has the biggest waterfalls and the most rain.
munnar|Munnar|COK|India|hills|1|hills|3|4,4|0|bbbooooobbbb|Eravikulam park shuts in February and March.
new-york|New York|JFK|USA|skyline|5|city|6|5,7|2|ooobbooobboo|
paris|Paris|CDG|France|tower|2|city|5|4,5|1|ooobbboobboo|Many bistros shut in August.
phuket-krabi|Phuket & Krabi|HKT|Thailand|karst|6|beach|6|5,6|0|bbbboooooobb|From May to October some islands close and rooms cost half.
pondicherry|Pondicherry|PNY|India|canal|4|city beach|2|3,3|0|bbbooooooobb|October to December is cyclone season.
prague|Prague|PRG|Czechia|spires|6|city history|4|3,4|1|ooobbooobboo|December has the Christmas markets.
queenstown|Queenstown|ZQN|New Zealand|peaks|5|snow hills|6|5,7|2|bbbbooooooob|June to September is ski season, a different trip.
ranthambore|Ranthambore|JAI|India|tiger|0|wild|3|3,3|0|bbbbbbxxxbbb|The main zones shut from July to September. Tigers are easiest to see from April to June.
rishikesh|Rishikesh & Haridwar|DED|India|river|7|hills|3|4,5|0|obbbooxxbbbo|The monsoon closes the river to rafts.
rome|Rome|FCO|Italy|arches|0|city history|4|3,4|1|ooobbooooboo|July and August pass 35°C and are packed.
santorini|Santorini|JTR|Greece|santorini|7|beach|4|3,4|1|oooobboobboo|Much of the island shuts for winter. July and August are the costliest.
sikkim|Sikkim|PYG|India|peaks|6|hills snow|6|6,7|0|oobbbxxxxbbo|October has the clearest views of Kanchenjunga.
singapore|Singapore|SIN|Singapore|skyline|3|city|4|3,4|0|obbboooooooo|It is 26 to 33°C all year. November to January is wettest.
spiti|Spiti Valley|KUU|India|peaks|4|hills snow|8|8,10|0|xxxxobbbboxx|Snow shuts the passes. Snow leopard trips run in January and February.
sri-lanka|Sri Lanka|CMB|Sri Lanka|elephant|3|beach history|9|7,10|0|bbbobbbbboob|One coast is always in season: south and west from December to March, east from May to September.
srinagar|Srinagar|SXR|India|shikara|6|hills water|5|6,7|0|ooobbboobboo|Tulips in April, golden chinars in late October, skiing in January and February.
sydney|Sydney|SYD|Australia|sails|7|city beach|6|5,6|1|oobbooooobbo|Seasons are flipped: December to February is summer.
tokyo-kyoto|Tokyo & Kyoto|HND|Japan|torii|2|city history|8|8,10|1|oobbooooobbo|Cherry blossom in late March and red leaves in late November fill hotels six months ahead.
udaipur|Udaipur|UDR|India|palace|7|history water|3|3,4|0|bbbxxxoobbbb|The lakes are full after the monsoon.
varanasi|Varanasi|VNS|India|ghats|4|history|2|3,3|0|bbboxxooobbb|High water covers the ghats in the monsoon.
varkala|Varkala & Kovalam|TRV|India|cliff|5|beach|3|4,4|0|bbboooooobbb|The sea is closed in the monsoon, which is Ayurveda season.'''
ROW={('andaman','Scooters'):'vn',('andaman','Ferries'):'pf',('cappadocia','Transport'):'vn',('hanoi-halong','Cruise'):'pf',('hanoi-halong','Transport'):'pn',('iceland','Car 9'):'vn',('iceland','Food'):'pn',('istanbul','Food'):'pn',('jaisalmer','Entries'):'ph',('kutch','Food'):'pn',('kutch','Guide'):'vn',('lakshadweep','Stay'):'pn',('lakshadweep','Kochi'):'rf',('london','Attractions'):'ph',('maldives','Transfers'):'pf',('masai-mara','Camp'):'pn',('masai-mara','Tips'):'pn',('paris','Transport'):'pn',('sikkim','Tsomgo'):'ph',('spiti','Entries'):'ph',('srinagar','Transport'):'vn',('alleppey','Houseboat'):'rf'}
CITY='amsterdam bangkok istanbul interlaken london new-york prague rome singapore sydney tokyo-kyoto dubai santorini'.split()
VISA={ # checked 29 December 2026
'sch':['Schengen visa','Apply at the country\'s visa centre, up to six months and at least 15 days before you fly. Slots fill early for summer. You need medical cover of €30,000.','https://home-affairs.ec.europa.eu'],
'uk':['UK visitor visa','Apply online, then give your fingerprints at the visa centre. A Schengen visa does not work here.','https://www.gov.uk/standard-visitor'],
'us':['US visitor visa (B1/B2)','You need an interview, and the wait can be months. Book it before anything else.','https://travel.state.gov'],
'ae':['UAE tourist visa','Get it before you fly, through the airline, your hotel or an agent. You can get it on arrival only if you hold a valid visa or residence permit from the US, UK, EU, Canada, Australia, New Zealand, Japan, Singapore or South Korea.','https://u.ae'],
'sg':['Singapore e-visa','Apply through an authorised visa agent about a week ahead.','https://www.ica.gov.sg'],
'th':['No visa for up to 30 days','It was 60 days until 14 September 2026. Fill in the free arrival card (TDAC) online in the three days before you land.','https://tdac.immigration.go.th'],
'id':['Visa on arrival, 30 days','IDR 500,000 at the airport or online before you go. Bali adds a tourist levy of IDR 150,000, and everyone fills in the free All Indonesia arrival card.','https://evisa.imigrasi.go.id'],
'vn':['Vietnam e-visa','Apply on the government site at least a week ahead. Look-alike sites charge more.','https://evisa.gov.vn'],
'lk':['Free online permit (ETA), 30 days','Free for Indians since 25 May 2026. Use only the government site, because look-alike sites charge for it.','https://eta.gov.lk'],
'mv':['Free on arrival','Carry your hotel booking and return ticket, and fill in the free arrival form online in the four days before you fly.','https://imuga.immigration.gov.mv'],
'eg':['Egypt e-visa','Apply online before you go. India\'s foreign ministry says Indians also need a guarantee letter from an authorised Egyptian travel company. Visa on arrival is only for organised groups.','https://visa2egypt.gov.eg'],
'ke':['Kenya travel permit (eTA)','Apply online about two weeks ahead. Since 5 October 2026 you must also hold Kenya\'s own travel health insurance; a policy from India is not accepted for this.','https://www.etakenya.go.ke'],
'tr':['Visa needed before you fly','The quick e-visa is only for people who already hold a valid visa or residence permit from the US, UK, Ireland or a Schengen country. Everyone else needs a sticker visa from the visa centre, so allow a few weeks.','https://www.evisa.gov.tr'],
'pe':['Visa, unless you hold one of these','No visa if you hold a US, UK, Canadian, Australian or Schengen visa with at least six months left. Otherwise apply at the embassy in New Delhi.','https://www.gob.pe/rree'],
'jp':['Japan visa','Apply through the visa centre with your plan, bank statement and bookings. Allow two weeks.','https://www.in.emb-japan.go.jp'],
'au':['Australia visitor visa (600)','Apply online four to six weeks ahead. The instant ETA and eVisitor are not open to Indian passports.','https://immi.homeaffairs.gov.au'],
'nz':['New Zealand visitor visa','Apply online four to six weeks ahead. With a visa you do not need the NZeTA.','https://www.immigration.govt.nz']}
WHO=dict(zip('amsterdam bali bangkok cairo-luxor cappadocia cusco-machu-picchu dubai hanoi-halong iceland interlaken istanbul london maldives masai-mara new-york paris phuket-krabi prague queenstown rome santorini singapore sri-lanka sydney tokyo-kyoto'.split(),'sch id th eg tr pe ae vn sch sch tr uk mv ke us sch th sch nz sch sch sg lk au jp'.split()))
PERMIT={'ladakh':['Permit for Nubra, Pangong and the border areas','Indian citizens apply online or through a hotel in Leh. Carry an identity card with your address and several copies of the permit.'],'sikkim':['Permits for North Sikkim, Nathu La and Tsomgo','A registered operator in Gangtok arranges them. Carry a voter card or passport and photos.'],'lakshadweep':['Entry permit','You need one before you travel, tied to a confirmed booking. Allow about 30 days.'],'manali':['Permit for Rohtang Pass','Only for the pass itself. Book the vehicle permit online a few days ahead.'],'ranthambore':['Safari permits','They open 90 days ahead on the state forest department\'s site, and weekends sell out first.'],'agra':['Taj Mahal ticket','Buy it online to skip a queue. The Taj is closed every Friday.']}
BRING={'srinagar':[['Kashmir pashmina','Look for the sewn-in GI label with a QR code. It goes on only after a fibre test at the government lab in Srinagar.'],['Kashmir saffron','Buy packs that carry the GI code from the saffron park at Pampore.'],['Walnut wood and papier-mâché','Watch it being made in the old city and buy there.']],'ladakh':[['Ladakh pashmina','Buy from the women\'s cooperatives in Leh.'],['Raktsey Karpo apricots','The real ones have white stones inside, not brown.']],'varanasi':[['Banaras brocade and saris','Ask for the Silk Mark tag and check its number. Turn the cloth over: handloom leaves loose threads and small uneven spots.'],['Gulabi meenakari','Pink enamel painted by hand on silver.']],'jaipur':[['Jaipur blue pottery','It is made of ground quartz, not clay.'],['Sanganeri and Bagru prints','Look for tiny gaps where one block meets the next. A machine leaves none.']],'jaisalmer':[['Pokaran pottery','Red clay pots with white lines, from the town on the Jodhpur road.']],'udaipur':[['Molela clay plaques','Hand-shaped gods from a village near Nathdwara.'],['Nathdwara pichwai','Painted cloth. Ask who painted it, because prints are sold as paintings.'],['Koftgari','Silver or gold wire beaten into steel.']],'kutch':[['Kachchh ajrakh','Buy it in Ajrakhpur, from the people who printed it.'],['Rogan art','Oil paint drawn on cloth with a rod, by a few families.'],['Kutch embroidery','Each community has its own stitch. Ask which one it is.']],'agra':[['Agra durrie','A flat-woven cotton rug.']],'darjeeling':[['Darjeeling tea','Look for the logo of a woman holding a leaf, and the name of one estate.']],'sikkim':[['Sikkim large cardamom','Smoky black pods, sold in Gangtok\'s Lal Bazaar.'],['Dalle khursani','A round, very hot chilli, sold as pickle.']],'meghalaya':[['Lakadong turmeric','Darker and stronger than market turmeric.'],['Khasi mandarin','In season from November to February.'],['Larnai black pottery','Shaped without a wheel.']],'coorg':[['Coorg arabica coffee','Buy it roasted that week, from an estate.']],'munnar':[['Marayoor jaggery','Dark and less salty than most, from the valley beyond Munnar.'],['Alleppey green cardamom and Malabar pepper','Buy whole, not powdered.']],'alleppey':[['Alleppey coir','Mats and rugs from the cooperatives.']],'varkala':[['Balaramapuram cotton','Handloom saris and mundus. Ask for the Handloom Mark.']],'goa':[['Goan feni','Cashew or coconut. It goes in checked luggage only.'],['Bebinca and Khola chillies','From Panaji or Margao market.']],'hampi':[['Kinnal toys','Painted wooden toys from a village near Koppal.'],['Ilkal saris and Sandur Lambani embroidery','Ask for the weaver or maker\'s name.']],'gokarna':[['Ankola Kari Ishad mango','In season in May.'],['Sirsi supari','Areca nut from the hills behind the coast.']],'pondicherry':[['Villianur terracotta','From the potters\' village outside town.'],['Tirukanur papier-mâché','Dolls and masks.']],'manali':[['Kullu shawl','Buy from Bhuttico or another weavers\' society.']],'spiti':[['Kinnauri shawl','Fine wool with a woven border.'],['Lahauli socks and gloves','Knitted by hand in the valley.']],'rishikesh':[['Uttarakhand aipan','White line drawings on red.']],'ranthambore':[['Kota doria','Light cotton and silk checks from nearby Kota.']]}
BOOK={'paris':[[90,'Book the flights'],[60,'Eiffel Tower tickets go on sale today, 60 days ahead'],[21,'Book the Louvre time slot']],'amsterdam':[[42,'Anne Frank House: tickets come out on Tuesdays, about six weeks ahead']],'rome':[[30,'Colosseum tickets open today, 30 days ahead'],[21,'Book the Borghese Gallery']],'dubai':[[21,'Book the sunset slot at the Burj Khalifa']],'london':[[21,'Free Sky Garden tickets come out about three weeks ahead']],'new-york':[[30,'Book tables at any famous restaurant']],'tokyo-kyoto':[[180,'Book hotels now for cherry blossom or autumn leaves'],[28,'Book teamLab']],'sri-lanka':[[30,'Book reserved seats on the Kandy to Ella train']],'cusco-machu-picchu':[[180,'Inca Trail permits sell out three to six months ahead'],[60,'Book the Machu Picchu entry slot']],'ranthambore':[[90,'Safari permits open today, 90 days ahead. Ask for zones 1 to 5']],'darjeeling':[[60,'Book rooms now for October or the Puja weeks']],'sikkim':[[28,'Book the North Sikkim package with a Gangtok operator']],'manali':[[5,'Apply for the Rohtang permit']],'lakshadweep':[[45,'Confirm the booking and apply for the entry permit']],'varanasi':[[75,'Book a room and a boat if you are going for Dev Deepawali']],'alleppey':[[75,'Book now if you are going for the August boat race']],'hampi':[[60,'Book now if you are going for Hampi Utsav']],'jaipur':[[90,'Book now if you are going for the literature festival']],'ladakh':[[90,'Book beds now if you are going for the Hemis festival'],[3,'Take it slowly: keep two full days in Leh for the altitude']],'masai-mara':[[180,'Book camps early for the July to October migration']],'cappadocia':[[30,'Book the balloon for your first morning, so you have spares']],'iceland':[[90,'Book the car, with gravel and ash cover'],[21,'Book the lagoon and any glacier walk']],'kutch':[[75,'Book the full-moon nights at the white desert']],'andaman':[[30,'Book the ferries between islands']],'agra':[[7,'Buy the Taj ticket online']],'maldives':[[4,'Fill in the arrival form']],'bangkok':[[3,'Fill in the arrival card (TDAC)']],'phuket-krabi':[[3,'Fill in the arrival card (TDAC)']],'bali':[[3,'Fill in the arrival card and pay the Bali levy']]}
FIX=[('darjeeling','Between them they close this atlas where the British Raj built its summer capital and the Himalaya refuse to be upstaged by it.','Between them stand the British Raj\'s summer capital and a Himalaya that refuses to be upstaged by it.'),('darjeeling','The place that closes this atlas is also its clearest lesson: the','Darjeeling is this atlas\'s clearest lesson: the'),('istanbul','e-Visa online in minutes (~$50)','visa needed before you fly'),('istanbul','The 7-hour nonstop + e-visa-in-minutes combination makes this the lowest-friction "abroad" in Vol. I for Indian travellers. ','The flight is a 7-hour nonstop. '),('istanbul','seven hours from home, visa-in-minutes, and priced kindly','seven hours from home, and priced kindly'),('istanbul','e-Visa + insurance × 2','Visa + insurance × 2'),('bangkok','visa-free for Indians (60 days)','visa-free for Indians (30 days)'),('phuket-krabi','visa-free (60 days)','visa-free (30 days)'),('sydney','eVisitor/ETA — apply online, days','visitor visa, apply 4–6 weeks out'),('queenstown','NZ visa (apply 4–6 weeks out) + NZeTA','NZ visitor visa (apply 4–6 weeks out)'),('cairo-luxor','visa on arrival/e-visa ~US$25','e-visa before you fly'),('masai-mara','Kenya eTA ~US$32, days','Kenya eTA, plus Kenyan health cover'),('masai-mara',"Kenya's eTA replaced visas — apply online days ahead, ~US$32.","Kenya's eTA replaced visas. Apply online about two weeks ahead."),('masai-mara','Apply ~1 week out; print the approval','Apply about 2 weeks out; print the approval'),('dubai','1 AED ≈ ₹24 (pegged to USD)','1 AED ≈ ₹25 (pegged to USD)'),('new-york','US$1 ≈ ₹88 (Aug 2026)','US$1 ≈ ₹92 (Dec 2026)'),('london','£1 ≈ ₹118 (Aug 2026)','£1 ≈ ₹118 (Dec 2026)'),('hanoi-halong','e-visa US$25, ~1 week','e-visa, about a week')]
used=set()
def fix(pid,t):
    for i,(k,a,b) in enumerate(FIX):
        if k==pid and a in t: t=t.replace(a,b); used.add(i)
    t=tidy(t)
    for a,b in [(' in the place.',' here.'),(' in the place,',' here,'),(' in the place (',' here ('),(' in the place and',' here and'),('is the buy of the place','is the thing to buy here'),('described in place.','described in the Ladakh guide.'),('The last place of the World Book','The farthest of the 25 places abroad'),('the only place among the 25 places in India','the only one of the 25 places in India'),('one of two places among the 25 places in India','one of two places in India'),('The place\'s','The'),('the place\'s','the'),('smartest first place in this entire atlas','smartest first trip abroad'),('smartest first place in this atlas','smartest first trip abroad')]: t=t.replace(a,b)
    for a,b in [(' in either volume in this atlas',' in this atlas'),(' in either volume',' in this atlas'),("nature's only perfect 10 shares the volume with the Maldives","only the Maldives shares its perfect 10 for nature"),("nature’s only perfect 10 shares the volume with the Maldives","only the Maldives shares its perfect 10 for nature"),("The volume's","This atlas's"),("the volume's","this atlas's"),(' in the volume',' in this atlas'),("Vol. II's","This atlas's"),('The World Book ends here on purpose','The list ends here on purpose'),("the World Book's honeymoon place","the atlas's honeymoon place"),(' in this atlas, world book included',' in this atlas'),("One of the 25 places in India's two best hidden gems","One of the two best hidden gems in India"),('the comfortable column','the comfortable price'),('The premium column','The premium price'),('in both columns','at both prices'),('one of the most affecting place','one of the most affecting places')]: t=t.replace(a,b)
    for i,(k,a,b) in enumerate(FIX):
        if k==pid and a in t: t=t.replace(a,b); used.add(i)
    t=re.sub(r'(^|[.!?] |\*\* )the (India|abroad) list',lambda m:m.group(1)+'The '+m.group(2)+' list',t)
    return t
idx=[]; probs=[]
for line in M.split('\n'):
    pid,name,code,country,motif,pal,want,n,ideal,air,mon,note=line.split('|'); p=P[pid]; assert len(mon)==12 and set(mon)<=set('box'),pid
    n=int(n); lo,hi=map(int,ideal.split(',')); F={f[0]:f for f in p['facts']}
    bud=[s for s in p['secs'] if s[1].startswith('Budget')][0]; tab=[b for b in bud[2] if b[0]=='t'][0]; rows=[]
    for r in tab[2]:
        if 'otal' in r[0]: continue
        c=next((v for (k,a),v in ROW.items() if k==pid and r[0].startswith(a)),None)
        if not c: a,b=next((a,b) for a,b,x in RULE if re.search(x,r[0],re.I)); c=a+b
        if pid in CITY and c=='vn': c='pn'
        rows.append([fix(pid,re.sub(r' × 2\b','',r[0])).replace('  ',' '),c,money(r[1]),money(r[2])])
    fl=[r for r in rows if re.search('flight|train',r[0],re.I)][0]
    if rows.index(fl)!=0: probs.append(('flight row',pid))
    fromM=F.get('From Mumbai') or F.get('From Istanbul') or F.get('The permit') or F.get('Getting in')
    score=[b for s in p['secs'] if s[1]=='Final scorecard' for b in s[2] if b[0]=='s']; sc={b[1]:float(re.match(r'[\d.]+',b[2]).group()) for b in score if re.match(r'[\d.]+',b[2])}
    idx.append({'id':pid,'name':name,'code':code,'land':country,'art':motif,'pal':int(pal),'want':want.split(),'n':n,'ideal':[lo,hi],'air':int(air),'mon':mon,'note':note,'rows':rows,'score':sc.get('Overall',8),'by':fix(pid,fromM[1]+(', '+fromM[2] if fromM[0]!='From Mumbai' else '')) if fromM else '','fare':fix(pid,fromM[2]) if fromM else ''})
    secs=[]
    for num,title,blocks in p['secs']:
        t={'Must-see attractions':'See','Experiences':'Do','Transportation':'Get around',"Traveller's secrets":'Secrets','Food guide':'Eat','Shopping by budget':'Shop','Photography guide':'Photos','Romance guide':'For two','Weather & contingency plans':'Weather','The 25 mistakes tourists make':'Mistakes','Safety file':'Safety','Digital kit':'Phone and apps','Budget from Mumbai':'Money','Final scorecard':'Verdict'}.get(title) or ('Get around' if title.startswith('Transport') else 'Do' if title.startswith('Exper') else title)
        f=lambda x: fix(pid,x) if isinstance(x,str) else [f(y) for y in x]
        bl=[f(b) for b in blocks]
        secs.append([t,bl])
    get=lambda t: next((s[1] for s in secs if s[0]==t),[])
    plan=next((b for b in get('See')+get('Get around') if b[0]=='c' and re.search(r'(-day|ring) (itinerary|plan|circuit) that works|The route that works|ring itinerary',b[1])),None)
    days=None
    if plan:
        body=plan[2]; parts=re.split(r'\*\*(?:D(?:ay )?(\d+)(?:[–-](\d+))?)\b\s*:?',body)
        if len(parts)>6:
            days=[]; pre=parts[0].strip()
            for i in range(1,len(parts),3): 
                tx=parts[i+2]; tx=re.sub(r'^\s*:?\*\*:?\s*','',tx) if re.match(r'^\s*:?\*\*',tx) else '**'+tx.lstrip(' —:')
                days.append([parts[i]+(('–'+parts[i+1]) if parts[i+1] else ''),tx.strip()])
        if days is not None: secs=[[t,[b for b in bl if b is not plan]] for t,bl in secs]
    money_p=[b[1] for b in get('Money') if b[0]=='p']; verdict=next((b[2] for b in get('Verdict') if b[0]=='c'),'')
    secs=[s for s in secs if s[0] not in('Money','Verdict')]
    doc={'id':pid,'intro':fix(pid,p['intro']),'facts':[[fix(pid,x) for x in f] for f in p['facts'] if f[0] in('Currency',)],'days':days,'pre':(pre if days and pre else ''),'cheap':' '.join(money_p),'verdict':verdict,'scores':[[b[1],b[2].replace('/10','')] for b in score if b[1]!='Overall'],'secs':secs,'visa':VISA.get(WHO.get(pid)),'permit':PERMIT.get(pid),'bring':BRING.get(pid),'book':BOOK.get(pid,[])}
    json.dump(doc,open(OUT+'places/'+pid+'.json','w'),ensure_ascii=False,separators=(',',':'))
BY={'lakshadweep':['Fly to Kochi, then to Agatti','₹20–41k return for both flights'],'cappadocia':['Istanbul, then 1.5 h more','₹40–65k return to Istanbul, then ₹3–8k each way'],'spiti':['Shimla in, Manali out','₹7–12k return to Chandigarh, then the road']}
EXTRA={'cappadocia':['Return flights BOM–IST','pf',[80000,110000],[130000,190000]]}
LEAN={'alleppey':[18000,25000,'by train, in a homestay, without the houseboat'],'darjeeling':[32000,45000,'by train, shared jeeps and guesthouses'],'gokarna':[18000,24000,'by train, in beach huts'],'hampi':[15000,15000,'by overnight train, in a guesthouse'],'jaisalmer':[20000,26000,'by train, in a simple haveli'],'ladakh':[55000,75000,'on shared taxis, in homestays'],'manali':[22000,30000,'by overnight bus from Delhi, in village guesthouses'],'meghalaya':[35000,45000,'on shared jeeps, in village homestays'],'pondicherry':[12000,16000,'by bus from Chennai, in an ashram guesthouse'],'rishikesh':[15000,15000,'by train, in ashram rooms'],'sikkim':[45000,60000,'by train and shared jeeps'],'spiti':[40000,55000,'on state buses, in homestays'],'varanasi':[18000,18000,'by train, in a ghat guesthouse'],'varkala':[25000,32000,'by train, in a guesthouse'],'sri-lanka':[60000,90000,'by bus and train, in guesthouses']}
OFF={'goa':[[6,7,8,9],[28000,45000]],'munnar':[[6,7,8,9],[28000,48000]],'coorg':[[6,7,8,9],[28000,45000]]}
NEAR={'agra':['ranthambore','jaipur'],'alleppey':['munnar','varkala'],'amsterdam':['paris'],'bali':['singapore'],'bangkok':['phuket-krabi'],'cappadocia':['istanbul'],'darjeeling':['sikkim'],'goa':['gokarna','hampi'],'gokarna':['goa','hampi'],'hampi':['gokarna','goa'],'hanoi-halong':['bangkok'],'interlaken':['paris','rome'],'istanbul':['cappadocia'],'jaipur':['ranthambore','agra'],'jaisalmer':['udaipur','jaipur'],'ladakh':['srinagar'],'lakshadweep':['alleppey'],'london':['paris'],'maldives':['sri-lanka'],'manali':['spiti'],'munnar':['alleppey','varkala'],'paris':['amsterdam','london'],'phuket-krabi':['bangkok'],'prague':['amsterdam'],'queenstown':['sydney'],'ranthambore':['jaipur','agra'],'rome':['santorini','interlaken'],'santorini':['rome'],'sikkim':['darjeeling'],'singapore':['bali'],'spiti':['manali'],'sri-lanka':['maldives'],'srinagar':['ladakh'],'sydney':['queenstown'],'udaipur':['jaisalmer','jaipur'],'varanasi':['agra'],'varkala':['alleppey','munnar']}
ART={'ladakh':'stupa','spiti':'gompa','darjeeling':'train','cusco-machu-picchu':'terraces','sikkim':'flags','queenstown':'lake','bangkok':'wat','pondicherry':'villa','gokarna':'cove','munnar':'tea'}
FLY={'agra':'DEL','manali':'IXC','spiti':'IXC','lakshadweep':'COK','sikkim':'IXB','hampi':'HBX','meghalaya':'GAU','pondicherry':'MAA','cappadocia':'IST','santorini':'ATH'}
HIGH=['ladakh','spiti','sikkim','cusco-machu-picchu']
for i in idx:
    k=i['id']
    if k in FLY: i['fly']=FLY[k]
    if k in HIGH: i['high']=1
    if k in WHO: i['visa']=WHO[k]
    if k in BY: i['by'],i['fare']=BY[k]
    if k in EXTRA: i['rows'].insert(0,EXTRA[k])
    if k in LEAN: i['lean']=LEAN[k]
    if k in OFF: i['off']=OFF[k]
    i['by']=i['by'].replace(' · ',', '); i['fare']=i['fare'].replace(' · ',', ')
    i['near']=NEAR.get(k,[]); i['art']=ART.get(k,i['art'])
json.dump(idx,open(OUT+'index.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(idx),'places; index',os.path.getsize(OUT+'index.json'),'bytes; chapters',sum(os.path.getsize(OUT+'places/'+f) for f in os.listdir(OUT+'places')))
print('problems',probs,'| fixes not used',[FIX[i][:2] for i in range(len(FIX)) if i not in used])
print('with plans',[ (i['id'],len(json.load(open(OUT+'places/'+i['id']+'.json'))['days'] or [])) for i in idx if json.load(open(OUT+'places/'+i['id']+'.json'))['days']])
