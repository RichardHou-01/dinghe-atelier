"""Rebuild the English static pages. Run python3 production/build.py from the repository root."""
from pathlib import Path
import json,re,html,os
from urllib.parse import urlparse
base=Path(os.environ.get("OUTPUT","dist" if Path("dist/catalog.js").is_file() else "."))
origin=os.environ.get("PUBLIC_URL","https://richardhou-01.github.io/dinghe-atelier/").rstrip('/')+'/'
src=Path(__file__).resolve().parent
product=json.loads((base/'catalog.js').read_text().split('const CATALOG = ')[1].strip().rstrip(';'))
hero=product[0]
wechat=re.search(r"wechat:\s*'(.*?)'",(base/'config.js').read_text())[1]
esc=html.escape
config=(base/'config.js').read_text()
keyword=esc(re.search(r"keyword:\s*'(.*?)'",config)[1])
company=esc(re.search(r"company:\s*'(.*?)'",config)[1])
store=re.search(r"store1688:\s*'(.*?)'",config)[1]
assert re.fullmatch(r'https://(?:[\w-]+\.)*1688\.com/[\w./-]+',store), 'Check the supplier link in config.js'
# A high-contrast, self-contained QR code for desktop visitors.
from reportlab.graphics.barcode.qrencoder import QRCode, QRErrorCorrectLevel
q=QRCode(None,QRErrorCorrectLevel.M)
q.addData(store)
q.make()
w=len(q.modules)+8
cells=''.join(f'M{x+4} {y+4}h1v1h-1z' for y,row in enumerate(q.modules) for x,dark in enumerate(row) if dark)
(base/'assets'/'supplier-1688.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {w}" shape-rendering="crispEdges"><path fill="white" d="M0 0h{w}v{w}H0z"/><path fill="black" d="{cells}"/></svg>\n')
storeLink=f'<a data-1688 href="{esc(store)}" target="_blank" rel="noopener noreferrer">Dinghe on 1688</a>'
cats={'tennis':'Tennis','chains':'Cuban Links','pendants':'Pendants'}
def link(p):return 'style-'+p['id']+'.html'
def photo(p):
 if p['id']=='tennis-chain-4':return 'assets/tennis/dark-2.webp'
 return 'assets/products/'+p['id']+'-'+str(p['photos'][0])+'.webp'
def thumb(p):
 return ('assets/editorial/silk.webp' if p==hero else photo(p).replace('products/','thumbs/'))
def icon(name):return '<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
icons=(src/'icons.svg').read_text()
logo='<a class="mark" href="index.html" aria-label="Dinghe Jewelry home">DINGHE</a>'
actions=f'''<button class="ic desktop-search" data-open="search" aria-label="Search styles">{icon("search")}</button>
<button class="ic saved-button" data-open="saved" aria-label="Saved styles">{icon("save")}<span class="saved-badge" hidden></span></button>
<button class="quote-nav" data-open="quote">Inquire<span class="long"> now</span><span data-count></span></button>'''
nav=f'''<header id="header"><div class="bar">
<nav class="links" aria-label="Main">
<div class="collection-nav"><a href="collections.html">Collections</a><button class="nav-toggle ic" aria-label="Show collections" aria-controls="categories" aria-expanded="false">{icon('down')}</button></div>
<a href="lookbook.html">Lookbook</a><a href="our-story.html">Our Story</a></nav>
<div class="mobile-actions"><button class="ic" data-open="menu" aria-label="Open menu">{icon("menu")}</button><button class="ic" data-open="search" aria-label="Search styles">{icon("search")}</button></div>
{logo}<div class="actions"><a class="trade-nav" href="wholesale.html">Wholesale</a>{actions}</div></div>
<div id="categories" hidden><div class="nav-panel">
<a href="collections.html#tennis"><img src="assets/editorial/silk.webp" loading="lazy" alt="">Tennis</a>
<a href="collections.html#chains"><img src="assets/campaign/chains.webp" loading="lazy" alt="">Cuban Links</a>
<a href="collections.html#pendants"><img src="assets/campaign/pendants.webp" loading="lazy" alt="">Pendants</a>
<div><a class="under" href="collections.html">All 18 styles</a><a class="under" href="collections.html?view=model">On model</a><a class="under" href="style-tennis-chain-4.html">Tennis Chain 4</a><a class="under" href="assets/Dinghe-Wholesale.pdf" download>Catalog {icon('download')}</a></div>
</div></div></header>'''
def copyId():
 return f'''<button class="copy-id" data-wechat aria-label="Copy WeChat ID {wechat}">{icon('chat')} WeChat <b data-id>{wechat}</b>{icon('copy')}</button>'''
