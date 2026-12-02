import { useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowUpRight, Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { CharacterCard } from '../components/CharacterCard';
import { DustParticles } from '../components/DustParticles';
import { LogoArtwork } from '../components/Logo';
import { RouteFeature } from '../components/RouteFeature';
import { characters, characterById } from '../data/characters';
import { stands } from '../data/stands';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { asset } from '../lib/asset';
import { useT, useTc } from '../i18n';
import { searchCharacters, searchStands } from '../services/search';

const featured = ['johnny-joestar', 'gyro-zeppeli', 'diego-brando', 'lucy-steel', 'funny-valentine', 'hot-pants', 'sandman', 'wekapipo'].map((id) => characterById.get(id)!);
const counts = [
  { value: characters.length, label: 'Personagens' },
  { value: stands.length, label: 'Stands' },
  { value: characters.filter((c) => c.roles.includes('racer')).length, label: 'Competidores' },
];
const chapters = [
  { path: 'stands', title: 'Arquivo de Stands', text: 'Usuários, habilidades e as formas que o poder assume.' },
  { path: 'race-map', title: 'Mapa da corrida', text: 'De San Diego a Nova York, em nove etapas.' },
  { path: 'timeline', title: 'Linha do tempo', text: 'Os acontecimentos da Parte 7 em ordem cronológica.' },
  { path: 'spin', title: 'Spin', text: 'A geometria por trás das esferas de aço de Gyro.' },
  { path: 'compare', title: 'Comparar personagens', text: 'Coloque duas fichas lado a lado.' },
  { path: 'quiz', title: 'Quiz', text: 'Qual personagem você seria? E qual Stand você teria?' },
];

function HeroSearch() {
  const t = useT();
  const tc = useTc();
  const [query, setQuery] = useState('');
  const [suggest, setSuggest] = useState(false);
  const navigate = useNavigate();
  const normalized = query.trim();
  // Characters and Stands together, best matches first; a near-tie keeps characters ahead.
  const results = suggest && normalized ? [
    ...searchCharacters(normalized).slice(0, 4).map(({ character, score }) => ({ id: 'c' + character.id, to: '/characters/' + character.id, name: character.name, kind: t('Personagem'), score: score + 0.5 })),
    ...searchStands(normalized).slice(0, 4).map(({ stand, score }) => ({ id: 's' + stand.id, to: '/stands/' + stand.id, name: stand.name, kind: 'Stand', score })),
  ].sort((a, b) => b.score - a.score).slice(0, 5) : [];

  return (
    <form role="search" className="hero-search" onSubmit={(event) => {
      event.preventDefault();
      const top = results[0] ?? (normalized ? undefined : null);
      if (top) return navigate(top.to);
      const onlyStands = normalized && !searchCharacters(normalized).length && searchStands(normalized).length;
      navigate((onlyStands ? '/stands' : '/characters') + (normalized ? '?q=' + encodeURIComponent(normalized) : ''));
    }} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setSuggest(false);
    }} onKeyDown={(event) => {
      if (event.key === 'Escape') setSuggest(false);
    }}>
      <div className="hero-search-input">
        <Search size={18} aria-hidden />
        <input type="search" aria-label={t('Pesquisar no arquivo')} value={query} onFocus={() => setSuggest(true)}
          onChange={(event) => { setQuery(event.target.value); setSuggest(true); }}
          placeholder={t('Personagem, Stand ou cavalo…')} />
        <button type="submit" aria-label={t('Buscar')}><ArrowRight size={21} /></button>
      </div>
      {suggest && normalized && (
        <div className="hero-suggestions">
          {results.length ? results.map((r) => (
            <Link key={r.id} to={r.to}>
              <span className="hero-suggestion-name">{tc(r.name)}</span>
              <span className="hero-suggestion-kind">{r.kind}</span>
              <ArrowUpRight size={15} aria-hidden />
            </Link>
          )) : <p>{t('Nada encontrado.')}</p>}
        </div>
      )}
    </form>
  );
}

export default function Home() {
  useDocumentTitle();
  const t = useT();
  const { scrollY } = useScroll();
  const parallax = useTransform(scrollY, [0, 650], [0, 85], { clamp: true });
  const reduce = useReducedMotion();
  return (
    <>
      <section className="archive-hero" aria-labelledby="hero-title">
        <motion.div className="hero-scene" style={reduce ? undefined : { y: parallax }}>
          <picture className="contents">
            <source media="(min-width: 901px)" srcSet={asset('images/hero-race-hd.webp')} />
            <img src={asset('images/hero-race.webp')} alt="" fetchPriority="high" width="1200" height="630" />
          </picture>
        </motion.div>
        <div className="hero-shade" />
        <DustParticles density={20} className="opacity-30" />
        <div className="archive-wrap hero-inner">
          <div className="hero-copy">
            <h1 id="hero-title">
              <LogoArtwork className="hero-title-logo" eager />
              <span className="hero-title-caption">Character Archives</span>
            </h1>
            <p className="hero-tagline" lang="en">Every rider has a story.</p>
            <HeroSearch />
            <Link to="/characters" className="archive-button archive-button-sky">
              {t('Explorar personagens')} <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <section className="hero-register" aria-label={t('Estatísticas do arquivo')}>
        <div className="archive-wrap hero-register-inner">
          <a href="#featured" className="hero-index"><ArrowDown size={19} /> {t('O arquivo da corrida')}</a>
          <dl>{counts.map(({ label, value }) => <div key={label}><dt>{t(label)}</dt><dd>{value}</dd></div>)}</dl>
        </div>
      </section>

      <section id="featured" className="archive-wrap home-featured">
        <div className="section-heading">
          <div><h2>{t('Personagens em destaque')}</h2><p>{t('Oito histórias que se cruzam na Steel Ball Run.')}</p></div>
          <Link to="/characters" className="archive-text-link">{t('Ver todo o catálogo')} <ArrowRight size={16} /></Link>
        </div>
        <div className="character-grid">{featured.map((c, index) => <CharacterCard key={c.id} c={c} index={index} heading="h3" />)}</div>
      </section>

      <section className="archive-wrap home-explore">
        <RouteFeature />
        <div className="chapter-index">
          <h2>{t('Explore o arquivo')}</h2>
          {chapters.map(({ path, title, text }) => (
            <Link to={'/' + path} key={path}>
              <div><h3>{t(title)}</h3><p>{t(text)}</p></div><ArrowUpRight size={20} />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
