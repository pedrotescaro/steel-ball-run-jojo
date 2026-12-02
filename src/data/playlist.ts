export interface Track {
  id: string;
  title: string;
  subtitle: string;
  /** Path inside `public/`. */
  src: string;
}

/**
 * Soundtrack queue. Drop audio files in `public/audio/` with the names below.
 * Tracks whose file is missing are skipped automatically, so the player keeps working
 * with only the files that exist.
 */
export const playlist: Track[] = [
  { id: 'theme', title: 'Steel Ball Run', subtitle: 'Tema principal', src: 'audio/steel-ball-run.mp3' },
  { id: 'opening', title: 'SPIN', subtitle: 'Kroi · Opening', src: 'audio/opening.mp3' },
];
