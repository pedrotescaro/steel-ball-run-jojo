/** Lists every piece of catalogue text that the content dictionaries can translate. */
import { characters } from '../src/data/characters.ts';
import { raceFacts, stages } from '../src/data/race.ts';
import { stands } from '../src/data/stands.ts';
import { timeline } from '../src/data/timeline.ts';

export function contentStrings() {
  const out = new Set<string>();
  const add = (...values: (string | undefined)[]) => values.forEach((v) => v && /[a-zà-ú]/i.test(v) && out.add(v));
  for (const c of characters) {
    add(c.name, c.tagline, c.race, c.nationality, c.age, c.namesake, c.saddle?.note, ...c.bio, ...c.spoilers, ...c.abilities, ...c.trivia, ...c.affiliation, ...c.aliases);
  }
  for (const s of stands) {
    add(s.name, s.description, s.spoiler, s.speed, s.range, s.debut, s.namesake, ...s.altNames, ...s.types, ...s.abilities);
    for (const f of s.forms ?? []) add(f.debut, f.ability);
  }
  for (const st of stages) add(st.label, st.title, st.from, st.to, st.start, st.distance, st.chapters, st.winner, st.leader, ...st.podium);
  add(...Object.values(raceFacts).filter((v): v is string => typeof v === 'string'));
  for (const e of timeline) add(e.date, e.title, e.text, e.chapter);
  return [...out];
}

if (import.meta.main) {
  const list = contentStrings();
  console.log(JSON.stringify(list, null, 1));
}
