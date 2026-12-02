import { ImageOff } from 'lucide-react';
import type { ReactNode } from 'react';
import { useT } from '../i18n';
import { SmartImage } from './SmartImage';

export function ArchiveCardArt({ src, alt, children }: {
  src?: string;
  alt: string;
  /** Kept for callers; the empty state no longer shows text. */
  excerpt?: string;
  children?: ReactNode;
}) {
  const t = useT();
  return (
    <div className="archive-card-art" data-portrait={Boolean(src)}>
      {src ? (
        <SmartImage src={src} alt={alt} className="absolute inset-0" imgClassName="archive-card-image" />
      ) : (
        <div className="archive-card-empty" role="img" aria-label={t('Sem imagem') + ' · ' + alt}>
          <ImageOff size={20} strokeWidth={1.6} aria-hidden />
          <span>{t('Sem imagem')}</span>
        </div>
      )}
      {children}
    </div>
  );
}
