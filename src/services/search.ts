import { characters } from '../data/characters';
import { standById, stands } from '../data/stands';
import { roleLabel } from '../lib/labels';
import type { Character, Role, Stand } from '../types';

const rolePlurals: Record<Role, string> = {
  protagonist: 'Protagonistas', antagonist: 'Antagonistas', racer: 'Competidores',
  supporting: 'Secundários', minor: 'Menores',
};

const englishRoles: Record<Role, string> = {
  protagonist: 'protagonist protagonists', antagonist: 'antagonist villain', racer: 'racer racers rider',
  supporting: 'supporting', minor: 'minor',
};

export const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9♯\s]/g, ' ').replace(/\s+/g, ' ').trim();

interface Indexed {
  c: Character;
  name: string;
  aliases: string;
  stands: string;
  horse: string;
  abilities: string;
  category: string;
}

const index: Indexed[] = characters.map((c) => ({
  c,
  name: normalize(`${c.name} ${c.fullName ?? ''}`),
  aliases: normalize(c.aliases.join(' ')),
  stands: normalize(c.stands.map((id) => { const s = standById.get(id); return s ? `${s.name} ${s.altNames.join(' ')}` : ''; }).join(' ')),
  horse: normalize(c.horse ?? ''),
  abilities: normalize(c.abilities.join(' ') + (c.spin ? ' spin steel ball rotacao' : '')),
  category: normalize(c.roles.map((role) => `${roleLabel[role]} ${rolePlurals[role]} ${role} ${englishRoles[role]}`).join(' ')),
}));

/** Damerau-free bounded Levenshtein, used for typo tolerance on single words. */
function closeEnough(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  const max = a.length > 5 ? 2 : 1;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length] <= max;
}

const WEIGHTS: [keyof Omit<Indexed, 'c'>, number][] = [
  ['name', 10], ['aliases', 7], ['stands', 7], ['horse', 6], ['category', 4], ['abilities', 2],
];

export interface SearchHit {
  character: Character;
  score: number;
  matched: string[];
}

const fieldLabel: Record<string, string> = {
  name: 'nome', aliases: 'apelido', stands: 'Stand', horse: 'cavalo', category: 'categoria', abilities: 'habilidade',
};

/** Scores every character for the query. Every token must match somewhere (AND), with prefix and typo tolerance. */
export function searchCharacters(query: string): SearchHit[] {
  const tokens = normalize(query).split(' ').filter(Boolean);
  if (!tokens.length) return characters.map((c) => ({ character: c, score: 0, matched: [] }));
  const hits: SearchHit[] = [];
  for (const row of index) {
    let total = 0;
    const matched = new Set<string>();
    let allTokens = true;
    for (const t of tokens) {
      let best = 0;
      let bestField = '';
      for (const [field, w] of WEIGHTS) {
        const text = row[field];
        if (!text) continue;
        let s = 0;
        if (text.startsWith(t)) s = w * 1.5;
        else if (text.includes(' ' + t)) s = w * 1.2;
        else if (text.includes(t)) s = w;
        else if (t.length >= 4 && text.split(' ').some((word) => closeEnough(word, t))) s = w * 0.6;
        if (s > best) { best = s; bestField = field; }
      }
      if (!best) { allTokens = false; break; }
      total += best;
      matched.add(fieldLabel[bestField]);
    }
    if (allTokens) hits.push({ character: row.c, score: total, matched: [...matched] });
  }
  return hits.sort((a, b) => b.score - a.score);
}

const standIndex = stands.map((s) => ({
  s,
  name: normalize(`${s.name} ${s.altNames.join(' ')}`),
  users: normalize(s.users.map((id) => characters.find((c) => c.id === id)?.name ?? '').join(' ')),
  types: normalize(s.types.join(' ')),
}));

export interface StandHit { stand: Stand; score: number }

/** Same matching rules as characters, over Stand names, users and types. */
export function searchStands(query: string): StandHit[] {
  const tokens = normalize(query).split(' ').filter(Boolean);
  if (!tokens.length) return [];
  const fields: [keyof Omit<(typeof standIndex)[number], 's'>, number][] = [['name', 10], ['users', 6], ['types', 3]];
  const hits: StandHit[] = [];
  for (const row of standIndex) {
    let total = 0;
    for (const t of tokens) {
      let best = 0;
      for (const [field, w] of fields) {
        const text = row[field];
        if (!text) continue;
        let score = 0;
        if (text.startsWith(t)) score = w * 1.5;
        else if (text.includes(' ' + t)) score = w * 1.2;
        else if (text.includes(t)) score = w;
        else if (t.length >= 4 && text.split(' ').some((word) => closeEnough(word, t))) score = w * 0.6;
        best = Math.max(best, score);
      }
      if (!best) { total = 0; break; }
      total += best;
    }
    if (total) hits.push({ stand: row.s, score: total });
  }
  return hits.sort((a, b) => b.score - a.score);
}
