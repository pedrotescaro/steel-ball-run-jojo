import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Search } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useT } from '../i18n';

/** Off the map: a lost rider, a dotted trail that stops short, and the ways back. */
export default function NotFound() {
  const t = useT();
  const { pathname } = useLocation();
  const reduce = useReducedMotion();
  useDocumentTitle(t('Página não encontrada'));

  return (
    <section className="archive-wrap not-found">
      <svg className="not-found-trail" viewBox="0 0 420 120" aria-hidden>
        <motion.path d="M8 92 C 80 92, 110 30, 190 46 S 300 96, 344 60" className="not-found-path"
          initial={{ pathLength: reduce ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, ease: [0.65, 0, 0.35, 1] }} />
        <circle cx="8" cy="92" r="6" className="not-found-start" />
        <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: reduce ? 0 : 1.3, duration: 0.3 }}
          style={{ transformOrigin: '372px 52px' }}>
          <circle cx="372" cy="52" r="20" className="not-found-mark" />
          <text x="372" y="60" textAnchor="middle" className="not-found-q">?</text>
        </motion.g>
      </svg>
      <p className="not-found-code">404</p>
      <h1>{t('Esta trilha não está no mapa.')}</h1>
      <p className="not-found-lead">{t('A página que você procurou não existe, mudou de lugar ou ficou para trás em alguma etapa.')}</p>
      <code className="not-found-path-text">{pathname}</code>
      <div className="not-found-actions">
        <Link to="/" className="not-found-primary"><ArrowLeft size={16} aria-hidden /> {t('Voltar ao início')}</Link>
        <Link to="/characters" className="not-found-secondary"><Search size={15} aria-hidden /> {t('Personagens')}</Link>
        <Link to="/stands" className="not-found-secondary">{t('Stands')}</Link>
        <Link to="/race-map" className="not-found-secondary">{t('Mapa da Corrida')}</Link>
      </div>
    </section>
  );
}
