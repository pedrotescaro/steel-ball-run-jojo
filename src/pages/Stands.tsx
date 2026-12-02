import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Eye, Search } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useDeferredValue, useState } from 'react';
import { ArchiveCardArt } from '../components/ArchiveCardArt';
import { asset } from '../lib/asset';
import { SmartImage } from '../components/SmartImage';
import { SongInspiration } from '../components/SongLink';
import { EmptyState, PageHeader, Spoiler } from '../components/ui';
import { useAppState } from '../context/AppState';
import { characterById } from '../data/characters';
import { lateStands, standById, stands } from '../data/stands';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useT, useTc } from '../i18n';
import { normalize } from '../services/search';
import type { Stand } from '../types';
import { Facts, MissingRecord, Sources } from './CharacterDetail';

const catalogue = [...stands].sort((a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image)));

export default function Stands() {
  const t = useT();
  const tc = useTc();
  useDocumentTitle(t('Arquivo de Stands'), t('Consulte os Stands e seus usuários no mangá Steel Ball Run.'));
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const term = useDeferredValue(normalize(query));
  const results = catalogue.filter((s) => normalize([
    s.name, ...s.altNames, ...s.types, ...s.abilities, ...s.users.map((id) => characterById.get(id)?.name ?? ''),
  ].join(' ')).includes(term));
  return (
    <>
      <PageHeader title={t('Arquivo de Stands')} lead={t('Consulte as manifestações da Parte 7, seus usuários e suas habilidades.')} />
      <section className="archive-wrap">
        <label className="archive-search">
          <Search size={19} className="shrink-0" aria-hidden />
          <span className="sr-only">{t('Pesquisar Stands')}</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Buscar Stand, usuário ou habilidade…')} />
        </label>
        <p className="mt-4 text-sm text-muted" aria-live="polite">{t(results.length === 1 ? '{n} registro' : '{n} registros', { n: results.length })}</p>
        {results.length ? <div className="stand-grid mt-5">
          {results.map((s) => (
            <Link className="stand-card" to={'/stands/' + s.id} key={s.id}>
              <ArchiveCardArt src={s.image} alt="" excerpt={tc(s.description)} />
              <div className="stand-card-text">
                <div className="archive-card-heading">
                  <h2>{tc(s.name)}</h2>
                  <ArrowUpRight size={19} aria-hidden />
                </div>
                <p>{s.users.map((id) => tc(characterById.get(id)?.name)).filter(Boolean).join(' · ')}</p>
              </div>
            </Link>
          ))}
        </div> : <div className="mt-8"><EmptyState icon={<Search size={32} />} title={t('Nenhum Stand encontrado')} text={t('Tente buscar por outro nome, usuário ou habilidade.')}
          action={<button className="archive-button" onClick={() => setQuery('')}>{t('Limpar busca')}</button>} /></div>}
      </section>
    </>
  );
}

