import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { ArrowLeft, ArrowRight, Compass, Flag, MapPin, Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader, Spoiler } from '../components/ui';
import { raceFacts, stages } from '../data/race';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useI18n } from '../i18n';
import { asset } from '../lib/asset';
import { departure, project } from '../lib/raceMap';
import { Facts, Sources } from './CharacterDetail';

const raceSource = { label: 'JoJo’s Bizarre Encyclopedia — Steel Ball Run (Race)', url: 'https://jojowiki.com/Steel_Ball_Run_(Race)' };
const DRAW_SECONDS = 0.82;
const STEP_MS = 1650;
const motionEase = [0.22, 1, 0.36, 1] as const;

const points = stages.map(({ coords }) => project(coords));
const shifts = [[30, 30], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [-24, 32], [25, 36], [33, -24]];
const pins = points.map(([x, y], index) => [x + shifts[index][0], y + shifts[index][1]]);
const checkpoints = [departure, ...points];
const checkpointIndices = checkpoints.map((_, index) => index);
const route = checkpoints.map(([x, y], index) => (index === 0 ? 'M' : 'L') + x + ',' + y).join(' ');
const lengths = [0];
checkpoints.slice(1).forEach(([x, y], index) => {
  const [previousX, previousY] = checkpoints[index];
  lengths.push(lengths[index] + Math.hypot(x - previousX, y - previousY));
});
const lengthFractions = lengths.map((length) => length / lengths[lengths.length - 1]);