foot=f'''<footer><div class="foot-top"><div>{logo}<p>Panyu, Guangzhou, China</p></div>
<div><p class="kicker">Explore</p><a href="collections.html">Collections</a><a href="lookbook.html">Lookbook</a><a href="our-story.html">Our Story</a></div>
<div><p class="kicker">For buyers</p><a href="wholesale.html">Wholesale &amp; Customization</a><button data-open="saved">Saved styles</button><button data-open="quote">Inquiry list<span data-count></span></button><a href="assets/Dinghe-Wholesale.pdf" download>Wholesale catalog {icon("download")}</a></div>
<div><p class="kicker">Get in touch</p><a href="contact.html">Contact</a>{copyId()}{storeLink}</div></div>
<div class="foot-bottom"><span>© <span id="year">2026</span> Dinghe Jewelry</span><span>Model imagery and films use AI styling references and 3D renders.</span><a href="#home">Back to top</a></div></footer>
<dialog id="panel" aria-labelledby="panel-title"><div class="close-track"><button class="ic close" data-close aria-label="Close">{icon('cross')}</button></div><div class="panel-body"></div></dialog>
<div id="notice" role="status" aria-live="polite"></div>'''
def inquiry(title='Start an inquiry',kind=''):
 return f'<button class="btn dark" data-open="quote" data-kind="{kind}">{title}</button>'
def toggle(vid,what):
 return f'<button class="ic toggle" data-video="{vid}" aria-label="Play {what}" data-label="{what}">{icon("play")}</button>'
def clip(name,label):
 mobileClip=' data-mobile="assets/films/motion-square.mp4" data-compact="assets/films/motion-square.mp4"' if name=='motion' else ''
 return f'''<div class="clip"><video id="{name}"{mobileClip} autoplay muted loop playsinline webkit-playsinline preload="none" data-src="assets/films/{name}.mp4" poster="assets/tennis/{name}.webp" aria-label="{label}"></video>{toggle(name,'3D animation')}</div>'''
opening=f'''<section class="stage" aria-label="The signature collection">
<div class="visual"><picture><source media="(max-width: 700px) and (max-aspect-ratio: 2/5)" srcset="assets/editorial/portrait.webp"><source media="(max-width: 700px) and (orientation: portrait)" srcset="assets/editorial/compact.webp"><img fetchpriority="high" width="1672" height="941" src="assets/editorial/graphite.webp" alt="A braided model wearing the tennis chain against graphite light"></picture>
<video id="hero" autoplay muted loop playsinline webkit-playsinline preload="auto" fetchpriority="high" data-src="assets/films/hero.mp4?v=6" data-mobile="assets/films/hero-mobile.mp4?v=6" data-compact="assets/films/hero-compact.mp4?v=6" aria-label="Tennis Chain 4 in graphite light, a close-up of the settings and a tailored look">
<source type="video/mp4" src="assets/films/hero-mobile.mp4?v=6" media="(max-width: 700px) and (max-aspect-ratio: 2/5) and (prefers-reduced-motion: no-preference)">
<source type="video/mp4" src="assets/films/hero-compact.mp4?v=6" media="(max-width: 700px) and (orientation: portrait) and (prefers-reduced-motion: no-preference)">
<source type="video/mp4" src="assets/films/hero.mp4?v=6" media="(prefers-reduced-motion: no-preference)"></video><img class="film-backup" hidden alt="" data-wide="assets/films/hero.webp" data-small="assets/films/hero-compact.webp"></div>
<div class="intro"><p class="kicker">The Signature Collection</p><h1>BUILT TO<br> <em>SHINE.</em></h1><p class="lead">Designed to be seen. Made to stand apart.</p>
<div class="hero-actions"><a href="#collections" class="btn line">Explore collections</a><a class="under" href="#campaign">Campaign · 36s</a></div></div>
<div class="stage-tools">{toggle("hero","campaign loop")}<div class="progress" role="group" aria-label="Campaign scenes">
<button data-seek="0" aria-label="Braids in graphite light"><i></i></button><button data-seek="1" aria-label="Chain detail"><i></i></button><button data-seek="2" aria-label="Tailoring in concrete light"><i></i></button></div></div>
<a class="scroll" href="#lookbook" aria-label="Scroll to lookbook">{icon('down')}</a>
<a class="feature" href="style-tennis-chain-4.html"><span>Tennis Chain 4</span><span class="round">{icon('plus')}</span></a>
</section>'''

