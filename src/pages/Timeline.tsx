import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ExternalLink, EyeOff } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SmartImage } from '../components/SmartImage';
import { asset } from '../lib/asset';
import { PageHeader, Spoiler } from '../components/ui';
import { useAppState } from '../context/AppState';
import { characterById } from '../data/characters';
import { timeline } from '../data/timeline';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useT, useTc } from '../i18n';
import type { TimelineEvent } from '../types';
import { Sources } from './CharacterDetail';

const timelineSources = [
  { label: 'Hirohiko Araki · Índice oficial de capítulos', url: 'https://www.viz.com/shonenjump/chapters/jojos-bizarre-adventure-part-7' },
  { label: 'JoJo Portal · Cenas da adaptação', url: 'https://jojo-portal.com/en/anime/sbr/story/' },
];
const sceneEase = [0.22, 1, 0.36, 1] as const;
const eventNumber = (index: number) => String(index + 1).padStart(2, '0');

function TimelineEntry({ event }: { event: TimelineEvent }) {
  const tc = useTc();
  return (
    <>
      <h2>{tc(event.title)}</h2>
      <p>{tc(event.text)}</p>
      {event.chapter && <span className="timeline-chapter">{tc(event.chapter)}</span>}
      {event.characters && <div className="stand-links">{event.characters.map((id) => {
        const person = characterById.get(id);
        return person ? <Link key={id} to={'/characters/' + id}>{tc(person.name)} <ArrowRight size={13} aria-hidden /></Link> : null;
      })}</div>}
    </>
  );
}

function SceneImage({ event }: { event: TimelineEvent }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className="timeline-scene-layer"
      initial={reduce ? false : { opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.45, ease: sceneEase }}>
      <img className="timeline-scene-backdrop" src={asset(event.image.path)} alt="" aria-hidden decoding="async" />
      <SmartImage src={event.image.path} alt={event.image.alt} className="h-full w-full" imgClassName="h-full w-full object-contain" eager />
    </motion.div>
  );
}

export default function Timeline() {
  const t = useT();
  const tc = useTc();
  useDocumentTitle(t('Linha do tempo'), t('Acompanhe os acontecimentos de Steel Ball Run com imagens da Parte 7.'));
  const { spoilers } = useAppState();
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [revealed, setRevealed] = useState(() => new Set<number>());
  const scene = useRef<HTMLElement>(null);
  const previousSpoilers = useRef(spoilers);
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  const event = timeline[active];
  const locked = event.spoiler && !spoilers && !revealed.has(active);

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 720px)');
    let frame = 0;
    function readPosition() {
      frame = 0;
      const imageBottom = scene.current?.getBoundingClientRect().bottom ?? 0;
      const readingLine = mobile.matches
        ? Math.min(window.innerHeight - 30, imageBottom + 36)
        : Math.min(300, Math.max(164, window.innerHeight * 0.31));
      let next = 0;
      for (const [index, row] of rows.current.entries()) {
        if (row && row.getBoundingClientRect().top <= readingLine) next = index;
      }
      setActive(next);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(readPosition);
    }
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const layout = new ResizeObserver(schedule);
    if (scene.current) layout.observe(scene.current);
    rows.current.forEach((row) => { if (row) layout.observe(row); });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      layout.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  function goTo(index: number, behavior: ScrollBehavior = reduce ? 'instant' : 'smooth') {
    const row = rows.current[index];
    if (!row) return;
    const mobile = window.matchMedia('(max-width: 720px)').matches;
    const sceneHeight = scene.current?.offsetHeight ?? 0;
    const offset = mobile
      ? Math.min(window.innerHeight - 70, sceneHeight + 88)
      : Math.min(280, Math.max(138, window.innerHeight * 0.31 - 22));
    window.scrollTo({ top: window.scrollY + row.getBoundingClientRect().top - offset, behavior });
  }

  useLayoutEffect(() => {
    if (previousSpoilers.current === spoilers) return;
    previousSpoilers.current = spoilers;
    // Revealing cards above the reading position can shift the current event.
    if (active > 0) goTo(active, 'instant');
  }, [spoilers, active]);

  function updateReveal(index: number, shown: boolean) {
    setRevealed((current) => {
      const next = new Set(current);
      if (shown) next.add(index);
      else next.delete(index);
      return next;
    });
    // Keep the selected event aligned when revealing or collapsing changes its height.
    setActive(index);
    requestAnimationFrame(() => goTo(index, 'instant'));
  }

  return (
    <>
      <PageHeader title={t('Linha do tempo')} lead={t('Role para acompanhar os acontecimentos e ver a cena de cada momento da corrida.')} />
      <div className="archive-wrap">
        <div className="timeline-layout">
          <aside ref={scene} className="timeline-scene" aria-label={t('Cena do acontecimento atual')}>
            <div className="timeline-scene-frame">
              {locked ? (
                <div className="timeline-scene-locked"><EyeOff size={22} aria-hidden /><span>{t('Imagem protegida por spoiler')}</span></div>
              ) : event.spoiler ? (
                <SceneImage key={event.image.path} event={event} />
              ) : (
                <AnimatePresence initial={false}>
                  <SceneImage key={event.image.path} event={event} />
                </AnimatePresence>
              )}
              <span className="timeline-scene-count">{eventNumber(active)}<span> / {timeline.length}</span></span>
              <div className="timeline-scene-overlay">
                <div className="timeline-scene-text">
                  <span className="timeline-scene-date">{tc(event.date)}</span>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={locked ? 'locked' : event.title} className="timeline-scene-title"
                      initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: reduce ? 0 : 0.22, ease: sceneEase }}>
                      {locked ? t('Acontecimento com spoilers') : tc(event.title)}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <div className="timeline-scene-controls">
                  <button type="button" aria-label={t('Evento anterior')} disabled={active === 0} onClick={() => goTo(active - 1)}><ArrowLeft size={16} /></button>
                  <button type="button" aria-label={t('Próximo evento')} disabled={active === timeline.length - 1} onClick={() => goTo(active + 1)}><ArrowRight size={16} /></button>
                </div>
              </div>
              <div className="timeline-readbar" aria-hidden>
                <motion.span initial={false} animate={{ scaleX: (active + 1) / timeline.length }} transition={{ duration: reduce ? 0 : 0.3, ease: sceneEase }} />
              </div>
            </div>
            {!locked && (
              <a className="timeline-scene-credit" href={event.image.source} target="_blank" rel="noreferrer">
                {event.image.credit} <ExternalLink size={11} aria-hidden />
              </a>
            )}
          </aside>
          <ol className="timeline-list" aria-label={t('Acontecimentos em ordem cronológica')}>
            {timeline.map((entry, index) => (
              <li key={entry.title} ref={(node) => { rows.current[index] = node; }} aria-current={active === index ? 'step' : undefined}>
                <span className="timeline-dot" aria-hidden />
                <time>{tc(entry.date)}</time>
                <div className="timeline-entry">
                  {entry.spoiler
                    ? <Spoiler label={t('Acontecimento com spoilers')} onRevealChange={(shown) => updateReveal(index, shown)}><TimelineEntry event={entry} /></Spoiler>
                    : <TimelineEntry event={entry} />}
                </div>
              </li>
            ))}
          </ol>
        </div>
        <Sources items={timelineSources} />
      </div>
    </>
  );
}
