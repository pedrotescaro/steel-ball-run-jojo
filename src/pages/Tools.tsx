import { GitCompareArrows, RotateCcw } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { FavoriteButton } from '../components/FavoriteButton';
import { SmartImage } from '../components/SmartImage';
import { PageHeader, Spoiler } from '../components/ui';
import { characterById, characters } from '../data/characters';
import { standById } from '../data/stands';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useT, useTc } from '../i18n';
import { roleLabel } from '../lib/labels';
import type { Character } from '../types';
import { Facts } from './CharacterDetail';

const options = [...characters].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
export function Compare() {
  const t = useT();
  useDocumentTitle(t('Comparar personagens'), t('Compare dois personagens da Parte 7 por habilidades, Stands, cavalos e participação na corrida.'));
  const [params, setParams] = useSearchParams();
  const first = characterById.get(params.get('a') ?? '');
  const candidate = characterById.get(params.get('b') ?? '');
  const second = candidate?.id === first?.id ? undefined : candidate;

  function change(slot: 'a' | 'b', id: string) {
    const other = slot === 'a' ? second : first;
    if (id !== '' && other?.id === id) return;
    const next = new URLSearchParams(params);
    if (id) next.set(slot, id);
    else next.delete(slot);
    setParams(next, { replace: true });
  }

  return (
    <>
      <PageHeader title={t('Comparar personagens')} lead={t('Selecione dois personagens para colocar suas fichas lado a lado.')} />
      <section className="archive-wrap">
        <div className="compare-selectors">
          <CompareSelect label={t('Primeiro personagem')} current={first} other={second} onChange={(id) => change('a', id)} />
          <CompareSelect label={t('Segundo personagem')} current={second} other={first} onChange={(id) => change('b', id)} />
          <button type="button" className="archive-button archive-button-quiet" disabled={!first && !second} onClick={() => setParams({}, { replace: true })}><RotateCcw size={16} /> {t('Limpar')}</button>
        </div>
        <div className="compare-grid">
          {[first, second].map((person, index) => person ? <CompareRecord key={person.id} c={person} /> :
            <div className="compare-empty" key={index}><GitCompareArrows size={30} /><p>{index ? t('Selecione o segundo personagem') : t('Selecione o primeiro personagem')}</p></div>)}
        </div>
      </section>
    </>
  );
}

function CompareSelect({ label, current, other, onChange }: { label: string; current?: Character; other?: Character; onChange: (id: string) => void }) {
  const t = useT();
  return <label>{label}<select value={current?.id ?? ''} onChange={(e) => onChange(e.target.value)}>
    <option value="">{t('Selecione uma ficha')}</option>
    {options.map((c) => <option key={c.id} value={c.id} disabled={other?.id === c.id}>{c.name}</option>)}
  </select></label>;
}

function CompareRecord({ c }: { c: Character }) {
  const t = useT();
  const tc = useTc();
  const none = t('Sem registro');
  return (
    <article className="comparison-record">
      <div className="comparison-portrait"><SmartImage key={c.id} src={c.image} alt="" className="h-full" imgClassName="h-full w-full object-contain object-bottom pt-3" fallbackText={tc(c.name)} />
        <div className="absolute right-3 top-3"><FavoriteButton id={c.id} name={tc(c.name)} /></div></div>
      <div className="comparison-copy">
        <h2><Link to={'/characters/' + c.id} className="hover:underline">{tc(c.name)}</Link></h2>
        <Facts entries={[
          [t('Categoria'), t(roleLabel[c.category])], [t('Primeira aparição'), tc(c.debut.label)],
          [t('Nacionalidade'), tc(c.nationality) ?? none], [t('Cavalo'), c.horse ?? none],
          [t('Nº de competidor'), c.saddle?.number ?? none],
          ['Stand', c.stands.map((id) => standById.get(id)?.name).filter(Boolean).join(' · ') || none],
          [t('Usuário do Spin'), c.spin ? t('Sim') : none],
        ]} />
        {c.abilities.length > 0 && <Spoiler label={t('Habilidades ao longo da história')}><ul className="archive-list">{c.abilities.map((a) => <li key={a}>{tc(a)}</li>)}</ul></Spoiler>}
      </div>
    </article>
  );
}
