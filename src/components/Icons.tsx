import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { size?: number };
const base = (size = 20) => ({ width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const });

/** Custom glyphs drawn for the archive (Lucide covers the generic UI icons). */
export function Horseshoe({ size, ...p }: P) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M6 21v-8.5a6 6 0 0 1 12 0V21" strokeWidth={2.6} />
      <circle cx="6" cy="16.5" r=".6" fill="currentColor" stroke="none" />
      <circle cx="18" cy="16.5" r=".6" fill="currentColor" stroke="none" />
      <circle cx="6.8" cy="11" r=".6" fill="currentColor" stroke="none" />
      <circle cx="17.2" cy="11" r=".6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SheriffStar({ size, ...p }: P) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M12 2.8l2.3 4.6 5.1.7-3.7 3.6.9 5.1L12 14.4l-4.6 2.4.9-5.1-3.7-3.6 5.1-.7z" />
      <circle cx="12" cy="10.2" r="1.6" />
    </svg>
  );
}

export function SteelBall({ size, ...p }: P) {
  return (
    <svg {...base(size)} {...p}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5c-3 2.6-3 14.4 0 17M12 3.5c3 2.6 3 14.4 0 17" />
      <circle cx="7.6" cy="9" r=".9" fill="currentColor" stroke="none" />
      <circle cx="16.4" cy="9" r=".9" fill="currentColor" stroke="none" />
      <circle cx="7.6" cy="15" r=".9" fill="currentColor" stroke="none" />
      <circle cx="16.4" cy="15" r=".9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function CompassRose({ size, ...p }: P) {
  return (
    <svg {...base(size)} {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3.5l1.8 6.7L20.5 12l-6.7 1.8L12 20.5l-1.8-6.7L3.5 12l6.7-1.8z" />
    </svg>
  );
}

export function GoldenSpiral({ size, ...p }: P) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M12.5 12.5a1.5 1.5 0 0 1-1.5-1.5 2.5 2.5 0 0 1 2.5-2.5 4 4 0 0 1 4 4 6.5 6.5 0 0 1-6.5 6.5A10 10 0 0 1 1 9" />
      <rect x="2.5" y="4.5" width="19" height="14" rx="1" opacity=".35" />
    </svg>
  );
}
