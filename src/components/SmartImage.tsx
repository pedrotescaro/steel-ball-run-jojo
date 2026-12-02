import { ImageOff } from 'lucide-react';
import { useState } from 'react';
import { useT } from '../i18n';
import { asset } from '../lib/asset';

interface Props {
  src?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
  /** Shown only if the real image fails to load */
  fallbackText?: string;
}

/** Lazy artwork with a loading state and a textual fallback. */
export function SmartImage({ src, alt, className = '', imgClassName = '', eager, fallbackText }: Props) {
  const t = useT();
  if (!src) return (
    <div className={`portrait-unrecorded ${className}`} role="img" aria-label={t('Sem imagem') + ' · ' + alt}>
      <ImageOff size={22} strokeWidth={1.6} aria-hidden />
      <span>{t('Sem imagem')}</span>
    </div>
  );
  return <ImageFrame key={src} {...{ src, alt, className, imgClassName, eager, fallbackText }} />;
}

function ImageFrame({ src, alt, className = '', imgClassName = '', eager, fallbackText }: Props & { src: string }) {
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  const t = useT();
  return (
    <div className={`smart-image overflow-hidden ${className}`}>
      {state === 'loading' && <div className="skeleton absolute inset-0" aria-hidden />}
      {state === 'error' ? (
        <div className="portrait-unrecorded absolute inset-0" role="img" aria-label={t('Sem imagem') + ' · ' + (fallbackText ?? alt)}>
          <ImageOff size={22} strokeWidth={1.6} aria-hidden />
          <span>{t('Sem imagem')}</span>
        </div>
      ) : (
        <img
          src={asset(src)}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setState('ok')}
          onError={() => setState('error')}
          className={`transition-opacity duration-500 ${state === 'ok' ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
        />
      )}
    </div>
  );
}
