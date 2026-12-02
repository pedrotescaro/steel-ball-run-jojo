// Research script: pulls Part 7 character & Stand infoboxes from JoJo's Bizarre Encyclopedia (jojowiki.com)
// Usage: node scripts/fetch-wiki.mjs <outDir>
import fs from 'node:fs';
const API = 'https://jojowiki.com/api.php';
const out = process.argv[2] || '.';
const q = async (params) => {
  const u = API + '?' + new URLSearchParams({ format: 'json', ...params });
  const r = await fetch(u, { headers: { 'User-Agent': 'sbr-archives-research/1.0' } });
  return r.json();
};
async function members(cat) {
  let res = [], cont = {};
  do {
    const d = await q({ action: 'query', list: 'categorymembers', cmtitle: 'Category:' + cat, cmlimit: '500', cmnamespace: '0', ...cont });
    res.push(...d.query.categorymembers.map((m) => m.title));
    cont = d.continue || null;
  } while (cont);
  return res.filter((t) => !t.includes('/'));
}
function infobox(wt) {
  const fields = {};
  const lines = wt.split('\n');
  let key = null;
  for (const l of lines) {
    const m = l.match(/^\|\s*([a-zA-Z_0-9]+)\s*=\s*(.*)$/);
    if (m) { key = m[1]; fields[key] = m[2]; }
    else if (key && !l.startsWith('}}') && !l.startsWith('{{')) fields[key] += ' ' + l;
    if (l.startsWith('}}') && key) { /* keep going */ }
  }
  return fields;
}
function clean(s = '') {
  return s
    .replace(/<ref[^>]*\/>/g, '').replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, '')
    .replace(/\{\{S\|([^{}]*)\}\}/g, '($1)').replace(/\{\{Flag\|[^}]*\}\}/g, '')
    .replace(/\{\{Ch\|([^}]*)\}\}/g, '$1').replace(/\{\{HoverCharSpoiler\|([^}]*)\}\}/g, '$1')
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, '$1').replace(/\{\{W\|(?:[^|}]*\|)?([^}]*)\}\}/g, '$1')
    .replace(/<br\s*\/?>/g, '; ').replace(/'''?/g, '').replace(/\s+/g, ' ').trim();
}
const KEEP = ['title','engname','alias','birthname','stand','horse','age','birthplace','gender','saddleno','nation','ethnicity','occupation','goals','affiliation','status','death','cod','mangadebut','mangafinal','user','type','abilities','power','speed','range'];
async function grab(titles, file) {
  const result = [];
  for (let i = 0; i < titles.length; i += 20) {
    const batch = titles.slice(i, i + 20);
    const img = await q({ action: 'query', titles: batch.join('|'), prop: 'pageimages', pithumbsize: '600', redirects: '1' });
    const imgs = {};
    for (const p of Object.values(img.query.pages)) imgs[p.title] = p.thumbnail?.source || null;
    for (const t of batch) {
      try {
        const d = await q({ action: 'parse', page: t, prop: 'wikitext', section: '0', redirects: '1' });
        const wt = d.parse?.wikitext?.['*'] || '';
        const f = infobox(wt);
        const o = { title: t, image: imgs[t] || null };
        for (const k of KEEP) if (f[k]) o[k] = clean(f[k]);
        result.push(o);
      } catch (e) { result.push({ title: t, error: String(e) }); }
    }
  }
  fs.writeFileSync(out + '/' + file, JSON.stringify(result, null, 1));
  console.log(file, result.length);
}
const chars = await members('Part 7 Characters');
const horses = await members('Part 7 Horses');
const stands = await members('Part 7 Stands');
fs.writeFileSync(out + '/lists.json', JSON.stringify({ chars, horses, stands }, null, 1));
console.log('chars', chars.length, 'horses', horses.length, 'stands', stands.length);
await grab(chars, 'chars.json');
await grab(stands, 'stands.json');
