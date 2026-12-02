/**
 * Share-preview images (1200×630 JPG) for the home page, every character, every Stand and each
 * quiz result. Run with `npm run og`; the files land in public/og and are picked up by the
 * static pages written at build time (scripts/static-pages.ts).
 */
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { characters } from '../src/data/characters.ts';
import { characterQuiz, standQuiz } from '../src/data/quiz.ts';
import { lateStands, stands } from '../src/data/stands.ts';

const W = 1200;
const H = 630;
const root = resolve(import.meta.dirname, '..');
const pub = (path: string) => resolve(root, 'public', path);
const out = pub('og');
const FONT = `'Segoe UI', 'Helvetica Neue', Arial, sans-serif`;

const xml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!);

/** Break a title into at most three lines that fit the text column. */
function lines(text: string, size: number, width: number) {
  const perLine = Math.max(8, Math.floor(width / (size * 0.56)));
  const words = text.split(' ');
  const result: string[] = [];
  let line = '';
  for (const word of words) {
    if ((line + ' ' + word).trim().length > perLine && line) { result.push(line); line = word; }
    else line = (line + ' ' + word).trim();
  }
  if (line) result.push(line);
  return result.slice(0, 3);
}

const logo = await sharp(pub('images/steel-ball-run-logo.png')).resize({ width: 300 }).png().toBuffer();
const logoHeight = (await sharp(logo).metadata()).height ?? 175;

async function card(file: string, { kicker, title, subtitle, image }: { kicker: string; title: string; subtitle?: string; image?: string }) {
  const top = 70 + logoHeight + 46;
  let size = title.length > 22 ? 64 : title.length > 14 ? 76 : 92;
  let titleLines = lines(title, size, image ? 600 : 1000);
  // Keep title and subtitle above the bottom edge: shrink until they fit.
  const room = H - 40 - (subtitle ? 52 : 0) - (top + 26);
  while (size > 40 && size * titleLines.length * 1.02 > room) { size -= 4; titleLines = lines(title, size, image ? 600 : 1000); }
  const text = `
    <svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="glow" cx="78%" cy="62%" r="55%">
          <stop offset="0" stop-color="#a32261" stop-opacity=".55" />
          <stop offset="1" stop-color="#a32261" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset=".55" stop-color="#17132c" stop-opacity="0" />
          <stop offset="1" stop-color="#0d0a1c" stop-opacity=".7" />
        </linearGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="#17132c" />
      <rect width="${W}" height="${H}" fill="url(#glow)" />
      <rect width="${W}" height="${H}" fill="url(#floor)" />
      <text x="70" y="${top}" font-family="${FONT}" font-size="22" font-weight="700" letter-spacing="4" fill="#83dbff">${xml(kicker.toUpperCase())}</text>
      ${titleLines.map((l, i) => `<text x="68" y="${top + 26 + size * (i + 1) * 1.02}" font-family="${FONT}" font-size="${size}" font-weight="800" fill="#fcfbff">${xml(l)}</text>`).join('')}
      ${subtitle ? `<text x="70" y="${top + 26 + size * titleLines.length * 1.02 + 52}" font-family="${FONT}" font-size="28" fill="#fcfbff" fill-opacity=".72">${xml(subtitle)}</text>` : ''}
      <rect x="0" y="${H - 8}" width="${W}" height="8" fill="#a32261" />
    </svg>`;
  const layers: sharp.OverlayOptions[] = [{ input: Buffer.from(text), top: 0, left: 0 }, { input: logo, top: 64, left: 66 }];
  if (image) {
    const art = await sharp(pub(image)).resize({ width: 520, height: H - 50, fit: 'contain', position: 'bottom', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
    layers.splice(1, 0, { input: art, top: 42, left: W - 520 - 40 });
  }
  await sharp({ create: { width: W, height: H, channels: 3, background: '#17132c' } })
    .composite(layers).jpeg({ quality: 76, mozjpeg: true }).toFile(resolve(out, file));
}

async function cover() {
  const scene = await sharp(pub('images/hero-race.webp')).resize(W, H, { fit: 'cover' }).toBuffer();
  const shade = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#17132c" stop-opacity=".92"/><stop offset=".6" stop-color="#17132c" stop-opacity=".25"/><stop offset="1" stop-color="#17132c" stop-opacity="0"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#s)"/>
    <text x="72" y="${H - 120}" font-family="${FONT}" font-size="40" font-style="italic" font-weight="600" fill="#fcfbff">Every rider has a story.</text>
    <text x="72" y="${H - 72}" font-family="${FONT}" font-size="22" font-weight="600" letter-spacing="3" fill="#83dbff">STEEL BALL RUN ARCHIVES</text>
  </svg>`;
  const big = await sharp(pub('images/steel-ball-run-logo.png')).resize({ width: 460 }).png().toBuffer();
  await sharp(scene).composite([{ input: Buffer.from(shade) }, { input: big, top: 70, left: 64 }]).jpeg({ quality: 84, mozjpeg: true }).toFile(resolve(out, 'cover.jpg'));
}

for (const dir of ['', 'characters', 'stands', 'quiz']) mkdirSync(resolve(out, dir), { recursive: true });
await cover();
const standName = (id: string) => stands.find((s) => s.id === id)?.name;
const characterName = (id: string) => characters.find((c) => c.id === id)?.name;
for (const c of characters) {
  const stand = c.stands.filter((id) => !lateStands.has(id)).map(standName).find(Boolean);
  await card(`characters/${c.id}.jpg`, { kicker: 'Personagem', title: c.name, subtitle: stand ? 'Stand · ' + stand : c.spin ? 'Spin' : undefined, image: c.image });
}
for (const s of stands) {
  const users = s.users.map(characterName).filter(Boolean).join(' · ');
  await card(`stands/${s.id}.jpg`, { kicker: 'Stand', title: s.name, subtitle: users || undefined, image: s.image });
}
for (const r of characterQuiz.results) {
  const c = characters.find((x) => x.id === r.id)!;
  await card(`quiz/character-${r.id}.jpg`, { kicker: 'Quiz · Eu seria', title: c.name, subtitle: 'Qual personagem você seria?', image: c.image });
}
for (const r of standQuiz.results) {
  const s = stands.find((x) => x.id === r.id)!;
  await card(`quiz/stand-${r.id}.jpg`, { kicker: 'Quiz · Meu Stand seria', title: s.name, subtitle: 'Qual Stand você teria?', image: s.image });
}
await card('quiz.jpg', { kicker: 'Quiz', title: 'Quem você seria na corrida?', subtitle: 'Qual personagem você seria · Qual Stand você teria', image: 'images/characters/gyro-zeppeli.webp' });
console.log('og images written to public/og');
