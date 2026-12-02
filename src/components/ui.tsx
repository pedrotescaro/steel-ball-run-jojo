import { motion, useReducedMotion } from 'framer-motion';
import { Eye, EyeOff, ShieldAlert } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useAppState } from '../context/AppState';
import { useT } from '../i18n';

export function PageHeader({ title, lead }: { title: ReactNode; lead?: ReactNode }) {
  return (
    <header className="archive-wrap archive-page-title">
      <h1>{title}</h1>
      {lead && <p>{lead}</p>}
    </header>
  );
}

export function SectionTitle({ eyebrow, title, action }: { eyebrow?: string; title: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow text-berry">{eyebrow}</p>}
        <h2 className="mt-2 font-serif text-2xl font-semibold tracking-tight md:text-3xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}

/**
 * Wraps spoiler content. Hidden behind a sealed panel unless the global spoiler mode is on
 * or the reader reveals this block on purpose.
 */
export function Spoiler({ children, label, onRevealChange }: {
  children: ReactNode;
  label?: string;
  onRevealChange?: (revealed: boolean) => void;
}) {
  const { spoilers } = useAppState();
  const t = useT();
  const [local, setLocal] = useState(false);
  const reduce = useReducedMotion();
  const id = useId();
  const control = useRef<HTMLButtonElement>(null);
  const region = useRef<HTMLDivElement>(null);
  const focusAfterToggle = useRef(false);
  const shown = spoilers || local;
  useEffect(() => {
    if (!focusAfterToggle.current) return;
    focusAfterToggle.current = false;
    (shown ? region.current : control.current)?.focus({ preventScroll: true });
  }, [shown]);

  function toggle() {
    focusAfterToggle.current = true;
    setLocal(!local);
    onRevealChange?.(!local);
  }

  return (
    <div className="relative">
      {!shown && <button
        ref={control}
        type="button"
        data-spoiler-control
        aria-expanded={false}
        aria-controls={id}
        onClick={toggle}
        className="group flex w-full items-center gap-3 rounded-md border border-dashed border-berry/40 bg-berry/[0.04] px-4 py-4 text-left transition-colors hover:bg-berry/[0.08]"
      >
        <ShieldAlert size={18} className="shrink-0 text-berry" />
        <span className="text-sm text-muted">
          {label ?? t('Contém spoilers: mortes, destinos e reviravoltas')}
          <span className="mt-0.5 flex items-center gap-1 text-[12px] font-medium text-berry"><Eye size={13} /> {t('Revelar')}</span>
        </span>
      </button>}
      <div ref={region} id={id} hidden={!shown} tabIndex={-1}>
        {shown && (
          <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
            {children}
            {!spoilers && (
              <button type="button" onClick={toggle} aria-controls={id} aria-expanded className="mt-3 inline-flex items-center gap-1.5 text-[12px] text-muted underline-offset-4 hover:underline">
                <EyeOff size={13} /> {t('Ocultar novamente')}
              </button>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="archive-surface mx-auto flex max-w-lg flex-col items-center rounded-lg border border-dashed border-muted/30 px-8 py-14 text-center">
      <div className="text-cyan">{icon}</div>
      <h2 className="mt-5 font-serif text-2xl font-semibold">{title}</h2>
      <p className="mt-2 text-[15px] leading-relaxed text-muted/85">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Chip({ active, onClick, children, count }: { active: boolean; onClick: () => void; children: ReactNode; count?: number }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      aria-pressed={active}
      className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] transition-colors ${
        active ? 'border-ink bg-ink text-surface' : 'border-muted/25 bg-surface/60 text-ink/80 hover:border-muted/60'
      }`}
    >
      {children}
      {count !== undefined && <span className={`font-mono text-[10px] ${active ? 'text-sky' : 'text-muted'}`}>{count}</span>}
    </motion.button>
  );
}

export function Button({ children, variant = 'dark', ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'dark' | 'light' | 'ghost' }) {
  const v = {
    dark: 'bg-ink text-surface hover:bg-muted',
    light: 'bg-surface text-ink hover:bg-ice',
    ghost: 'border border-ink/25 hover:border-ink/60',
  }[variant];
  return (
    <button type="button" {...p} className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all active:scale-[.97] ${v} ${p.className ?? ''}`}>
      {children}
    </button>
  );
}
