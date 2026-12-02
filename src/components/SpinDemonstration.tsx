import { animate, useInView, useMotionValue, useMotionValueEvent, useReducedMotion } from 'framer-motion';
import { Pause, PersonStanding, Play, RotateCcw } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { asset } from '../lib/asset';
import { Horseshoe } from './Icons';
import { useT } from '../i18n';

export type SpinMode = 'steel' | 'gold' | 'wrecking' | 'horse';
export type SpinStep = { name: string; explanation: string };

const duration = 5.4;
const steelBallArtwork = asset('images/spin/steel-ball.webp');
const stepPositions = [0.12, 0.52, 0.9] as const;
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const spiral = 'M83 218 A160 160 0 0 1 243 58 A99 99 0 0 1 342 157 A61 61 0 0 1 281 218 A38 38 0 0 1 243 180 A23 23 0 0 1 266 157 A15 15 0 0 1 281 172 A8 8 0 0 1 273 180';
const diagramLabels: Record<SpinMode, string> = {
  steel: 'Uma esfera gira em torno do próprio eixo, avança e transmite a rotação ao alvo.',
  gold: 'Dentro de um retângulo áureo, a espiral passa por quadrados de tamanhos cada vez menores.',
  wrecking: 'A esfera maior lança satélites menores. Um deles passa ao lado do alvo e transmite uma onda.',
  horse: 'O movimento vai do galope aos estribos, passa pelo cavaleiro e chega à esfera.',
};

function SteelBallDrawing({ x, y, angle, satellites = false }: {
  x: number;
  y: number;
  angle: number;
  satellites?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g data-spin-rotor transform={`rotate(${angle})`}>
        <image href={steelBallArtwork} x="-42" y="-41" width="84" height="83" />
        {satellites && (
          <g fill="#f4b5dc" stroke="#331d36" strokeWidth="1.5">
            <circle cx="-10" cy="-16" r="5" />
            <circle cx="20" cy="14" r="5" />
            <circle cx="-23" cy="10" r="4" />
          </g>
        )}
      </g>
    </g>
  );
}

function BallTransfer({ mode, position }: { mode: 'steel' | 'wrecking'; position: number }) {
  const t = useT();
  const wrecking = mode === 'wrecking';
  const flight = clamp((position - .30) / .46);
  const release = clamp((position - .44) / .48);
  const impact = clamp((position - .72) / .23);
  const x = 90 + (wrecking ? 153 : 251) * flight;
  return (
    <>
      <path className="spin-guide" d="M90 129H391" strokeDasharray="4 6" />
      <path className="spin-guide" d="M391 79V186M397 91V174" />
      <path className="spin-accent" d={`M90 129H${x}`} strokeOpacity=".65" />
      <path className="spin-guide" d="M59 91a49 49 0 0 1 62-1m-4-9 4 9-10 0" />
      <SteelBallDrawing x={x} y={129} angle={position * (wrecking ? 910 : 1180)} satellites={wrecking && release === 0} />
      {wrecking && (
        <g fill="#f4b5dc">
          {[-1, 0, 1].map((lane) => {
            const satelliteX = x - 12 + (154 + lane * 14) * release;
            const satelliteY = 127 + (lane * 44 - 26) * release;
            return <circle key={lane} cx={satelliteX} cy={satelliteY} r="5" opacity={release > 0 ? 1 : 0} />;
          })}
        </g>
      )}
      <g className="spin-accent" opacity={impact}>
        <path d="M382 107q22 22 0 44m-10-56q31 33 0 67" />
      </g>
      <text x="90" y="215" textAnchor="middle">{t('Esfera')}</text>
      <text x="388" y="215" textAnchor="middle">{t('Alvo')}</text>
    </>
  );
}

function GoldenSpiralChart({ position }: { position: number }) {
  const t = useT();
  const trace = clamp((position - .17) / .70);
  return (
    <>
      <path className="spin-guide" d="M83 45h259m-259-4v8m259-8v8" />
      <text x="212" y="29" textAnchor="middle">{t('Proporção áurea · 1,618…')}</text>
      <g className="spin-guide" opacity={position < .31 ? .85 : .56}>
        <rect x="83" y="58" width="259" height="160" />
        <path d="M243 58v160M243 157h99M281 157v61M243 180h38M266 157v23" />
      </g>
      <path className="spin-guide" d={spiral} strokeDasharray="4 5" />
      <path className="spin-accent" d={spiral} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - trace} strokeLinecap="round" />
    </>
  );
}