def reel(name):
 file,poster,title,seconds,label,headline,copy,cta,dest={
   'campaign':('films/campaign.mp4?v=6','editorial/graphite.webp','Built to Shine',36,'Campaign film','Tennis Chain <em>4</em>','A single row of 4 mm stones, worn close to the neck or below the collar.','Explore Tennis Chain 4','style-tennis-chain-4.html'),
   'vertical':('films/social.mp4?v=6','editorial/portrait.webp','Tennis Chain 4 on model',21,'On model','Silver to <em>gold.</em>','A black tee in daylight. An open collar after dark. See the same cut in two finishes.','Compare finishes','style-tennis-chain-4.html?finish=Gold&amp;view=model'),
   'archive':('video/light-and-form.mp4','video/lionhead-poster.webp','Light and Form',15,'From the archive','Light &amp; <em>Form.</em>','Sculpted details catch the light as the angle changes.','Explore pendants','collections.html#pendants')
 }[name]
 vid='reel-'+name
 return f'''<section class="edition {name}" id="{name}" aria-label="{title}">
 <figure class="screen"><video id="{vid}" data-src="assets/{file}" poster="assets/{poster}" aria-label="{title}, {seconds} second film with instrumental music" muted autoplay playsinline webkit-playsinline loop preload="none"></video>
 <div class="transport">{toggle(vid,title)}<span class="elapsed">0:00</span><input type="range" step="0.05" min="0" max="{seconds}" value="0" aria-label="Seek through {title}"><span class="duration">0:{seconds}</span>
 <button class="ic volume" type="button" aria-label="Unmute {title}" aria-pressed="false">{icon('silent')}</button><button type="button" class="ic enlarge" aria-label="Full screen">{icon('expand')}</button></div></figure>
 <div class="film-copy"><p class="kicker">{label} · {seconds}s</p><h2>{headline}</h2><p>{copy}</p><a href="{dest}" class="under">{cta}</a></div></section>'''
