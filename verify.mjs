import { readFileSync,statSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
process.chdir(dirname(fileURLToPath(import.meta.url)));
const catalog=JSON.parse(readFileSync('catalog.js','utf8').split('const CATALOG = ')[1].trim().replace(/;$/, '').replace(/,\s*\]$/, ']'));
const assets=new Set();
assert.equal(catalog.length,18);
assert.equal(new Set(catalog.map(p=>p.id)).size,18);
for(const category of ['chains','tennis','pendants']){
  assert.equal(catalog.filter(p=>p.cat===category).length,6);
}
for (const p of catalog) {
  assert.deepEqual([...p.photos].sort(),[1,2,3]);
  assert.ok(p.sizes.length && p.colors.length && p.stone && p.name);
  for(const k of p.photos)assets.add('assets/products/'+p.id+'-'+k+'.webp');
  assets.add('assets/thumbs/'+p.id+'-'+p.photos[0]+'.webp');
}
for(const src of ['index.html','styles.css']){
  for(const match of readFileSync(src,'utf8').matchAll(/assets\/[a-z0-9.\/-]+/gi))assets.add(match[0]);
}
for(const name of assets)assert.ok(statSync(name).size>0,name);
console.log('18 styles, 54 gallery photos and '+assets.size+' asset references verified.');
