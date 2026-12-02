import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useState } from 'react';
import { useAppState } from '../context/AppState';
import { useT } from '../i18n';

/**
 * Heart toggle. Liking fills the button from the center, the heart pops with a soft spring and one
 * thin ring fades outward. Unliking just settles the heart back. Nothing else moves.
 */
export function FavoriteButton({ id, name, size = 'md' }: { id: string; name: string; size?: 'md' | 'lg' }) {
  const { isFavorite, toggleFavorite } = useAppState();
  const fav = isFavorite(id);
  const t = useT();
  const [burst, setBurst] = useState(0);
  const heart = useAnimationControls();
  const reduce = useReducedMotion();

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleFavorite(id);
    if (reduce) return;
    if (added) {
      setBurst((b) => b + 1);
      heart.start({ scale: [0.55, 1.22, 0.94, 1], transition: { duration: 0.5, times: [0, 0.4, 0.7, 1], ease: 'easeOut' } });
    } else {
      heart.start({ scale: [0.8, 1], transition: { type: 'spring', stiffness: 520, damping: 22 } });
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={fav}
      aria-label={fav ? t('Remover {name} dos favoritos', { name }) : t('Adicionar {name} aos favoritos', { name })}
      title={fav ? t('Remover dos favoritos') : t('Favoritar')}
      className="fav-button"
      data-size={size}
    >
      <span className="fav-fill" aria-hidden />
      {burst > 0 && <span key={burst} className="fav-ring" aria-hidden />}
      <motion.span className="fav-heart" animate={heart}>
        <Heart size={size === 'lg' ? 20 : 17} fill={fav ? 'currentColor' : 'none'} strokeWidth={fav ? 2 : 1.9} />
      </motion.span>
    </button>
  );
}
