/**
 * Name inspirations are written as `“Song”, de Artist`. When one names a song, link it to a
 * Spotify search for that song and artist, which opens the track in the app or on the web.
 */
const SONG = /^[“"](.+?)[”"],\s+(?:de|do|da|dos|das)\s+(.+)$/;
/** Or a band / musician: `A banda Led Zeppelin`, `O guitarrista Ritchie Blackmore`. */
const ARTIST = /^(?:a banda|o grupo|o músico|o guitarrista|o vocalista|o cantor|a cantora)\s+(.+)$/i;

const search = (query: string) => 'https://open.spotify.com/search/' + encodeURIComponent(query);

export function spotifySearch(namesake: string) {
  const text = namesake.trim();
  const song = SONG.exec(text);
  if (song) {
    const [, title, artist] = song;
    return { label: `“${title}”, de ${artist}`, url: search(`${title} ${artist}`) };
  }
  const artist = ARTIST.exec(text);
  if (artist) return { label: artist[1], url: search(artist[1]) };
  return null;
}

function SpotifyMark() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden>
      <circle cx="12" cy="12" r="12" fill="#1ed760" />
      <path d="M6.6 9.4c3.6-1.1 7.9-.8 11 1M7.2 12.5c3-.9 6.4-.6 9 .9M7.8 15.4c2.4-.6 4.9-.4 6.9.7"
        fill="none" stroke="#121212" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** The inspiration text, plus a "listen on Spotify" pill when it names a song or an artist. */
import { useI18n } from '../i18n';

export function SongInspiration({ namesake }: { namesake: string }) {
  const { t, tc } = useI18n();
  const song = spotifySearch(namesake);
  if (!song) return <>{tc(namesake)}</>;
  return (
    <span className="song-inspiration">
      <span>{tc(namesake)}</span>
      <a className="song-link" href={song.url} target="_blank" rel="noreferrer"
        aria-label={t('Ouvir {song} no Spotify (abre em nova aba)', { song: tc(namesake) })}>
        <SpotifyMark /> {t('Ouvir no Spotify')}
      </a>
    </span>
  );
}
