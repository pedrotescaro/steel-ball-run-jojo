import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { playlist, type Track } from '../data/playlist';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { asset } from '../lib/asset';

interface AudioState {
  playing: boolean;
  starting: boolean;
  blocked: boolean;
  error: boolean;
  volume: number;
  muted: boolean;
  toggle: () => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  /** The track loaded in the player. */
  track: Track;
  /** Position of the current track among the playable ones (1-based) and how many there are. */
  position: number;
  total: number;
  /** True when more than one track can be played, so previous/next make sense. */
  canSkip: boolean;
  next: () => void;
  previous: () => void;
  /** The underlying <audio> element, for progress and seeking. */
  audio: RefObject<HTMLAudioElement | null>;
}

const Ctx = createContext<AudioState | null>(null);
const FADE_MS = 450;

export function AudioProvider({ children }: { children: ReactNode }) {
  const player = useRef<HTMLAudioElement>(null);
  const fade = useRef(0);
  const request = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [starting, setStarting] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [error, setError] = useState(false);
  const [storedVolume, setVolumeState] = useLocalStorage('sbr:volume', 0.45);
  const [muted, setMuted] = useLocalStorage('sbr:muted', false);
  const [wantsMusic, setWantsMusic] = useLocalStorage('sbr:music', true);
  const [storedTrack, setStoredTrack] = useLocalStorage('sbr:track', playlist[0].id);
  // Tracks whose file could not be found or decoded; they are left out of the queue.
  const [missing, setMissing] = useState<string[]>([]);
  const volume = typeof storedVolume === 'number' && Number.isFinite(storedVolume) ? Math.min(1, Math.max(0, storedVolume)) : 0.45;
  const target = muted ? 0 : volume;
  const currentTarget = useRef(target);
  currentTarget.current = target;

  const queue = playlist.filter((t) => !missing.includes(t.id));
  const playable = queue.length ? queue : playlist.slice(0, 1);
  const track = playable.find((t) => t.id === storedTrack) ?? playable[0];
  const index = playable.indexOf(track);
  const canSkip = playable.length > 1;

  const fadeTo = useCallback((audio: HTMLAudioElement, to: number, after?: () => void) => {
    cancelAnimationFrame(fade.current);
    const from = audio.volume;
    const start = performance.now();
    function step(now: number) {
      // rAF timestamps can precede `start`, so keep progress and volume inside [0, 1].
      const progress = Math.min(1, Math.max(0, (now - start) / FADE_MS));
      audio.volume = Math.min(1, Math.max(0, from + (to - from) * progress));
      if (progress < 1) fade.current = requestAnimationFrame(step);
      else after?.();
    }
    fade.current = requestAnimationFrame(step);
  }, []);

  const play = useCallback((manual: boolean) => {
    const audio = player.current;
    if (!audio) return;
    const pending = ++request.current;
    cancelAnimationFrame(fade.current);
    if (audio.paused) audio.volume = 0;
    if (audio.error) audio.load();
    setStarting(true);
    setError(false);
    setBlocked(false);
    audio.play().then(() => {
      if (pending !== request.current) return;
      setStarting(false);
      setPlaying(true);
      if (manual) setWantsMusic(true);
      fadeTo(audio, currentTarget.current);
    }).catch((reason: unknown) => {
      if (pending !== request.current) return;
      setStarting(false);
      setPlaying(false);
      const policy = reason instanceof DOMException && reason.name === 'NotAllowedError';
      setBlocked(policy);
      setError(!policy);
    });
  }, [fadeTo, setWantsMusic]);

  const initialPreference = useRef(wantsMusic);
  useEffect(() => {
    if (initialPreference.current) play(false);
    return () => { request.current += 1; cancelAnimationFrame(fade.current); };
  }, [play]);

  // Check which queued files actually exist, so a track that has not been added yet never shows
  // up as "next". The dev server and static hosts answer unknown paths with the HTML app shell,
  // so anything that is not served as audio counts as missing.
  useEffect(() => {
    const controller = new AbortController();
    playlist.forEach((t) => {
      fetch(asset(t.src), { method: 'HEAD', signal: controller.signal }).then((res) => {
        const type = res.headers.get('content-type') ?? '';
        if (!res.ok || type.includes('text/html')) setMissing((list) => list.includes(t.id) ? list : [...list, t.id]);
      }).catch(() => { /* offline or aborted: let the <audio> element decide */ });
    });
    return () => controller.abort();
  }, []);

  // Browsers refuse sound before the visitor interacts with the page. If the opening autoplay was
  // refused, start the soundtrack on the first click, tap or key press instead.
  useEffect(() => {
    if (!blocked || !wantsMusic) return;
    const start = () => play(false);
    const events = ['pointerdown', 'keydown', 'touchstart'] as const;
    events.forEach((name) => window.addEventListener(name, start, { once: true, passive: true }));
    return () => events.forEach((name) => window.removeEventListener(name, start));
  }, [blocked, wantsMusic, play]);

  useEffect(() => {
    const audio = player.current;
    if (audio && playing) fadeTo(audio, target);
  }, [playing, target, fadeTo]);

  // When the track changes while music is on, keep playing with the new one.
  const resume = useRef(false);
  const loadedTrack = useRef(track.id);
  useEffect(() => {
    if (loadedTrack.current === track.id) return;
    loadedTrack.current = track.id;
    if (resume.current) play(false);
  }, [track.id, play]);

  const goTo = (step: number) => {
    if (!canSkip) return;
    resume.current = playing || starting || blocked;
    setStoredTrack(playable[(index + step + playable.length) % playable.length].id);
  };

  const next = () => goTo(1);
  const previous = () => {
    const audio = player.current;
    // Like any music app: "previous" first rewinds the current song if it is a few seconds in.
    if (audio && audio.currentTime > 3) { audio.currentTime = 0; return; }
    goTo(-1);
  };

  const onEnded = () => { if (canSkip) goTo(1); };

  const onError = () => {
    const others = playable.filter((t) => t.id !== track.id);
    if (!others.length) { setError(true); return; }
    // Skip a broken file instead of stopping the soundtrack.
    resume.current = playing || starting;
    setMissing((list) => list.includes(track.id) ? list : [...list, track.id]);
  };

  const toggle = () => {
    const audio = player.current;
    if (!audio) return;
    if (playing || starting) {
      const pauseRequest = ++request.current;
      setWantsMusic(false);
      setPlaying(false);
      setStarting(false);
      setBlocked(false);
      fadeTo(audio, 0, () => { if (pauseRequest === request.current) audio.pause(); });
    } else play(true);
  };

  return (
    <Ctx.Provider value={{
      playing, starting, blocked, error, volume, muted, toggle,
      setVolume: setVolumeState, toggleMute: () => setMuted((m) => !m),
      track, position: index + 1, total: playable.length, canSkip, next, previous, audio: player,
    }}>
      <audio ref={player} src={asset(track.src)} preload="auto" loop={!canSkip} onEnded={onEnded} onError={onError} />
      {children}
    </Ctx.Provider>
  );
}

export function useAudio() {
  const state = useContext(Ctx);
  if (!state) throw new Error('useAudio must be used inside AudioProvider');
  return state;
}
