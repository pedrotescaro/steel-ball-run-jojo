import { AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Compass, ExternalLink, GitCompareArrows, Heart, Trash2 } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CharacterCard, CharacterRecordCard } from '../components/CharacterCard';
import { FavoriteButton } from '../components/FavoriteButton';
import { SongInspiration } from '../components/SongLink';
import { EmptyState, Spoiler } from '../components/ui';
import { useAppState } from '../context/AppState';
import { characterById } from '../data/characters';
import { standById } from '../data/stands';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useI18n, useT, useTc } from '../i18n';
import { statusLabel } from '../lib/labels';
import type { Source } from '../types';

export function Sources({ items }: { items: Source[] }) {
  return <ul className="reference-list">{items.map((source) => (
    <li key={source.url ?? source.label}>{source.url
      ? <a href={source.url} target="_blank" rel="noreferrer">{source.label} <ExternalLink size={13} /></a>
      : source.label}</li>
  ))}</ul>;
}

export function Facts({ entries }: { entries: [string, ReactNode][] }) {
  return <dl className="archive-facts">
    {entries.filter(([, value]) => value != null && value !== '').map(([key, value]) => (
      <div key={key}><dt>{key}</dt><dd>{value}</dd></div>
    ))}
  </dl>;
}

export function MissingRecord({ section = 'characters' }: { section?: 'characters' | 'stands' }) {
  const t = useT();
  return (
    <div className="archive-wrap py-36">
      <EmptyState icon={<Compass size={32} />} title={t('Registro não encontrado')} text={t('O endereço informado não corresponde a uma ficha deste arquivo.')}
        action={<Link className="archive-button" to={'/' + section}><ArrowLeft size={16} /> {t('Voltar ao catálogo')}</Link>} />
    </div>
  );
}

export function Favorites() {
  const { t, locale } = useI18n();
  useDocumentTitle(t('Favoritos'), t('As fichas de Steel Ball Run que você salvou no seu navegador.'));
  const { favorites, toggleFavorite } = useAppState();
  const [order, setOrder] = useState<'recent' | 'az'>('recent');
  const [confirmClear, setConfirmClear] = useState(false);
  useEffect(() => {
    if (!confirmClear) return;
    const timer = setTimeout(() => setConfirmClear(false), 3500);
    return () => clearTimeout(timer);
  }, [confirmClear]);

  const saved = favorites.flatMap((id) => characterById.get(id) ?? []).reverse();
  const shown = order === 'az' ? [...saved].sort((a, b) => a.name.localeCompare(b.name, locale)) : saved;
  const clear = () => {
    if (!confirmClear) { setConfirmClear(true); return; }
    favorites.forEach((id) => toggleFavorite(id));
    setConfirmClear(false);
  };

  return (
    <div className="archive-wrap favorites-page">
      <header className="favorites-head">
        <h1>{t('Favoritos')} {saved.length > 0 && <span className="favorites-count">{saved.length}</span>}</h1>
        <p>{saved.length ? t('Suas fichas salvas neste navegador.') : t('Toque no coração de qualquer ficha para guardá-la aqui.')}</p>
      </header>

      {saved.length ? (
        <section aria-label={t('Fichas salvas')}>
          <div className="favorites-toolbar">
            <div className="favorites-order" role="group" aria-label={t('Ordenar fichas')}>
              <button type="button" aria-pressed={order === 'recent'} onClick={() => setOrder('recent')}>{t('Recentes')}</button>
              <button type="button" aria-pressed={order === 'az'} onClick={() => setOrder('az')}>A–Z</button>
            </div>
            <div className="favorites-actions">
              {saved.length > 1 && (
                <Link className="favorites-action" to={`/compare?a=${saved[0].id}&b=${saved[1].id}`}>
                  <GitCompareArrows size={15} aria-hidden /> {t('Comparar')}
                </Link>
              )}
              <button type="button" className="favorites-action favorites-clear" data-confirm={confirmClear || undefined} onClick={clear}>
                <Trash2 size={15} aria-hidden /> {confirmClear ? t('Confirmar') : t('Limpar')}
              </button>
            </div>
          </div>
          <div className="character-grid">
            <AnimatePresence mode="popLayout">
              {shown.map((c, index) => <CharacterCard key={c.id} c={c} index={index} />)}
            </AnimatePresence>
          </div>
        </section>
      ) : (
        <section className="favorites-empty">
          <span className="favorites-empty-icon" aria-hidden><Heart size={22} /></span>
          <h2>{t('Nenhum favorito ainda')}</h2>
          <p>{t('As fichas que você marcar aparecem aqui.')}</p>
          <Link to="/characters" className="archive-button">{t('Explorar personagens')} <ArrowRight size={16} /></Link>
        </section>
      )}
    </div>
  );
}