def pair(front=False):
 return f'''<section id="lookbook" class="pair"><div class="twins">
<a href="style-bubble-king-22.html?view=model"><img src="assets/on-model/bubble-king-22.webp" width="1122" height="1402" loading="{'lazy' if front else 'eager'}" alt="Bubble King 22 in a gold finish, styled with a black tank in amber light"><span>Cuban Links {icon("plus")}</span></a>
<a href="style-tennis-chain-4.html?view=model"><img src="assets/editorial/tailoring.webp" width="1122" height="1402" loading="{'lazy' if front else 'eager'}" alt="A single row of stones at the open collar of a black jacket"><span>Tennis Chain 4 {icon("plus")}</span></a>
</div><div class="caption reveal"><p class="kicker">The art of self-expression</p><h2>Two Worlds. <em>One Attitude.</em></h2>{'<a class="under" href="lookbook.html">Explore the lookbook</a>' if front else ''}</div></section>'''
spot=f'''<section class="spot"><div class="silk"><img loading="lazy" alt="Single row of round stones on black silk" width="1672" height="941" src="assets/editorial/silk.webp"></div>
<div class="reveal"><p class="kicker">The signature piece</p><h2>Tennis Chain <em>4</em></h2><p>One line of 4 mm cubic zirconia. Four lengths, two finishes.</p><a href="style-tennis-chain-4.html" class="under">Discover the chain</a></div></section>'''
def cards(ps):
 return ''.join(f'''<article class="card" data-cat="{p['cat']}">
<a class="media" href="{link(p)}" aria-label="View {p['name']}" data-hover="{p['id']}"><img data-still="{thumb(p)}" src="{thumb(p)}" width="512" height="512" alt="{p['name']}, {p['spec']}" loading="lazy"></a>
<button class="ic save-card" data-save="{p['id']}" aria-label="Save {p['name']}" aria-pressed="false">{icon('save')}</button>
<div class="p-title"><h3><a href="{link(p)}">{p['name']}</a></h3><button class="ic" data-piece="{p['id']}" aria-label="Quick view {p['name']}">{icon('plus')}</button></div>
<div class="p-caption"><span>{p['spec']}</span><span class="dots" aria-hidden="true">{''.join('<i class="swatch '+c+'"></i>' for c in p['colors'])}</span></div>
</article>''' for p in ps)
def grid(front=False):
 tag='h2' if front else 'h1'
 return f'''<section class="wrap paper collections" id="collections"><div class="section-top"><div><p class="kicker">Wholesale jewelry</p><{tag}>The <em>Collections</em></{tag}></div>
<a class="under download" href="assets/Dinghe-Wholesale.pdf" download>{icon("download")} Download catalog <span>PDF</span></a></div>
<div class="filters"><div role="group" aria-label="Filter styles"><button data-filter="all" aria-pressed="true">All styles</button><button data-filter="tennis" aria-pressed="false">Tennis</button><button data-filter="chains" aria-pressed="false">Cuban Links</button><button data-filter="pendants" aria-pressed="false">Pendants</button></div>
<div class="view-controls"><span id="count" aria-live="polite">18 styles</span>
<div class="view-switch" role="group" aria-label="Collection photography"><button data-mode="product" aria-pressed="true">Product</button><button data-mode="model" aria-pressed="false">On model</button></div></div></div>
<div id="grid" data-front="{int(front)}">{cards(product)}</div><div class="more"><a class="btn outline" id="more" href="collections.html">View all 18 styles</a></div>
</section>'''
def contact(simple=False):
 return f'''<section id="contact" class="contact paper"><div class="reveal"><p class="kicker">Global business partnerships</p><h2>Let’s Create Something <em>Exceptional.</em></h2>
<p>Wholesale. Customization. Brand partnerships.</p>{inquiry()}<div>{copyId()}</div>
{'<a class="under" href="wholesale.html">Wholesale &amp; customization</a>' if not simple else ''}</div></section>'''
stone=f'''<section id="craft" class="craft"><div class="stone-view">
<video id="cut" autoplay muted playsinline webkit-playsinline loop preload="none" data-src="assets/video/cut.mp4" poster="assets/video/cut.webp" aria-label="3D study of a faceted stone"></video>
<div class="spin-control">{toggle('cut','rotation')}<label for="rotation">Rotate stone</label><input type="range" id="rotation" min="0" max="191" step="1" value="0" aria-label="Rotate stone"></div></div>
<div class="story reveal"><p class="kicker">Our Story</p><h2>Light in <em>motion.</em></h2><p>In Panyu, Guangzhou, we work with two very different surfaces. On a Cuban link, rows of stones follow the curve of the metal. In a tennis chain, a single line follows the person wearing it.</p><a class="under" href="our-story.html">Inside Dinghe</a></div></section>'''
def lead(eyebrow,title,txt=''):
 return f'<section class="copy-head"><p class="kicker">{eyebrow}</p><h1>{title}</h1>'+('<p>'+txt+'</p>' if txt else '')+'</section>'