function MountedTransfer({ position }: { position: number }) {
  const t = useT();
  const energyX = 81 + 298 * position;
  return (
    <>
      <path className="spin-guide" d="M81 133H379" strokeDasharray="4 6" />
      <path className="spin-accent" d={`M81 133H${energyX}`} strokeOpacity=".8" />
      <rect x="53" y="105" width="56" height="56" rx="9" className="spin-station" />
      <rect x="201" y="105" width="56" height="56" rx="9" className="spin-station" />
      <Horseshoe x={63} y={115} size={36} color="var(--color-sky)" />
      <PersonStanding x={210} y={114} size={38} color="var(--color-sky)" />
      <circle cx={energyX} cy="133" r="5.5" className="spin-energy" />
      <SteelBallDrawing x={379} y={133} angle={clamp((position - .54) / .46) * 940} />
      <text x="81" y="209" textAnchor="middle">{t('Galope')}</text>
      <text x="229" y="209" textAnchor="middle">{t('Cavaleiro')}</text>
      <text x="379" y="209" textAnchor="middle">{t('Esfera')}</text>
    </>
  );
}

export function SpinDemonstration({ mode, steps }: { mode: SpinMode; steps: readonly [SpinStep, SpinStep, SpinStep] }) {
  const t = useT();
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const progress = useMotionValue(0);
  const figure = useRef<HTMLElement>(null);
  const previewed = useRef(false);
  const visible = useInView(figure, { amount: .25 });
  const reduce = useReducedMotion();
  const slider = useId();
  const active = position < .33 ? 0 : position < .66 ? 1 : 2;
  const finished = position >= 1;

  useMotionValueEvent(progress, 'change', setPosition);

  useEffect(() => {
    if (!visible || reduce || previewed.current) return;
    previewed.current = true;
    setPlaying(true);
  }, [visible, reduce]);

  useEffect(() => {
    if (!playing || !visible || reduce) return;
    const animation = animate(progress, 1, {
      duration: (1 - progress.get()) * duration,
      ease: 'linear',
      onComplete: () => setPlaying(false),
    });
    return () => animation.stop();
  }, [playing, visible, reduce, progress]);

  function seek(value: number) {
    previewed.current = true;
    setPlaying(false);
    progress.jump(value);
  }

  function toggle() {
    if (playing) progress.stop();
    if (finished) progress.jump(0);
    setPlaying(!playing);
  }

  const PlayIcon = playing ? Pause : finished ? RotateCcw : Play;

  return (
    <figure className="spin-figure" ref={figure} aria-label={t('Demonstração do Spin')}>
      <svg className="spin-diagram" viewBox="0 0 460 245" role="img" aria-label={t(diagramLabels[mode])}>
        {mode === 'gold' ? <GoldenSpiralChart position={position} /> :
          mode === 'horse' ? <MountedTransfer position={position} /> :
          <BallTransfer mode={mode} position={position} />}
      </svg>
      <div className="spin-transport">
        {!reduce && (
          <button className="spin-play" type="button" onClick={toggle}>
            <PlayIcon size={17} aria-hidden /> {playing ? t('Pausar') : finished ? t('Repetir') : t('Reproduzir')}
          </button>
        )}
        <label className="spin-scrubber" htmlFor={slider}>
          <span className="sr-only">{t('Progresso da demonstração')}</span>
          <input id={slider} type="range" min="0" max="100" value={Math.round(position * 100)}
            aria-valuetext={steps[active].name} onChange={(event) => seek(Number(event.target.value) / 100)} />
        </label>
      </div>
      <figcaption className="spin-caption">
        <div className="spin-steps" role="group" aria-label={t('Etapas da demonstração')}>
          {steps.map((step, index) => (
            <button key={step.name} type="button" aria-pressed={active === index} onClick={() => seek(stepPositions[index])}>{step.name}</button>
          ))}
        </div>
        <p>{steps[active].explanation}</p>
      </figcaption>
    </figure>
  );
}