export default function CharacterDetail() {
  const { id } = useParams();
  const t = useT();
  const tc = useTc();
  const c = characterById.get(id ?? '');
  useDocumentTitle(c ? tc(c.name) : t('Registro não encontrado'), tc(c?.tagline));
  if (!c) return <MissingRecord />;
  const related = c.related.flatMap((key) => characterById.get(key) ?? []).slice(0, 4);
  const linkedStands = c.stands.flatMap((key) => standById.get(key) ?? []);
  const isLateIdentity = c.id === 'parallel-world-diego';
  const hasLatePowers = ['johnny-joestar', 'gyro-zeppeli', 'lucy-steel', 'parallel-world-diego'].includes(c.id);
  const powers = c.abilities.length ? <ul className="archive-list">{c.abilities.map((line) => <li key={line}>{tc(line)}</li>)}</ul> : <p>{t('Sem habilidades especiais registradas.')}</p>;

  return (
    <div className="archive-wrap record-page">
      <Link className="archive-text-link mb-7" to="/characters"><ArrowLeft size={17} /> {t('Todos os personagens')}</Link>
      <div className="record-grid record-grid-with-heading">
        <header className="record-content record-heading">
          <div className="record-title-line"><h1>{tc(c.name)}</h1><FavoriteButton id={c.id} name={tc(c.name)} /></div>
          <p className="record-lead">{tc(c.tagline)}</p>
          <Link className="archive-text-link my-3" to={'/compare?a=' + c.id}><GitCompareArrows size={17} /> {t('Comparar personagem')}</Link>
        </header>
        <aside>
          {isLateIdentity
            ? <Spoiler label={t('Retrato de uma identidade revelada nos capítulos finais')}><CharacterRecordCard c={c} /></Spoiler>
            : <CharacterRecordCard c={c} />}
          <Facts entries={[
            [t('Nome completo'), c.fullName], [t('Nacionalidade'), tc(c.nationality)], [t('Idade'), tc(c.age)],
            [t('Cavalo'), c.horse], [t('Primeira aparição'), tc(c.debut.label)], [t('Afiliação'), c.affiliation.map(tc).join(' · ')],
            [t('Apelidos'), c.aliases.map(tc).join(' · ')],
            [t('Inspiração do nome'), c.namesake && <SongInspiration namesake={c.namesake} />],
          ]} />
        </aside>
        <article className="record-content">
          {(isLateIdentity || c.bio.some((line) => line !== c.tagline)) && <section className="record-section">
            <h2>{t('História')}</h2>
            {isLateIdentity ? <Spoiler label={t('História dos capítulos finais')}>{c.bio.map((line) => <p key={line}>{tc(line)}</p>)}</Spoiler>
              : c.bio.map((line) => <p key={line}>{tc(line)}</p>)}
          </section>}
          <section className="record-section">
            <h2>{t('Habilidades e Stands')}</h2>
            {linkedStands.length > 0 && <div className="stand-links">{linkedStands.map((s) => <Link key={s.id} to={'/stands/' + s.id}>{tc(s.name)} <ArrowRight size={14} /></Link>)}</div>}
            {hasLatePowers ? <Spoiler label={t('Habilidades reveladas ao longo da história')}>{powers}</Spoiler> : powers}
          </section>
          <section className="record-section">
            <h2>{t('Participação na corrida')}</h2>
            {c.roles.includes('racer')
              ? <Spoiler label={t('Ficha de participação e possíveis resultados')}><p>{tc(c.race)}</p></Spoiler> : <p>{tc(c.race)}</p>}
          </section>
          {(c.spoilers.length > 0 || c.status !== 'unknown') && (
            <section className="record-section">
              <h2>{t('Destinos e revelações')}</h2>
              <Spoiler>
                {c.status !== 'unknown' && <p className="font-semibold text-berry">{t(statusLabel[c.status])}</p>}
                {c.spoilers.map((line) => <p key={line}>{tc(line)}</p>)}
              </Spoiler>
            </section>
          )}
          {c.trivia.length > 0 && <section className="record-section"><h2>{t('Curiosidades')}</h2><ul className="archive-list">{c.trivia.map((line) => <li key={line}>{tc(line)}</li>)}</ul></section>}
          <section className="record-section"><h2>{t('Referências')}</h2><Sources items={c.sources} /></section>
        </article>
      </div>
      {related.length > 0 && <section className="mt-18" aria-label={t('Personagens relacionados')}>
        <div className="section-heading"><h2>{t('Personagens relacionados')}</h2></div>
        <div className="character-grid">{related.map((person, index) => <CharacterCard key={person.id} c={person} index={index} heading="h3" />)}</div>
      </section>}
    </div>
  );
}
