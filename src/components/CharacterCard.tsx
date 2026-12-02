import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { lateStands, standById } from '../data/stands';
import { roleLabel } from '../lib/labels';
import { useT, useTc } from '../i18n';
import type { Character } from '../types';
import { ArchiveCardArt } from './ArchiveCardArt';
import { FavoriteButton } from './FavoriteButton';
import { Horseshoe, SteelBall } from './Icons';

type CardProps = {
  c: Character;
  index?: number;
  matched?: string[];
  heading?: 'h2' | 'h3';
};

export const CharacterCard = forwardRef<HTMLElement, CardProps>(function CharacterCard({ c, index = 0, matched, heading: Heading = 'h2' }, ref) {
  const reduce = useReducedMotion();
  const tc = useTc();

  return (
    <motion.article
      ref={ref}
      layout={reduce ? false : 'position'}
      initial={reduce ? false : { opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: reduce ? 0 : 0.15 } }}
      transition={{ duration: reduce ? 0 : 0.32, delay: reduce ? 0 : Math.min(index, 6) * 0.025, ease: [0.22, 1, 0.36, 1] }}
      className="character-card"
      data-role={c.category}
    >
      <Link to={`/characters/${c.id}`} className="character-card-link">
        <CharacterCardFace c={c} matched={matched} heading={Heading} arrow />
      </Link>
      <div className="character-card-favorite">
        <FavoriteButton id={c.id} name={tc(c.name)} />
      </div>
    </motion.article>
  );
});

function CharacterCardFace({ c, matched, heading: Heading = 'h2', arrow = false }: Omit<CardProps, 'index' | 'heading'> & { heading?: 'h2' | 'h3' | 'p'; arrow?: boolean }) {
  const t = useT();
  const tc = useTc();
  const stand = c.stands.filter((id) => !lateStands.has(id)).map((id) => standById.get(id)?.name).find(Boolean);
  const record = c.saddle ? t('Nº') + ' ' + c.saddle.number : t('Cap. {n}', { n: c.debut.chapter });
  return (
    <>
      <ArchiveCardArt src={c.image} alt={t('Retrato de {name}', { name: tc(c.name) })} excerpt={tc(c.tagline)}>
        <div className="character-card-record">
          <span title={record}>{record}</span>
          {c.spin && <SteelBall size={15} role="img" aria-label={t('Usuário do Spin')} />}
        </div>
      </ArchiveCardArt>
      <div className="character-card-body">
        <div className="archive-card-heading">
          <Heading>{tc(c.name)}</Heading>
          {arrow && <ArrowUpRight size={19} aria-hidden />}
        </div>
        <p className="character-card-stand">
          {stand ? <>Stand <strong>{stand}</strong></> : c.spin ? t('Técnica · Spin') : t('Sem Stand registrado')}
        </p>
        {matched && matched.length > 0 && <p className="character-card-match">{matched.map((m) => t(m)).join(' · ')}</p>}
      </div>
      <div className="character-card-meta">
        <span className="character-card-role">{t(roleLabel[c.category])}</span>
        {c.horse && <span className="character-card-mount"><Horseshoe size={14} aria-hidden /> {c.horse}</span>}
      </div>
    </>
  );
}

/** The same card as the grid, shown as a static (non-link) portrait on the character's own page. */
export function CharacterRecordCard({ c }: { c: Character }) {
  return (
    <div className="character-card record-card" data-role={c.category}>
      <div className="character-card-link">
        <CharacterCardFace c={c} heading="p" />
      </div>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="archive-surface overflow-hidden rounded-xl border border-muted/15">
      <div className="skeleton aspect-[6/5]" />
      <div className="space-y-3 p-4">
        <div className="skeleton h-5 w-2/3 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
      </div>
      <div className="h-10 border-t border-muted/20" />
    </div>
  );
}
