import { Link } from 'react-router-dom';
import { useT } from '../i18n';
import { asset } from '../lib/asset';

export function LogoArtwork({ className, eager = false }: { className?: string; eager?: boolean }) {
  return (
    <img
      src={asset('images/steel-ball-run-logo.png')}
      alt="Steel Ball Run"
      width={676}
      height={396}
      loading={eager ? 'eager' : 'lazy'}
      className={className}
    />
  );
}

export function Logo({ footer = false }: { footer?: boolean }) {
  const t = useT();
  return (
    <Link to="/" className="flex w-fit shrink-0 items-center gap-2.5 text-surface">
      <LogoArtwork eager={!footer} className={`h-auto shrink-0 ${footer ? 'w-[130px]' : 'w-[84px] sm:w-[94px]'}`} />
      <span className={`whitespace-nowrap text-[9px] font-semibold uppercase tracking-[.16em] ${footer ? '' : 'sr-only sm:not-sr-only'}`}>
        Character Archives
      </span>
      <span className="sr-only"> — {t('início')}</span>
    </Link>
  );
}
