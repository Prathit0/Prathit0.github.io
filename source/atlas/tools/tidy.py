import re
SEC={'01':'Must-see','02':'Do','03':'Getting around','04':'Secrets','05':'Food','06':'Shopping','07':'Photos','08':'For two','09':'Weather','10':'Mistakes','11':'Safety','12':'Phone','13':'Money'}
def tidy(t):
    r=lambda a,b: None
    s=t
    s=re.sub(r"\s*\((?:next|previous) chapter\)","",s); s=re.sub(r"\s*\([WI]-\d\d(, [^)]*)?\)",lambda m: f" ({m.group(1)[2:]})" if m.group(1) else "",s); s=re.sub(r"\b[WI]-\d\d \(([^)]*)\)",r"\1",s); s=re.sub(r"\b[WI]-\d\d\b","",s)
    s=re.sub(r"(?i)\bsee §§? ?(\d\d)",lambda m: ("See " if m.group(0)[0]=='S' else "see ")+'“'+SEC.get(m.group(1),'')+'”',s); s=re.sub(r"§ ?(\d\d)",lambda m:'“'+SEC.get(m.group(1),'')+'”',s)
    s=re.sub(r"\bVol\. I's Europe\b","the Europe guides",s); s=re.sub(r"\bVol\. I Europe\b","Europe",s)
    s=re.sub(r"\b([Tt]he .{0,40}?)chapter in Vol\. II\b",r"\1of the 25 places in India",s) if False else s
    s=re.sub(r"\bin (?:all of )?Vol\. II\b","among the 25 places in India",s); s=re.sub(r"\bof Vol\. II\b","of the 25 places in India",s); s=re.sub(r"\bVol\. II's\b","the India list's",s); s=re.sub(r"\bVol\. II\b","the India list",s)
    s=re.sub(r"\bin (?:all of )?Vol\. I\b","among the 25 places abroad",s); s=re.sub(r"\bof Vol\. I\b","of the 25 places abroad",s); s=re.sub(r"\bVol\. I's\b","the abroad list's",s); s=re.sub(r"\bVol\. I\b","the abroad list",s)
    s=re.sub(r"\bin this chapter and possibly this volume\b","here, and possibly in all 50 places",s); s=re.sub(r"\b(?:in|of) this chapter\b","here",s); s=re.sub(r"\bThis chapter\b","This guide",s); s=re.sub(r"\bthis chapter\b","this guide",s)
    s=re.sub(r"\b(?:in|of) this (?:volume|entire book|book)\b","in this atlas",s); s=re.sub(r"\bthis (?:volume|entire book|book)\b","this atlas",s)
    s=re.sub(r"\bin the book\b","in this atlas",s)
    s=re.sub(r"\bother chapter's\b","other place's",s); s=re.sub(r"\bother chapter\b","other place",s); s=re.sub(r"\bchapters\b","places",s); s=re.sub(r"\bchapter\b","place",s)
    s=re.sub(r"\s+([,.;)])",r"\1",s); return re.sub(r"\s{2,}"," ",s).strip()
if __name__=='__main__':
    import json
    P=json.load(open('/tmp/atlas/raw.json')); seen=0
    def walk(x):
        global seen
        if isinstance(x,str):
            y=tidy(x)
            if y!=re.sub(r"\s{2,}"," ",x).strip() and re.search(r"chapter|Vol\.|volume|book\b|§",x):
                seen+=1
                m=re.search(r"chapter|Vol\.|volume|this book|the book|this entire book|§",x); 
                if seen%4==0 and m: print('•',x[max(0,m.start()-50):m.end()+45],'\n   →',y[max(0,m.start()-50):m.end()+60])
        elif isinstance(x,list): [walk(z) for z in x]
        elif isinstance(x,dict): [walk(z) for z in x.values()]
    walk(P); print(seen,'changed')