look=lead('Dinghe Jewelry','The <em>Lookbook</em>')+reel('campaign')+pair()+reel('vertical')+f'''
<div class="wide-look"><img src="assets/editorial/night.webp" alt="Gold-finish tennis chain against city lights" loading="lazy" width="1672" height="941"><div><p class="kicker">After dark</p><h2>Gold in the <em>city.</em></h2><a class="under" href="style-tennis-chain-4.html?finish=Gold&amp;view=model">Explore the gold finish</a></div></div>
<section class="twins secondary"><a href="style-lionhead-xl.html?view=model"><img src="assets/on-model/lionhead-xl.webp" alt="Lionhead XL styled with a black jacket" loading="lazy"><span>Lionhead XL {icon('plus')}</span></a>
<a href="style-tennis-classic.html?view=model"><img src="assets/editorial/wrist.webp" alt="Tennis bracelet at a jacket cuff" loading="lazy"><span>Tennis Classic {icon('plus')}</span></a></section>
<div class="look-action"><a class="under" href="collections.html?view=model">View all 18 styles on model</a></div>
'''+reel('archive')
story=lead('Our Story','Dinghe <em>Jewelry</em>','From Panyu, Guangzhou. Jewelry for a shirt collar, a black tee, or a bare wrist.')+reel('campaign')+stone.replace('<a class="under" href="our-story.html">Inside Dinghe</a>','<a class="under" href="lookbook.html#archive">Light &amp; Form</a>')+'''<section class="copy-head paper"><p class="kicker">For brands and retailers</p><h2>From one piece to a collection.</h2><p>Start with the silhouette, then choose the finish and length. Send your selection to our team for a wholesale quote, or share your own design brief.</p><a href="wholesale.html" class="under">Wholesale &amp; Customization</a></section>'''
faq=[('Can I mix styles in one inquiry?','Yes. Add each finish and length separately. Choose a quantity for each, then copy the combined list into WeChat. Ask us to confirm minimum quantities by style.'),('How can I request samples?','Choose “Sample request” in your inquiry. Include your destination and the pieces you want to review so we can check sample costs and availability.'),('What do the finish names mean?','Silver, gold and rose gold describe the plated color. Ask for the base metal and plating specifications for each item before ordering.'),('Can I share a custom design?','Select “Custom development” and list dimensions, stones, finish, branding and target quantities. Attach your sketch or reference photos in WeChat so we can assess the design.'),('When can I expect delivery?','Include the destination country, postal code and target arrival date in your request. We’ll check production and shipping options for your selected pieces.')]
trade=f'''<section class="trade wrap paper"><div><p class="kicker">Buyer services</p><h1>Wholesale &amp; <em>Customization</em></h1><p>Build an assortment from our catalog or bring a design of your own. Share your quantities and destination to discuss pricing, minimums and samples.</p>{inquiry("Request a quote",'Wholesale pricing')}<div><a href="assets/Dinghe-Wholesale.pdf" class="under" download>{icon("download")} Download catalog</a></div></div>
<div class="faq">{''.join('<details'+(' open' if i==0 else '')+'><summary>'+q+'</summary><p>'+ans+'</p></details>' for i,(q,ans) in enumerate(faq))}</div></section>
<section class="craft brief"><img src="assets/editorial/lion.webp" width="1122" height="1402" alt="Sculpted lion pendant on a pavé bail" loading="lazy">
<div class="story"><p class="kicker">Private label · OEM / ODM inquiries</p><h2>Your <em>design.</em></h2><p>Tell us which details matter to your brand, from the profile of a link to the way a pendant hangs. Include any packaging or logo requirements.</p>{inquiry("Discuss a custom piece","Custom development")}</div></section>'''
contactpage=lead('Contact','Talk to <em>Dinghe.</em>','For pricing, samples or a custom design, reach our team in Panyu, Guangzhou on WeChat.')+f'''<div class="direct">{copyId()}<p>Copy the ID and search for it in WeChat. Once connected, send your inquiry and any reference photos.</p>{inquiry('Start an inquiry')}<a class="under" href="collections.html">Browse the collections</a></div>'''
contactpage+=f'''<section class="supplier" id="supplier"><a href="{store}" target="_blank" rel="noopener noreferrer"><img width="148" height="148" src="assets/supplier-1688.svg" alt="Scan to open Dinghe on 1688"></a>
<div><h2>{storeLink}</h2><p>Scan the code in the 1688 app or open the store link. If the app does not open, search for the words below and select a product to visit our store.</p>
<button class="supplier-copy" data-keyword aria-label="Copy 1688 search terms"><span lang="zh-Hans">{keyword}</span>{icon("copy")}<small>Copy search terms</small></button>
<p class="supplier-name">Supplier</p><button class="supplier-copy" data-company aria-label="Copy company name for 1688"><span lang="zh-Hans">{company}</span>{icon("copy")}</button></div></section>'''
def profile(p):
 related=[q for q in product if q['cat']==p['cat'] and q!=p][:3]
 name=p['name']
 visual=f'''<section class="motion-intro">{clip("motion","Silver-finish tennis chain in motion, 3D rendering")}<div><p class="kicker">On the neck</p><h2>A matter of <em>length.</em></h2>
 <p>Use a chain you already wear as a reference. Lay it flat, measure it from end to end, then choose the closest length.</p>
 <dl class="size-guide">{''.join(f'<div><dt>{i}″</dt><dd>{i*2.54:.1f} cm</dd></div>' for i in (16,18,20,22))}</dl><a class="under" href="#configure">Choose a length</a></div></section>
 <section class="sequence" aria-label="The setting process in 3D"><div class="sequence-pin">
 <video id="story-video" muted playsinline preload="none" data-story="assets/films/story.mp4" poster="assets/tennis/story.webp" aria-label="A 3D illustration of a stone settling into a four-prong mount, followed by a row of settings and two finishes."></video>
 <div class="sequence-title"><p class="kicker">The setting · 3D study</p><h2 id="chapter">A single stone.</h2></div>
 <div class="seq-rail"><button id="story-play" class="ic" aria-label="Play setting study">{icon("play")}</button><input type="range" id="story-scrub" min="0" max="287" value="0" aria-label="Scrub through setting study"><span id="story-time">00 / 12</span></div>
 </div></section>
 <section class="motion-intro reverse"><div><p class="kicker">Under magnification</p><h2>Four <em>prongs.</em></h2><p>Small points of metal hold each round stone. Seen from the side, the space between settings lets the chain bend.</p><a class="under" href="#campaign">Campaign · 36s</a></div>{clip("macro","A close view of the four-prong setting, 3D rendering")}</section>
 {reel("campaign")}''' if p==hero else ''
 return f'''<div class="product-page paper"><nav class="crumb" aria-label="Breadcrumb"><a href="collections.html">Collections</a><span>/</span><a href="collections.html#{p["cat"]}">{cats[p["cat"]]}</a><span>/</span>{name}</nav>
 <section class="piece" id="product" data-id="{p["id"]}"><div class="still-pair"><img width="960" height="960" src="{photo(p)}" alt="{name}, {p["spec"]}"><noscript><img src="{p['model']}" alt="{name} on model, AI styling reference"></noscript></div><div class="detail"><h1>{name}</h1><p>{p["desc"]}</p><p>{p["spec"]} · {p["stone"]}</p><p>Finishes: {', '.join(p['colors'])}</p><p>{' / '.join(p['sizes'])}</p><a class="under" href="contact.html">Contact us for a quote</a></div></section></div>
 {visual}<section class="wrap related paper"><p class="kicker">In the collection</p><h2>Related <em>pieces</em></h2><div class="more-grid">{cards(related)}</div></section>'''
