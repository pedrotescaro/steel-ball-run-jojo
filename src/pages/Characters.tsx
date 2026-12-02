import { AnimatePresence } from 'framer-motion';
import { Search } from 'lucide-react';
import { useDeferredValue, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CharacterCard } from '../components/CharacterCard';
import { Chip, EmptyState, PageHeader } from '../components/ui';
import { useAppState } from '../context/AppState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useI18n } from '../i18n';
import { searchCharacters } from '../services/search';
import type { Character } from '../types';

const FILTERS: { id: string; label: string; test: (c: Character, favs: string[]) => boolean }[] = [
  { id: 'all', label: 'Todos', test: () => true },
  { id: 'protagonist', label: 'Protagonistas', test: (c) => c.roles.includes('protagonist') },
  { id: 'antagonist', label: 'Antagonistas', test: (c) => c.roles.includes('antagonist') },
  { id: 'racer', label: 'Competidores', test: (c) => c.roles.includes('racer') },
  { id: 'supporting', label: 'Secundários', test: (c) => c.roles.includes('supporting') || c.roles.includes('minor') },
  { id: 'stand', label: 'Usuários de Stand', test: (c) => c.stands.length > 0 },
  { id: 'spin', label: 'Usuários do Spin', test: (c) => c.spin },
  { id: 'favorites', label: 'Favoritos', test: (c, f) => f.includes(c.id) },
];

const PAGE_SIZE = 24;

export default function Characters() {
  const { t, locale } = useI18n();
  useDocumentTitle(t('Personagens'), t('Pesquise os personagens de Steel Ball Run por Stand, cavalo, apelido ou habilidade.'));
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const deferred = useDeferredValue(query);
  const filter = FILTERS.find((f) => f.id === params.get('filtro')) ?? FILTERS[0];
  const sort = params.get('ordem') ?? (query.trim() ? 'relevance' : 'debut');
  const { favorites } = useAppState();

  const hits = useMemo(() => searchCharacters(deferred), [deferred]);
  const results = useMemo(() => {
    const list = hits.filter(({ character }) => filter.test(character, favorites));
    if (deferred.trim() && sort === 'relevance') return list;
    return list.sort((a, b) => sort === 'alpha'
      ? a.character.name.localeCompare(b.character.name, locale)
      : a.character.debut.chapter - b.character.debut.chapter);
  }, [hits, filter, sort, favorites, deferred, locale]);
  const limit = PAGE_SIZE * Math.max(1, Number(params.get('pagina')) || 1);

  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'pagina') next.delete('pagina');
    setParams(next, { replace: true });
  }

  return (
    <>
      <PageHeader title={t('Personagens')} lead={t('Pesquise por nome, Stand, habilidade, cavalo, apelido ou categoria.')} />
      <section className="archive-wrap" aria-label={t('Catálogo de personagens')}>
        <label className="archive-search">
          <Search size={19} className="shrink-0" aria-hidden />
          <span className="sr-only">{t('Pesquisar personagens')}</span>
          <input type="search" value={query} onChange={(e) => update('q', e.target.value)} placeholder={t('Ex.: Tusk, Valkyrie, tempo, Dio…')} />
        </label>
        <div className="archive-filters">
          {FILTERS.map((f) => (
            <Chip key={f.id} active={filter.id === f.id} onClick={() => update('filtro', f.id === 'all' ? '' : f.id)}
              count={hits.filter(({ character }) => f.test(character, favorites)).length}>{t(f.label)}</Chip>
          ))}
        </div>
        <div className="catalogue-toolbar">
          <p className="text-sm text-muted" aria-live="polite">{t(results.length === 1 ? '{n} registro encontrado' : '{n} registros encontrados', { n: results.length })}</p>
          <label>
            <span className="sr-only">{t('Ordenar personagens')}</span>
            <select value={sort} onChange={(e) => update('ordem', e.target.value)}>
              <option value="debut">{t('Ordem de aparição')}</option><option value="alpha">{t('Alfabética')}</option><option value="relevance">{t('Relevância')}</option>
            </select>
          </label>
        </div>
        {results.length > 0 ? <>
          <div className="character-grid">
            <AnimatePresence mode="popLayout">
              {results.slice(0, limit).map((h, i) => (
                <CharacterCard key={h.character.id} c={h.character} index={i} matched={deferred ? h.matched : undefined} />
              ))}
            </AnimatePresence>
          </div>
          {results.length > limit && <div className="mt-7 flex justify-center">
            <button className="archive-button archive-button-quiet" onClick={() => update('pagina', String(limit / PAGE_SIZE + 1))}>{t('Mostrar mais personagens')}</button>
          </div>}
        </> : <EmptyState icon={<Search size={32} />} title={t('Nenhum personagem encontrado')} text={t('Tente outro nome, Stand ou cavalo, ou limpe a pesquisa e os filtros.')}
          action={<button className="archive-button" onClick={() => setParams({}, { replace: true })}>{t('Limpar busca e filtros')}</button>} />}
      </section>
    </>
  );
}
