import re, json, html, urllib.request, sys
BOOKS = {
 "pride-and-prejudice":"jane-austen/pride-and-prejudice",
 "jane-eyre":"charlotte-bronte/jane-eyre",
 "wuthering-heights":"emily-bronte/wuthering-heights",
 "the-picture-of-dorian-gray":"oscar-wilde/the-picture-of-dorian-gray",
 "frankenstein":"mary-shelley/frankenstein",
 "the-great-gatsby":"f-scott-fitzgerald/the-great-gatsby",
 "the-awakening":"kate-chopin/the-awakening",
 "mrs-dalloway":"virginia-woolf/mrs-dalloway",
}
NEW = {
 "little-women":"louisa-may-alcott/little-women",
 "persuasion":"jane-austen/persuasion",
 "emma":"jane-austen/emma",
 "sense-and-sensibility":"jane-austen/sense-and-sensibility",
 "the-age-of-innocence":"edith-wharton/the-age-of-innocence",
 "the-house-of-mirth":"edith-wharton/the-house-of-mirth",
 "anne-of-green-gables":"l-m-montgomery/anne-of-green-gables",
 "the-secret-garden":"frances-hodgson-burnett/the-secret-garden",
 "dracula":"bram-stoker/dracula",
 "to-the-lighthouse":"virginia-woolf/to-the-lighthouse",
}
if len(sys.argv) > 1 and sys.argv[1] == "new": BOOKS = NEW
def clean(s):
    s=re.sub(r'<br\s*/?>',' ',s); s=re.sub(r'<[^>]+>','',s); s=html.unescape(s)
    return re.sub(r'\s+',' ',s).strip()
for slug,path in BOOKS.items():
    url=f"https://standardebooks.org/ebooks/{path}/text/single-page"
    raw=urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"Mozilla/5.0"}),timeout=60).read().decode("utf-8")
    body=raw[raw.find("<body"):]
    # split on chapter-level sections
    parts=re.split(r'<section[^>]*?data-parent="[^"]*"[^>]*>|<section[^>]*?id="(?:chapter|part)-[^"]*"[^>]*>',body)
    secs=re.finditer(r'<section[^>]*id="([^"]+)"[^>]*epub:type="([^"]*)"[^>]*>(.*?)(?=<section[^>]*id="|</body>)',body,re.S)
    chapters=[]
    for m in secs:
        sid,etype,content=m.group(1),m.group(2),m.group(3)
        if any(x in etype for x in ["titlepage","imprint","colophon","copyright","toc","halftitlepage","loi","endnotes","dedication","epigraph"]) and "chapter" not in etype: continue
        paras=[clean(p) for p in re.findall(r'<p[^>]*>(.*?)</p>',content,re.S)]
        paras=[p for p in paras if p]
        if len(paras)<2: continue
        h=re.search(r'<h[2-6][^>]*>(.*?)</h[2-6]>',content,re.S)
        title=clean(h.group(1)) if h else sid.replace('-',' ').title()
        title=title or sid.replace('-',' ').title()
        chapters.append({"id":sid,"title":title[:80],"paragraphs":paras})
    json.dump({"slug":slug,"chapters":chapters},open(f"public/texts/{slug}.json","w"))
    print(slug,len(chapters),sum(len(c['paragraphs']) for c in chapters), chapters[0]['title'] if chapters else '-', '|', chapters[0]['paragraphs'][0][:70] if chapters else '')
