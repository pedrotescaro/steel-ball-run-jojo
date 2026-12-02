import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, Loader2, Pause, Play, SkipBack, SkipForward, Volume1, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useAudio } from '../context/AudioContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { asset } from '../lib/asset';
import { useT } from '../i18n';

const clock = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const s = Math.floor(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** Tracks the element's playback position so the progress bar can follow it. */
function usePlayback(audio: HTMLAudioElement | null) {
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  useEffect(() => {
    if (!audio) return;
    const sync = () => { setTime(audio.currentTime); setDuration(audio.duration || 0); };
    sync();
    const events = ['timeupdate', 'loadedmetadata', 'durationchange', 'seeked', 'emptied'] as const;
    events.forEach((name) => audio.addEventListener(name, sync));
    return () => events.forEach((name) => audio.removeEventListener(name, sync));
  }, [audio]);
  return { time, duration };
}

/** Volume button that opens a vertical slider above it. */
function VolumeControl() {
  const { volume, muted, toggleMute, setVolume } = useAudio();
  const t = useT();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const shown = muted ? 0 : volume;
  const Icon = shown === 0 ? VolumeX : shown < 0.5 ? Volume1 : Volume2;

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <div className="music-volume" ref={root}>
      {open && (
        <div className="music-volume-pop" id="music-volume-pop">
          <span className="music-volume-value">{Math.round(shown * 100)}</span>
          <div className="music-volume-track">
            <input type="range" min={0} max={1} step={0.01} value={shown} aria-label="Volume" aria-orientation="vertical"
              onChange={(e) => { setVolume(Number(e.target.value)); if (muted) toggleMute(); }}
              style={{ '--val': shown * 100 + '%' } as CSSProperties} />
          </div>
          <button type="button" onClick={toggleMute} aria-label={muted ? t('Ativar som') : t('Silenciar')} title={muted ? t('Ativar som') : t('Silenciar')}>
            {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
        </div>
      )}
      <button type="button" className="music-icon-button" onClick={() => setOpen((o) => !o)}
        aria-label="Volume" title="Volume" aria-expanded={open} aria-controls={open ? 'music-volume-pop' : undefined}>
        <Icon size={18} />
      </button>
    </div>
  );
}

function PlayButton({ size = 16, className = 'music-play' }: { size?: number; className?: string }) {
  const { playing, starting, toggle } = useAudio();
  const t = useT();
  const active = playing || starting;
  return (
    <button type="button" className={className} onClick={toggle}
      aria-label={active ? t('Pausar trilha sonora') : t('Tocar trilha sonora')} title={active ? t('Pausar') : t('Tocar')}>
      {starting ? <Loader2 size={size} className="animate-spin" />
        : active ? <Pause size={size} fill="currentColor" /> : <Play size={size} fill="currentColor" className="translate-x-px" />}
    </button>
  );
}

export function AudioPlayer() {
  const { playing, starting, blocked, error, audio, track, position, total, canSkip, next, previous } = useAudio();
  const t = useT();
  const [element, setElement] = useState<HTMLAudioElement | null>(null);
  useEffect(() => setElement(audio.current), [audio]);
  const { time, duration } = usePlayback(element);
  const [minimized, setMinimized] = useLocalStorage('sbr:player-min', false);
  const reduce = useReducedMotion();

  const progress = duration ? Math.min(100, (time / duration) * 100) : 0;
  const status = t(error ? 'Trilha indisponível' : blocked ? 'Toque para ouvir' : starting ? 'Carregando…' : playing ? 'Tocando agora' : 'Pausado');
  const motionProps = reduce ? {} : {
    initial: { opacity: 0, scale: 0.9, y: 8 },
    animate: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring' as const, stiffness: 420, damping: 32 } },
    exit: { opacity: 0, scale: 0.92, y: 8, transition: { duration: 0.12 } },
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {minimized ? (
        <motion.aside key="mini" {...motionProps} className="music-mini" aria-label={t('Trilha sonora (minimizada)')}
          data-playing={playing || undefined} style={{ '--val': progress + '%' } as CSSProperties}>
          <button type="button" className="music-mini-ball" onClick={() => setMinimized(false)}
            aria-label={`${t('Abrir player')} — ${track.title}, ${status.toLowerCase()}`} title={t('Abrir player')}>
            <img className="music-ball" src={asset('images/steel-ball.webp')} alt="" width={34} height={34} />
          </button>
          <PlayButton size={14} className="music-play music-play-sm" />
        </motion.aside>
      ) : (
        <motion.aside key="full" {...motionProps} className="music-player" aria-label={t('Trilha sonora')} data-playing={playing || undefined}>
          <div className="music-head">
            <img className="music-ball" src={asset('images/steel-ball.webp')} alt="" width={44} height={44} />
            <div className="music-meta">
              <p className="music-title">{track.title}</p>
              <p className="music-status">
                {playing && <span className="music-eq" aria-hidden><i /><i /><i /></span>}
                <span className="music-status-text">{status}</span>
                <span className="music-subtitle">{track.subtitle}</span>
              </p>
            </div>
            <div className="music-transport-inline">
              {canSkip && <button type="button" className="music-icon-button" onClick={previous} aria-label={t('Música anterior')} title={t('Anterior')}><SkipBack size={17} fill="currentColor" /></button>}
              <PlayButton size={15} />
              {canSkip && <button type="button" className="music-icon-button" onClick={next} aria-label={t('Próxima música')} title={t('Próxima')}><SkipForward size={17} fill="currentColor" /></button>}
            </div>
            <VolumeControl />
            <button type="button" className="music-icon-button music-minimize" onClick={() => setMinimized(true)}
              aria-label={t('Minimizar player')} title={t('Minimizar')}>
              <ChevronDown size={18} />
            </button>
          </div>

          <div className="music-controls">
            <button type="button" className="music-icon-button" onClick={previous} disabled={!canSkip} aria-label={t('Música anterior')} title={t('Anterior')}>
              <SkipBack size={16} fill="currentColor" />
            </button>
            <PlayButton />
            <button type="button" className="music-icon-button" onClick={next} disabled={!canSkip} aria-label={t('Próxima música')} title={t('Próxima')}>
              <SkipForward size={16} fill="currentColor" />
            </button>
            {total > 1 && <span className="music-queue" aria-label={t('Faixa {n} de {total}', { n: position, total })}>{position}/{total}</span>}
          </div>

          <div className="music-progress">
            <span>{clock(time)}</span>
            <input type="range" min={0} max={duration || 0} step={0.1} value={Math.min(time, duration || 0)} disabled={!duration}
              aria-label={t('Posição da música')} aria-valuetext={t('{a} de {b}', { a: clock(time), b: clock(duration) })}
              onChange={(e) => { if (element) element.currentTime = Number(e.target.value); }}
              style={{ '--val': progress + '%' } as CSSProperties} />
            <span>{clock(duration)}</span>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
