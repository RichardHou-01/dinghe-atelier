import { readFileSync, statSync, readdirSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
process.chdir(dirname(fileURLToPath(import.meta.url)));
const read=f=>readFileSync(f,'utf8');
const catalog=JSON.parse(read('catalog.js').split('const CATALOG = ')[1].trim().replace(/;$/,''));
const assets=new Set(),pages=readdirSync('.').filter(f=>f.endsWith('.html')&&f!=='qa.html');
const canonical=new Set(), map=read('sitemap.xml');
assert.equal(catalog.length,18);
assert.equal(new Set(catalog.map(p=>p.id)).size,18);
assert.equal(pages.length,24);
assert.equal(new Set(catalog.map(p=>p.model)).size,18,'One independent styling image per style');
const config=read('config.js');
const supplier=config.match(/store1688: '([^']+)'/)[1];
assert(new URL(supplier).hostname.endsWith('.1688.com'));
assert(read('collections.html').includes('data-mode="model"'));
for (const cat of ['chains','tennis','pendants'])assert.equal(catalog.filter(p=>p.cat===cat).length,6);
for (const p of catalog){
 assets.add(p.model);
 assets.add('assets/on-model/thumbs/'+p.id+'.webp');
 assert(p.colors.includes(p.modelFinish));
 assert(read('style-'+p.id+'.html').includes(p.model));
 assert.deepEqual([...p.photos].sort(),[1,2,3]);
 assert.ok(p.sizes.length && p.colors.length && p.stone && p.name);
 for(const i of p.photos)assets.add('assets/products/'+p.id+'-'+i+'.webp');
 assets.add('assets/thumbs/'+p.id+'-'+p.photos[0]+'.webp');
 const f='style-'+p.id+'.html';
 assert(pages.includes(f)&&read(f).includes('data-id="'+p.id+'"'),p.id);
}
let links=0;
for(const f of pages){
 const html=read(f),ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
 assert(html.includes('data-1688 href="'+supplier+'"'),f);
 assert.equal(ids.length,new Set(ids).size,'Duplicate ID in '+f);
 assert.equal((html.match(/<h1[ >]/g)||[]).length,1,'Heading in '+f);
 for(const key of ['<title>','name="description"','property="og:image"','property="og:url"','rel="canonical"','application/ld+json'])assert(html.includes(key),key+' in '+f);
 const url=html.match(/<link rel="canonical" href="([^"]+)"/)[1];
 assert(map.includes('<loc>'+url+'</loc>'),url);
 canonical.add(url);
 const json=JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1]);
 assert(json['@graph'].length>=2);
 for(const m of html.matchAll(/<img\s[^>]*>/g))assert(m[0].includes('alt='),f);
 assert(!/mailto:|hello@dinghe|PLACEHOLDER|lorem ipsum/i.test(html));
 for(const match of html.matchAll(/(?:href|src|poster|srcset|data-mobile|data-compact|data-story|data-src)="([^"]+)"/g)){
  const ref=match[1];if(/^https?:/.test(ref))continue;
  if(ref.startsWith('#')){
    assert(ids.includes(ref.slice(1))||['#configure'].includes(ref),f+' '+ref);continue;
  }
  const target=ref.split(/[?#]/)[0];
  if(target.startsWith('assets/'))assets.add(target);
  else {assert.ok(statSync(target).size>0,target);links++}
 }
}
assert.equal(canonical.size,pages.length);
for(const match of read('styles.css').matchAll(/assets\/[a-z0-9.\/-]+/gi))assets.add(match[0]);
for(const name of ['hero','hero-compact','hero-mobile','motion','motion-square','macro','story','campaign','social','graphite','night','campaign-mobile']) {
 const asset='assets/films/'+name+'.mp4';assets.add(asset);
 const buf=readFileSync(asset);
 assert(buf.indexOf('moov')>0 && buf.indexOf('moov')<buf.indexOf('mdat'),name);
 if(name.startsWith('hero'))assert(buf.length<4000000,name+' too large');
}
for(const name of ['assets/video/light-and-form.mp4','assets/video/lionhead-poster.webp','assets/video/cut.mp4'])assets.add(name);
assets.add('assets/tennis/motion-square.webp');
for(const name of assets)assert.ok(statSync(name).size>0,name);
console.log('Verified '+pages.length+' pages, '+links+' local references, 18 products, 54 original photos, 18 dedicated on-model images, '+assets.size+' media paths, structured data and sitemap.');
const contact=read('contact.html');
assert(contact.includes('data-keyword')&&contact.includes('data-company'));
for(const key of ['keyword','company']) {
 const value=config.match(new RegExp(key+": '([^']+)'"))[1];
 assert(contact.includes('>'+value+'<'));
}
const crypto=await import('node:crypto');
const digest=file=>crypto.createHash('sha256').update(readFileSync(file)).digest('hex');
const thumbs=catalog.map(p=>'assets/on-model/thumbs/'+p.id+'.webp');
for(const list of [catalog.map(p=>p.model),thumbs]){
 assert.equal(new Set(list.map(digest)).size,catalog.length,'Duplicated styling photo');
}
for(const f of pages){
 const html=read(f);
 assert(!html.includes('<span>View details</span>'),'Keep the bottom of each styling image visible');
 assert(html.includes('href="collections.html?view=model">On model</a>'));
}
console.log('Verified 18 distinct full images and thumbnails, the direct on-model navigation and both supplier copy labels.');

for(const file of ['index.html','lookbook.html','our-story.html','style-tennis-chain-4.html']){
 const html=read(file);
 assert(!html.match(/data-open="(film|vertical|archive)"|Watch the film/i),file);
 assert(html.includes('id="reel-campaign"'),file);
 const films=html.match(/<video[^>]*data-src=[^>]*>/g).filter(t=>!t.includes('id="story-video"'));
 for(const tag of films)for(const attr of ['muted','autoplay','loop','playsinline'])assert(tag.includes(' '+attr),file+' '+attr);
 if(file==='lookbook.html')assert.equal(films.length,3);
}
for(const file of pages){
 const html=read(file);
 assert(!/class="(?:stage-tools|progress|transport|spin-control|seq-rail)"|data-video=|type="range"/.test(html),file);
 for (const [tag] of html.matchAll(/<video[^>]*>/g)){
   assert(!/\scontrols\b/.test(tag),file);
   assert(tag.includes('disablepictureinpicture') && tag.includes('disableremoteplayback'),file);
 }
 assert(html.includes('id="motion-preference"'),file);
}
for(const n of ['hero','hero-compact','hero-mobile','campaign','social','night','graphite','motion','motion-square','story','macro']){
 const file='assets/films/'+n+'.webp';
 assert(readFileSync(file).indexOf('WEBP')===8 && statSync(file).size<140000,file);
}
assert(!/wireTransport|icon\('play'\)|data-video=|type="range"/.test(read('app.js')));
assert(read('app.js').includes('assets/films/graphite.mp4'));
console.log('Verified silent and inline film markup, no overlaid player controls, motion preferences and still fallbacks.');