/** Tabs for an evolving Stand: one thumbnail per ACT, the chosen one shown large with its ability. */
function StandForms({ stand }: { stand: Stand }) {
  const t = useT();
  const tc = useTc();
  const forms = stand.forms ?? [];
  const { spoilers } = useAppState();
  const [current, setCurrent] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const reduce = useReducedMotion();
  const open = spoilers || revealed;
  const form = forms[current];
  const hidden = Boolean(form.spoiler) && !open;

  return (
    <section className="record-section" aria-labelledby="stand-forms-title">
      <h2 id="stand-forms-title">{t('Versões')}</h2>
      <div className="stand-forms-tabs" role="tablist" aria-label={t('Versões de {name}', { name: stand.name })}>
        {forms.map((f, index) => {
          const locked = Boolean(f.spoiler) && !open;
          return (
            <button key={f.name} type="button" role="tab" aria-selected={index === current} aria-controls="stand-form-panel"
              className="stand-forms-tab" data-locked={locked || undefined} onClick={() => setCurrent(index)}>
              <span className="stand-forms-thumb">{f.image && <img src={asset(f.image)} alt="" loading="lazy" />}</span>
              <span>{f.name}</span>
            </button>
          );
        })}
      </div>
      <div id="stand-form-panel" role="tabpanel" className="stand-forms-panel">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={form.name + String(hidden)} className="stand-forms-body"
            initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
            transition={{ duration: reduce ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}>
            <div className="stand-forms-art" data-locked={hidden || undefined}>
              <SmartImage src={form.image} alt={stand.name + ' ' + form.name} className="h-full w-full" imgClassName="h-full w-full object-contain" />
            </div>
            <div className="stand-forms-text">
              <p className="stand-forms-name">{stand.name} <b>{form.name}</b></p>
              <p className="stand-forms-debut">{tc(form.debut)}</p>
              {hidden ? (
                <button type="button" className="stand-forms-reveal" onClick={() => setRevealed(true)}>
                  <Eye size={15} aria-hidden /> {t('Revelar versões com spoiler')}
                </button>
              ) : <p className="stand-forms-ability">{tc(form.ability)}</p>}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

export function StandDetail() {
  const { id } = useParams();
  const t = useT();
  const tc = useTc();
  const stand = standById.get(id ?? '');
  useDocumentTitle(stand?.name ?? t('Stand não encontrado'), stand ? t('Ficha de {name} no arquivo de Stands da Parte 7.', { name: stand.name }) : undefined);
  if (!stand) return <MissingRecord section="stands" />;
  const late = lateStands.has(stand.id);
  const abilities = <ul className="archive-list">{stand.abilities.map((a) => <li key={a}>{tc(a)}</li>)}</ul>;
  const users = stand.users.flatMap((key) => {
    const c = characterById.get(key);
    return c ? [<Link to={'/characters/' + key} key={key}>{tc(c.name)} <ArrowRight size={14} /></Link>] : [];
  });
  return (
    <div className="archive-wrap record-page">
      <Link className="archive-text-link mb-7" to="/stands"><ArrowLeft size={17} /> {t('Todos os Stands')}</Link>
      <div className="record-grid">
        <aside>
          <div className="stand-card record-card">
            <ArchiveCardArt src={stand.image} alt={stand.name} excerpt={tc(stand.description)} />
            <div className="stand-card-text">
              <div className="archive-card-heading"><p>{stand.name}</p></div>
              {!late && <p>{stand.users.map((key) => tc(characterById.get(key)?.name)).filter(Boolean).join(' · ')}</p>}
            </div>
          </div>
          <Facts entries={[
            [t('Primeira aparição'), tc(stand.debut)], [t('Classificação'), stand.types.map(tc).join(' · ')],
            [t('Velocidade'), tc(stand.speed)], [t('Alcance'), tc(stand.range)],
            [t('Outros nomes'), stand.altNames.map(tc).join(' · ')], [t('Inspiração do nome'), stand.namesake && <SongInspiration namesake={stand.namesake} />],
          ]} />
        </aside>
        <article className="record-content">
          <h1>{stand.name}</h1>
          {late ? <div className="mt-6"><Spoiler label={t('Descrição de uma manifestação dos capítulos finais')}><p>{tc(stand.description)}</p></Spoiler></div>
            : <p className="record-lead">{tc(stand.description)}</p>}
          {users.length > 0 && <section className="record-section"><h2>{t('Usuários')}</h2>
            {late ? <Spoiler label={t('Identidades reveladas nos capítulos finais')}><div className="stand-links">{users}</div></Spoiler> : <div className="stand-links">{users}</div>}
          </section>}
          {stand.forms && <StandForms stand={stand} />}
          <section className="record-section"><h2>{t('Habilidades')}</h2>
            {late || stand.id === 'tusk' ? <Spoiler label={t('Habilidades reveladas ao longo da trama')}>{abilities}</Spoiler> : abilities}
          </section>
          {stand.spoiler && <section className="record-section"><h2>{t('Revelações')}</h2><Spoiler><p>{tc(stand.spoiler)}</p></Spoiler></section>}
          <section className="record-section"><h2>{t('Referências')}</h2><Sources items={stand.sources} /></section>
        </article>
      </div>
    </div>
  );
}
