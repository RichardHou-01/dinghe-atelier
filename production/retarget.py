"""Rebuild metadata and retarget all product and WeChat links in the buyer PDF. Run at the project root."""
from pathlib import Path
import os,sys,re,runpy
from urllib.parse import urlsplit
import fitz
if len(sys.argv)!=2:sys.exit("Usage: python3 production/retarget.py https://YOUR-SITE/")
url=sys.argv[1].strip().rstrip('/')+'/'
u=urlsplit(url)
if u.scheme!='https' or not u.hostname or u.username or u.password or u.query or u.fragment or not re.fullmatch(r'https://[\w.\-/:]+',url,re.ASCII):
    sys.exit('Provide an HTTPS website root, including the deployment subpath if needed.')
os.environ['PUBLIC_URL']=url
root=Path(os.environ.get('OUTPUT','dist' if Path('dist/catalog.js').is_file() else '.'))
contact=re.search(r"wechat:\s*'(.*?)'",(root/'config.js').read_text())[1]
if not re.fullmatch(r'[a-zA-Z0-9_-]{1,20}',contact):sys.exit('Check the WeChat ID in config.js.')
runpy.run_path(str(Path(__file__).with_name('build.py')))
path=root/'assets/Dinghe-Wholesale.pdf'
tmp=path.with_suffix('.temp.pdf')
doc=fitz.open(path)
names=set()
for page in doc:
    for link in page.get_links():
        dest=link.get('uri','').rsplit('/',1)[-1]
        if dest.startswith('style-') and dest.endswith('.html'):
            if not (root/dest).is_file():raise ValueError(dest+' has no matching product page')
            names.add(dest)
            link['uri']=url+dest
            page.update_link(link)
        elif dest=='contact.html':
            page.delete_link(link)
    old=page.search_for('WeChat')
    if len(old)!=1:raise ValueError('Missing WeChat footer')
    area=fitz.Rect(456,750,page.rect.width-4,773)
    page.add_redact_annot(area,fill=False)
    page.apply_redactions(images=0,graphics=0)
    text='WeChat  '+contact
    size=min(11.6, (area.width-4)/fitz.get_text_length(text,fontname='hebo',fontsize=1))
    page.insert_text((459,765.4),text,fontname='hebo',fontsize=size,color=(.10,.10,.10))
    page.insert_link({'kind':fitz.LINK_URI,'from':area,'uri':url+'contact.html'})
doc.save(str(tmp),garbage=4,clean=True,deflate=True);doc.close()
with fitz.open(tmp) as f:
    targets=[l.get('uri','') for p in f for l in p.get_links()]
    assert len(targets)==21 and len(names)==18 and targets.count(url+'contact.html')==3
    assert all(x.startswith(url) and (root/x.rsplit('/',1)[-1]).exists() for x in targets)
    assert all(contact in p.get_text() for p in f)
tmp.replace(path)
print('Rebuilt pages and 21 PDF links for '+url)
