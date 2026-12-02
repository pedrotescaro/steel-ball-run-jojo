import type { Lang } from './index';
import { textId } from './hash';

/**
 * Catalogue text (bios, Stand abilities, stages, timeline) in English and Japanese.
 * The dictionaries are keyed by a hash of the Portuguese text and only load when needed;
 * anything without an entry falls back to rules (ages, chapters, dates, distances) and then to Portuguese.
 */
export type ContentDictionary = Map<string, string>;

const loaders: Partial<Record<Lang, () => Promise<{ default: string }>>> = {
  en: () => import('./content/en.tsv?raw'),
  ja: () => import('./content/ja.tsv?raw'),
};
const cache = new Map<Lang, Promise<ContentDictionary>>();

export function loadContent(lang: Lang) {
  const load = loaders[lang];
  if (!load) return null;
  if (!cache.has(lang)) {
    cache.set(lang, load().then(({ default: raw }) => new Map(
      raw.split('\n').filter(Boolean).map((line) => {
        const tab = line.indexOf('\t');
        return [line.slice(0, tab), line.slice(tab + 1).trimEnd()] as [string, string];
      }),
    )));
  }
  return cache.get(lang)!;
}

const MONTHS: Record<string, number> = { jan: 1, fev: 2, mar: 3, abr: 4, mai: 5, jun: 6, jul: 7, ago: 8, set: 9, out: 10, nov: 11, dez: 12 };
const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const thousands = (n: string) => n.replace(/\./g, ',');

/** Patterned text that does not need a dictionary entry. */
function byRule(lang: Lang, text: string): string | undefined {
  const ja = lang === 'ja';
  let m = /^(~?)(\d+) anos$/.exec(text);
  if (m) return ja ? `${m[1] ? '約' : ''}${m[2]}歳` : `${m[1]}${m[2]} years old`;
  m = /^Caps?\. (\d+)(?:–(\d+))?$/.exec(text);
  if (m) return ja ? `第${m[1]}${m[2] ? '〜' + m[2] : ''}話` : `Ch. ${m[1]}${m[2] ? '–' + m[2] : ''}`;
  m = /^(\d+) (\w{3})\. (\d{4})(, 10h)?$/.exec(text);
  if (m && MONTHS[m[2]]) {
    const month = MONTHS[m[2]];
    return ja ? `${m[3]}年${month}月${m[1]}日${m[4] ? ' 午前10時' : ''}` : `${EN_MONTHS[month - 1]} ${m[1]}, ${m[3]}${m[4] ? ', 10 a.m.' : ''}`;
  }
  m = /^(~?)([\d.]+) km$/.exec(text);
  if (m) return ja ? `${m[1] ? '約' : ''}${thousands(m[2])} km` : `${m[1]}${thousands(m[2])} km`;
  if (/cap[íi]tulo/i.test(text)) {
    // Debut labels: "Capítulo 20 (flashback)", "Capítulo extra 2 (citado); capítulo 32 (em cena)".
    const notes: Record<string, [string, string]> = {
      flashback: ['flashback', '回想'], citado: ['mentioned', '言及'], citada: ['mentioned', '言及'],
      'em cena': ['on screen', '登場'], 'menção': ['mention', '言及'], habilidade: ['ability', '能力'],
    };
    return text
      .replace(/cap[íi]tulo extra (\d+)/gi, (_, n) => ja ? `番外編${n}` : `Extra chapter ${n}`)
      .replace(/cap[íi]tulo (\d+)/gi, (_, n) => ja ? `第${n}話` : `Chapter ${n}`)
      .replace(/\(([^)]+)\)/g, (all, note: string) => notes[note] ? (ja ? `（${notes[note][1]}）` : `(${notes[note][0]})`) : all);
  }
  return undefined;
}

const ids = new Map<string, string>();
const idOf = (text: string) => {
  let id = ids.get(text);
  if (!id) { id = textId(text); ids.set(text, id); }
  return id;
};

export function translateContent(lang: Lang, dictionary: ContentDictionary | null, text: string): string;
export function translateContent(lang: Lang, dictionary: ContentDictionary | null, text: string | undefined): string | undefined;
export function translateContent(lang: Lang, dictionary: ContentDictionary | null, text: string | undefined) {
  if (!text || lang === 'pt') return text;
  return dictionary?.get(idOf(text)) ?? byRule(lang, text) ?? text;
}
