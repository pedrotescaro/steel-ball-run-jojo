import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { raceFacts, stages } from '../data/race';
import { asset } from '../lib/asset';
import { departure, project } from '../lib/raceMap';
import { useI18n } from '../i18n';

const checkpoints = [departure, ...stages.map(({ coords }) => project(coords))];
const route = checkpoints.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1)).join(' ');
// Share of the route covered at each checkpoint, so dots light up as the line reaches them.
const segments = checkpoints.slice(1).map(([x, y], i) => Math.hypot(x - checkpoints[i][0], y - checkpoints[i][1]));
const total = segments.reduce((sum, d) => sum + d, 0);
const reached = checkpoints.map((_, i) => segments.slice(0, i).reduce((sum, d) => sum + d, 0) / total);
const DRAW = 2.6;
const ease = [0.65, 0, 0.35, 1] as const;
const [startX, startY] = checkpoints[0];
const [endX, endY] = checkpoints[checkpoints.length - 1];

/** Home card for the race: the map, the route drawing itself coast to coast, and the key numbers. */
export function RouteFeature() {
  const root = useRef<HTMLAnchorElement>(null);
  const seen = useInView(root, { once: true, amount: 0.35 });
  const reduce = useReducedMotion();
  const play = reduce || seen;
  const { t, tc, locale } = useI18n();

  return (
    <Link ref={root} to="/race-map" className="route-feature" aria-label={t('De costa a costa: abrir o mapa da corrida')}>

      <div className="route-copy">
        <p className="route-eyebrow">{t('A corrida')} · 1890–1891</p>
        <h2>{t('De costa')}<br />{t('a costa.')}</h2>
        <p className="route-lead">{t('Uma travessia a cavalo pelos Estados Unidos, do Pacífico ao Atlântico.')}</p>
      </div>

      <svg className="route-map" viewBox="55 70 870 400" preserveAspectRatio="xMidYMid meet" aria-hidden>
        <defs>
          <filter id="route-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <image href={asset('images/race-map.svg')} width="975" height="610" className="route-land" />
        <path d={route} className="route-guide" />
        <motion.path d={route} className="route-glow" filter="url(#route-glow)"
          initial={{ pathLength: reduce ? 1 : 0 }} animate={{ pathLength: play ? 1 : 0 }} transition={{ duration: reduce ? 0 : DRAW, ease }} />
        <motion.path d={route} className="route-line"
          initial={{ pathLength: reduce ? 1 : 0 }} animate={{ pathLength: play ? 1 : 0 }} transition={{ duration: reduce ? 0 : DRAW, ease }} />
        {checkpoints.map(([x, y], i) => (
          <motion.circle key={i} cx={x} cy={y} r={i === 0 || i === checkpoints.length - 1 ? 7 : 4.5}
            className={i === 0 || i === checkpoints.length - 1 ? 'route-end' : 'route-stop'}
            initial={{ scale: reduce ? 1 : 0, opacity: reduce ? 1 : 0 }}
            animate={play ? { scale: 1, opacity: 1 } : {}}
            transition={{ delay: reduce ? 0 : reached[i] * DRAW * 0.92, type: 'spring', stiffness: 420, damping: 18 }}
            style={{ transformOrigin: `${x}px ${y}px` }} />
        ))}
        {!reduce && play && <circle cx={endX} cy={endY} r="7" className="route-pulse" />}
        <text x={startX - 6} y={startY + 30} className="route-city" textAnchor="start">San Diego</text>
        <text x={endX + 4} y={endY + 30} className="route-city" textAnchor="end">{t('Nova York')}</text>
      </svg>

      <div className="route-foot">
        <dl className="route-stats">
          <div><dt>{t('Etapas')}</dt><dd>{stages.length}</dd></div>
          <div><dt>{t('Distância')}</dt><dd>{tc(raceFacts.distance.replace('~', ''))}</dd></div>
          <div><dt>{t('Na largada')}</dt><dd>{(stages[0].participants ?? 0).toLocaleString(locale)}</dd></div>
        </dl>
        <span className="route-cta">{t('Traçar o percurso')} <ArrowUpRight size={16} aria-hidden /></span>
      </div>
    </Link>
  );
}