pages=[]
def render(page,title,description,body,image="assets/editorial/social.jpg",schema=None):
 file=page or 'index.html'
 home=not page
 pages.append(origin+page)
 styles='home' if home else 'inner'
 if page=='collections.html' or page=='wholesale.html' or page.startswith('style-'):styles+=' light'
 if schema is None:schema={"@type":"WebPage","name":title,"url":origin+page,"description":description}
 entries=[{"@type":"Organization","name":"Dinghe Jewelry","url":origin,"logo":origin+"assets/mark.svg"},schema]
 if home:entries+=[{"@type":"VideoObject","name":"Dinghe | Built to Shine.","description":"A study of Tennis Chain 4 in silver and gold finishes, from the setting to the neckline.","thumbnailUrl":origin+image,"uploadDate":"2026-12-12T18:00:00+08:00","duration":"PT36S","contentUrl":origin+"assets/films/campaign.mp4"}]
 ld=json.dumps({"@context":"https://schema.org","@graph":entries},ensure_ascii=False).replace("</","<\\/")
 meta=f'''<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#101011">
<title>{esc(title)}</title>
<meta name="description" content="{esc(description)}">
<link rel="canonical" href="{origin+page}">
<meta property="og:site_name" content="Dinghe Jewelry">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(description)}">
<meta property="og:image" content="{origin+image}">
<meta property="og:url" content="{origin+page}">
<meta property="og:type" content="{'product' if page.startswith('style-') else 'website'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/mark.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/serif.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="styles.css?v=6">
<script type="application/ld+json">{ld}</script>
<script src="config.js?v=4" defer></script><script src="catalog.js?v=4" defer></script><script src="app.js?v=6" defer></script>
</head><body class="{styles}" id="home">{icons}<a class="skip" href="#main">Skip to content</a>{nav}
<main id="main">{body}</main>{foot}</body></html>
'''
 (base/file).write_text(meta)
