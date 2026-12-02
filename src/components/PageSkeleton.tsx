import { CardSkeleton } from './CharacterCard';
import { useT } from '../i18n';

export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-28 sm:px-6" aria-busy="true" aria-label={useT()('Carregando')}>
      <div className="skeleton h-3 w-32 rounded" />
      <div className="skeleton mt-4 h-10 w-2/3 max-w-lg rounded" />
      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