export default function RaceMap() {
  const { t, tc, locale } = useI18n();
  useDocumentTitle(t('Mapa da corrida'), t('Acompanhe as nove etapas da Steel Ball Run, de San Diego a Nova York.'));
  const [params, setParams] = useSearchParams();
  const stage = stages.find(({ n }) => n === Number(params.get('etapa'))) ?? stages[0];
  const number = stage.n;
  const reduce = useReducedMotion();
  const progress = useMotionValue(reduce ? number : 0);
  const positionX = useTransform(progress, checkpointIndices, checkpoints.map(([x]) => x));
  const positionY = useTransform(progress, checkpointIndices, checkpoints.map(([, y]) => y));
  const pathLength = useTransform(progress, checkpointIndices, lengthFractions);
  const [playback, setPlayback] = useState<'manual' | 'playing' | 'paused'>('manual');
  const playing = playback === 'playing';
  const updateStage = useRef(setParams);
  updateStage.current = setParams;

  useEffect(() => {
    if (reduce) {
      progress.jump(number);
      return;
    }
    if (playback === 'paused') return;
    const animation = animate(progress, number, {
      duration: Math.min(1.25, DRAW_SECONDS + 0.09 * Math.max(0, Math.abs(number - progress.get()) - 1)),
      ease: playing ? 'easeInOut' : motionEase,
    });
    return () => animation.stop();
  }, [number, playback, playing, progress, reduce]);

  useEffect(() => {
    if (!playing) return;
    const timeout = window.setTimeout(() => {
      if (number === stages.length) setPlayback('manual');
      else updateStage.current({ etapa: String(number + 1) }, { replace: true });
    }, number === stages.length && !reduce ? DRAW_SECONDS * 1000 : STEP_MS);
    return () => window.clearTimeout(timeout);
  }, [number, playing, reduce]);

  useEffect(() => {
    if (!playing) return;
    const pauseInBackground = () => { if (document.hidden) setPlayback('paused'); };
    document.addEventListener('visibilitychange', pauseInBackground);
    return () => document.removeEventListener('visibilitychange', pauseInBackground);
  }, [playing]);

  function select(next: number) {
    setPlayback('manual');
    setParams({ etapa: String(next) }, { replace: true });
  }

  function togglePlayback() {
    if (playing) {
      setPlayback('paused');
      return;
    }
    if (number === stages.length && playback !== 'paused') {
      progress.jump(0);
      setParams({ etapa: '1' }, { replace: true });
    }
    setPlayback('playing');
  }

  const replay = !playing && playback !== 'paused' && number === stages.length;
  const playbackLabel = t(playing ? 'Pausar percurso' : playback === 'paused' ? 'Continuar percurso' : replay ? 'Rever percurso' : 'Reproduzir percurso');
  const PlaybackIcon = playing ? Pause : replay ? RotateCcw : Play;

  return (
    <>
      <PageHeader title={t('Mapa da corrida')} lead={t('De San Diego a Nova York. Reproduza a travessia ou selecione uma etapa para consultar seus registros.')} />
      <div className="archive-wrap">
        <div className="race-player-bar">
          <button type="button" className="archive-button" onClick={togglePlayback} aria-controls="race-route">
            <PlaybackIcon size={17} aria-hidden /> {playbackLabel}
          </button>
          <div className="race-player-status">
            <span className="race-player-count">{t('Etapa {n} de {total}', { n: number, total: stages.length })}</span>
            <span className="race-player-destination">{tc(stage.to)}</span>
          </div>
        </div>
        <div className="race-map" id="race-route" aria-label={t('Mapa ilustrado do percurso')}>
          <svg viewBox="0 0 975 610" className="race-map-svg" aria-hidden>
            <image href={asset('images/race-map.svg')} width="975" height="610" />
            <path d="M25 105V25h80 M870 25h80v80 M950 505v80h-80 M105 585H25v-80" fill="none" stroke="#8793ba" strokeWidth="1" />
            <path className="race-route-guide" d={route} fill="none" strokeDasharray="5 7" strokeWidth="2" />
            <motion.path className="race-route-ink" d={route} fill="none" pathLength={pathLength} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={departure[0]} cy={departure[1]} r="4" fill="var(--color-ink)" />
            {points.map(([x, y], index) => <line key={index} x1={x} x2={pins[index][0]} y1={y} y2={pins[index][1]} stroke="var(--color-blue)" strokeWidth="1.5" opacity={index + 1 <= number ? 0.8 : 0.45} />)}
            <motion.circle cx={positionX} cy={positionY} r="7" className="race-route-cursor" />
            <text x="95" y="465">SAN DIEGO</text>
            <text x="809" y="157">{t('NOVA YORK')}</text>
            <text x="584" y="493" opacity=".66">{t('GOLFO DO MÉXICO')}</text>
          </svg>
          <Compass className="map-compass" strokeWidth={1} aria-hidden />
          <div className="map-date"><span>{t('Travessia dos Estados Unidos')}</span><strong>1890–1891</strong></div>
          {stages.map(({ n, to }, index) => (
            <button key={n} aria-label={t('Selecionar etapa {n}', { n }) + ' · ' + tc(to)} aria-pressed={number === n} type="button"
              data-passed={n < number} aria-controls="stage-details" className="map-pin" onClick={() => select(n)}
              style={{ left: (pins[index][0] / 975 * 100) + '%', top: (pins[index][1] / 610 * 100) + '%' }}>{n}</button>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">{t('Traçado esquemático entre os pontos de chegada do mangá. As divisas servem de referência geográfica.')}</p>
        <div className="race-stage-grid">
          <nav aria-label={t('Etapas da corrida')} className="race-stage-nav">
            {stages.map(({ n, to }) => <button key={n} type="button" aria-controls="stage-details" aria-pressed={number === n} onClick={() => select(n)}><span>{String(n).padStart(2, '0')}</span>{tc(to)}<ArrowRight size={15} /></button>)}
          </nav>
          <article className="race-stage-detail" id="stage-details" aria-live={playing ? 'off' : 'polite'} aria-label={t('Detalhes da etapa {n}', { n: number })}>
            <motion.div key={number} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24, ease: motionEase }}>
              <p className="stage-number"><Flag size={16} /> {t('Etapa {n} de {total}', { n: number, total: stages.length })}</p>
              <h2>{tc(stage.title)}</h2>
              <p className="route-caption"><MapPin size={18} /> {tc(stage.from)}<ArrowRight size={15} />{tc(stage.to)}</p>
              <Facts entries={[[ t('Largada'), tc(stage.start) ], [ t('Distância'), tc(stage.distance) ], [ t('Capítulos'), tc(stage.chapters) ]]} />
              <Spoiler label={t('Classificação, pódio e número de participantes')}>
                <Facts entries={[
                  [t('Participantes na largada'), stage.participants?.toLocaleString(locale)],
                  [t('Vencedor'), stage.winnerId ? <Link to={'/characters/' + stage.winnerId}>{tc(stage.winner)}</Link> : tc(stage.winner)],
                  [t('Pódio'), stage.podium.map(tc).join(' · ')], [t('Liderança geral'), tc(stage.leader)],
                ]} />
              </Spoiler>
            </motion.div>
            <div className="mt-6 flex flex-wrap justify-between gap-3">
              <button type="button" className="archive-button archive-button-quiet" disabled={number === 1} onClick={() => select(number - 1)}><ArrowLeft size={16} /> {t('Anterior')}</button>
              <button type="button" className="archive-button archive-button-quiet" disabled={number === stages.length} onClick={() => select(number + 1)}>{t('Próxima')} <ArrowRight size={16} /></button>
            </div>
          </article>
        </div>
        <section className="race-rules record-section">
          <h2>{t('Regulamento da corrida')}</h2>
          <Facts entries={[[ t('Largada'), tc(raceFacts.start) ], [ t('Chegada'), tc(raceFacts.finish) ], [ t('Distância total'), tc(raceFacts.distance) ], [ t('Inscrição'), tc(raceFacts.entryFee) ], [ t('Prêmio'), tc(raceFacts.prize) ], [ t('Pontuação'), tc(raceFacts.points) ]]} />
          <Sources items={[raceSource]} />
        </section>
      </div>
    </>
  );
}
