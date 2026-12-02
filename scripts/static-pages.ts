import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';
import { characters } from '../src/data/characters.ts';
import { characterQuiz, standQuiz } from '../src/data/quiz.ts';
import { stands } from '../src/data/stands.ts';

const projectName = 'Steel Ball Run Archives';
const cover = 'og/cover.jpg';

interface Page { path: string; title: string; description: string; image?: string; alt?: string }

const pages: Page[] = [
  { path: 'characters', title: 'Personagens', description: 'Catálogo dos personagens de Steel Ball Run, com Stands, cavalos, habilidades e referências do mangá.' },
  { path: 'stands', title: 'Arquivo de Stands', description: 'Consulte os Stands, seus usuários e suas habilidades na Parte 7.' },
  { path: 'race-map', title: 'Mapa da corrida', description: 'Acompanhe as nove etapas da Steel Ball Run, de San Diego a Nova York.' },
  { path: 'timeline', title: 'Linha do tempo', description: 'Consulte os acontecimentos de Steel Ball Run em ordem cronológica.' },
  { path: 'spin', title: 'Spin', description: 'Explore as esferas de aço, a Rotação Dourada e o Wrecking Ball.' },
  { path: 'compare', title: 'Comparar personagens', description: 'Compare as fichas de dois personagens de Steel Ball Run lado a lado.' },
  { path: 'favorites', title: 'Favoritos', description: 'Suas fichas salvas no Steel Ball Run Archives.' },
  { path: 'credits', title: 'Créditos e referências', description: 'Fontes do catálogo, imagens, mapa e trilha do Steel Ball Run Archives.' },
  { path: 'quiz', title: 'Quiz', description: 'Descubra qual personagem de Steel Ball Run você seria e qual Stand você teria.', image: 'og/quiz.jpg' },
  { path: 'quiz/character', title: characterQuiz.title.pt, description: characterQuiz.lead.pt, image: 'og/quiz.jpg' },
  { path: 'quiz/stand', title: standQuiz.title.pt, description: standQuiz.lead.pt, image: 'og/quiz.jpg' },
  ...characters.map((c) => ({ path: 'characters/' + c.id, title: c.name, description: c.tagline || 'Ficha de ' + c.name + ' no Steel Ball Run Archives.', image: 'og/characters/' + c.id + '.jpg', alt: c.name })),
  ...stands.map((s) => ({ path: 'stands/' + s.id, title: s.name, description: s.description || 'Ficha de ' + s.name + ' no arquivo de Stands da Parte 7.', image: 'og/stands/' + s.id + '.jpg', alt: s.name })),
  // One address per quiz result, so a shared result shows who you got.
  ...characterQuiz.results.map((r) => {
    const name = characters.find((c) => c.id === r.id)?.name ?? r.id;
    return { path: 'quiz/character/' + r.id, title: 'Eu seria ' + name, description: r.why.pt + ' Qual personagem você seria?', image: 'og/quiz/character-' + r.id + '.jpg', alt: name };
  }),
  ...standQuiz.results.map((r) => {
    const name = stands.find((s) => s.id === r.id)?.name ?? r.id;
    return { path: 'quiz/stand/' + r.id, title: 'Meu Stand seria ' + name, description: r.why.pt + ' Qual Stand você teria?', image: 'og/quiz/stand-' + r.id + '.jpg', alt: name };
  }),
];

const entities: Record<string, string> = { '&': '&amp;', '"': '&quot;', '<': '&lt;', '>': '&gt;' };
const htmlEscape = (value: string) => value.replace(/[&"<>]/g, (char) => entities[char]);

/** The public address of the site: VITE_SITE_URL, or the production domain Vercel provides at build time. */
function siteUrl() {
  const origin = process.env.VITE_SITE_URL
    || (process.env.VERCEL_PROJECT_PRODUCTION_URL && 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL)
    || (process.env.VERCEL_URL && 'https://' + process.env.VERCEL_URL);
  return origin ? new URL(origin.replace(/\/$/, '') + '/') : null;
}

// Serve static entry documents for deep links, with page metadata available before JavaScript.
export function archivePages(): Plugin {
  let config: ResolvedConfig;
  return {
    name: 'archive-static-pages',
    apply: 'build',
    configResolved(resolved) { config = resolved; },
    writeBundle() {
      const outDir = resolve(config.root, config.build.outDir);
      const indexPath = resolve(outDir, 'index.html');
      const shell = readFileSync(indexPath, 'utf8');
      const site = siteUrl();
      // Link previews need absolute URLs; without a known domain, fall back to paths under the base.
      const absolute = (path: string) => site ? new URL(path, site).href : config.base + path;
      const imageFor = (image?: string) => image && existsSync(resolve(outDir, image)) ? image : cover;

      function pageTags(html: string, page: Page) {
        const title = page.title + ' · ' + projectName;
        const image = absolute(imageFor(page.image));
        const set = (attr: string, key: string, value: string) => (source: string) =>
          source.replace(new RegExp('(<meta ' + attr + '="' + key + '" content=")[^"]*"'), (_, prefix) => prefix + htmlEscape(value) + '"');
        const steps = [
          (source: string) => source.replace(/<title>[^<]*<\/title>/, () => '<title>' + htmlEscape(title) + '</title>'),
          set('name', 'description', page.description),
          set('property', 'og:title', title), set('property', 'og:description', page.description),
          set('property', 'og:url', absolute(page.path)), set('property', 'og:image', image),
          set('property', 'og:image:alt', page.alt ?? title),
          set('name', 'twitter:title', title), set('name', 'twitter:description', page.description), set('name', 'twitter:image', image),
          (source: string) => site ? source.replace('</head>', () => '<link rel="canonical" href="' + htmlEscape(absolute(page.path)) + '" /></head>') : source,
        ];
        return steps.reduce((source, step) => step(source), html);
      }

      for (const page of pages) {
        const entry = resolve(outDir, page.path);
        mkdirSync(entry, { recursive: true });
        writeFileSync(resolve(entry, 'index.html'), pageTags(shell, page));
      }
      const home = pageTags(shell, { path: '', title: 'Every rider has a story', description: 'Personagens, Stands, mapa da corrida, linha do tempo e quiz de Steel Ball Run, a Parte 7 de JoJo’s Bizarre Adventure.', alt: 'Logo de Steel Ball Run sobre a cena da corrida a cavalo.' })
        .replace(/<title>[^<]*<\/title>/, '<title>' + projectName + ' — Every rider has a story</title>');
      writeFileSync(indexPath, home);
      // Any unknown address gets this document; the app then shows its own "not found" page.
      writeFileSync(resolve(outDir, '404.html'), pageTags(shell, { path: '', title: 'Página não encontrada', description: 'Esta trilha não está no mapa. O endereço não corresponde a uma página do arquivo.' })
        .replace('</head>', '<meta name="robots" content="noindex" /></head>'));
      writeFileSync(resolve(outDir, '.nojekyll'), '');
      if (site) {
        const urls = ['', ...pages.filter(({ path }) => path !== 'favorites' && path !== 'compare').map(({ path }) => path)];
        writeFileSync(resolve(outDir, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
          urls.map((path) => '<url><loc>' + htmlEscape(new URL(path, site).href) + '</loc></url>').join('') + '</urlset>\n');
        writeFileSync(resolve(outDir, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + new URL('sitemap.xml', site).href + '\n');
      }
    },
  };
}