render('','Dinghe Jewelry | Tennis Chains, Cuban Links & Pendants','Explore Dinghe’s signature Tennis Chain 4, Cuban links and pendants. Browse the lookbook and request wholesale pricing or custom jewelry from Panyu, Guangzhou.',opening+pair(True)+reel('campaign')+grid(True)+stone+contact(),schema={"@type":"WebSite","name":"Dinghe Jewelry","url":origin})
render('collections.html','Wholesale Jewelry Collections | Dinghe','Compare 18 tennis, Cuban link and pendant designs by finish and size. Save styles or request a combined wholesale quote.',grid()+spot,'assets/editorial/silk.webp',{'@type':'ItemList','itemListElement':[{'@type':'ListItem','position':i,'url':origin+link(p),'name':p['name']} for i,p in enumerate(product,1)]})
render('lookbook.html','Street Jewelry Lookbook & Films | Dinghe','See the scale of tennis chains, Cuban links and pavé pendants in the Dinghe lookbook. Watch the campaign or explore each piece.',look+contact(True),'assets/editorial/night.webp')
render('our-story.html','Our Story | Dinghe Jewelry, Panyu','Explore Dinghe’s approach to Cuban links and tennis jewelry, with a rotating 3D stone study and our campaign films.',story,'assets/editorial/concrete.webp')
render('wholesale.html','Wholesale & Custom Jewelry | Dinghe','Request wholesale pricing, discuss samples, or send an OEM or ODM jewelry design brief with sizing, finish, logo and packaging requirements.',trade,'assets/editorial/lion.webp')
render('contact.html','Contact Dinghe Jewelry | Wholesale Inquiries','Contact our Panyu team on WeChat for custom designs, sample requests and wholesale inquiries.',contactpage)
for p in product:
 data={'@type':'Product','name':p['name'],'sku':p['id'],'image':[origin+photo(p),origin+p['model']],'brand':{'@type':'Brand','name':'Dinghe'},'category':cats[p['cat']],'description':p['desc'],'color':p['colors'],'size':p['sizes'],'material':p['stone'],'url':origin+link(p)}
 render(link(p),p['name']+' | '+p['spec']+' | Dinghe',p['desc']+' Request wholesale pricing from Dinghe.',profile(p),photo(p),data)
(base/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('  <url><loc>'+page+'</loc></url>\n' for page in pages)+'</urlset>\n')
(base/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+origin+'sitemap.xml\n')
