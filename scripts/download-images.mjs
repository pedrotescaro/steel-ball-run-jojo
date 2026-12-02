// Downloads character / Stand / horse portraits referenced by the wiki infoboxes
// and stores them as optimized WebP files in public/images.
// Source: JoJo's Bizarre Encyclopedia (jojowiki.com) — images © Hirohiko Araki / LUCKY LAND COMMUNICATIONS / SHUEISHA.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const cache = path.join(root, 'scripts/.cache');
const slug = (s) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const chars = JSON.parse(fs.readFileSync(path.join(cache, 'chars.json'), 'utf8'));
const stands = JSON.parse(fs.readFileSync(path.join(cache, 'stands.json'), 'utf8'));

const jobs = [];
for (const c of chars) if (c.image) jobs.push({ url: c.image, dir: 'characters', name: slug(c.title) });
for (const s of stands) if (s.image) jobs.push({ url: s.image, dir: 'stands', name: slug(s.title) });

const creditFile = path.join(root, 'src/data/image-credits.json');
const credits = new Map(
  (fs.existsSync(creditFile) ? JSON.parse(fs.readFileSync(creditFile, 'utf8')) : []).map((entry) => [entry.file, entry]),
);
for (const j of jobs) {
  const dir = path.join(root, 'public/images', j.dir);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, j.name + '.webp');
  const relative = `images/${j.dir}/${j.name}.webp`;
  if (fs.existsSync(file)) {
    if (!credits.has(relative)) credits.set(relative, { file: relative, source: j.url });
    continue;
  }
  try {
    const res = await fetch(j.url, { headers: { 'User-Agent': 'sbr-archives-build/1.0' } });
    if (!res.ok) throw new Error(res.status);
    const buf = Buffer.from(await res.arrayBuffer());
    await sharp(buf).resize({ width: 440, withoutEnlargement: true }).webp({ quality: 80 }).toFile(file);
    credits.set(relative, { file: relative, source: j.url });
    console.log('✓', j.dir, j.name);
  } catch (e) {
    console.log('✗', j.dir, j.name, String(e));
  }
}
fs.writeFileSync(creditFile, JSON.stringify([...credits.values()], null, 2) + '\n');
