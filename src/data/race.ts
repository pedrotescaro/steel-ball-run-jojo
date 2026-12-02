import type { Stage } from '../types';

/** Stage data from the race results tables (JoJo's Bizarre Encyclopedia — "Steel Ball Run (Race)"). */
export const stages: Stage[] = [
  {
    n: 1, label: '1st Stage', title: '15,000 Meters',
    from: 'San Diego (praia)', to: 'Igreja de Santa Maria Novella', start: '25 set. 1890, 10h',
    distance: '15 km', chapters: 'Caps. 5–12', participants: 3852,
    winner: 'Sandman', winnerId: 'sandman', podium: ['Sandman', 'Diego Brando', 'Pocoloco'],
    leader: 'Sandman', coords: [-116.6, 32.95],
  },
  {
    n: 2, label: '2nd Stage', title: 'Across the Arizona Desert',
    from: 'Santa Maria Novella', to: 'Monument Valley', start: '26 set. 1890',
    distance: '1.200 km', chapters: 'Caps. 13–28', participants: 3770,
    winner: 'Diego Brando', winnerId: 'diego-brando', podium: ['Diego Brando', 'Johnny Joestar', 'Sandman'],
    leader: 'Diego Brando', coords: [-110.1, 37.0],
  },
  {
    n: 3, label: '3rd Stage', title: 'Rocky Mountain Breakdown',
    from: 'Monument Valley', to: 'Cañon City', start: '14 out. 1890',
    distance: '510 km', chapters: 'Caps. 28–32', participants: 2469,
    winner: 'Hot Pants', winnerId: 'hot-pants', podium: ['Hot Pants', 'Johnny Joestar', 'Diego Brando'],
    leader: 'Diego Brando', coords: [-105.2, 38.45],
  },
  {
    n: 4, label: '4th Stage', title: 'Little Tomb on the Wide, Wide Prairie',
    from: 'Cañon City', to: 'Kansas City', start: '19 out. 1890',
    distance: '1.250 km', chapters: 'Caps. 33–40', participants: 1918,
    winner: 'Norisuke Higashikata', winnerId: 'norisuke-higashikata-i', podium: ['Norisuke Higashikata', 'Pocoloco', 'Gyro Zeppeli'],
    leader: 'Diego Brando / Sandman (empate)', coords: [-94.6, 39.1],
  },
  {
    n: 5, label: '5th Stage', title: 'Illinois Skyline',
    from: 'Kansas City', to: 'Chicago', start: '9 nov. 1890',
    distance: '780 km', chapters: 'Caps. 40–45', participants: 441,
    winner: 'Pocoloco', winnerId: 'pocoloco', podium: ['Pocoloco', 'Norisuke Higashikata', 'Hot Pants'],
    leader: 'Pocoloco', coords: [-87.6, 41.9],
  },
  {
    n: 6, label: '6th Stage', title: 'Michigan Lakeline',
    from: 'Chicago', to: 'Mackinaw City', start: '23 nov. 1890',
    distance: '690 km', chapters: 'Caps. 45–55', participants: 374,
    winner: 'Gyro Zeppeli', winnerId: 'gyro-zeppeli', podium: ['Gyro Zeppeli', 'Johnny Joestar', 'Pocoloco'],
    leader: 'Pocoloco', coords: [-84.7, 45.8],
  },
  {
    n: 7, label: '7th Stage', title: 'Philadelphia Triangle',
    from: 'Mackinaw City', to: 'Filadélfia', start: '7 dez. 1890',
    distance: '~1.300 km', chapters: 'Caps. 56–60', participants: 61,
    winner: 'Diego Brando', winnerId: 'diego-brando', podium: ['Diego Brando', 'Norisuke Higashikata', 'Pocoloco'],
    leader: 'Pocoloco', coords: [-75.2, 39.95],
  },
  {
    n: 8, label: '8th Stage', title: 'Both Sides Now',
    from: 'Filadélfia', to: 'Union Beach', start: '28 dez. 1890',
    distance: '140 km', chapters: 'Caps. 60–91', participants: 52,
    winner: 'Sloop John B', winnerId: 'sloop-john-b', podium: ['Sloop John B', 'Diego Brando', 'Norisuke Higashikata'],
    leader: 'Pocoloco', coords: [-74.2, 40.45],
  },
  {
    n: 9, label: 'The Final', title: 'Manhattan Rhapsody',
    from: 'Union Beach', to: 'Trinity Church, Nova York', start: '19 jan. 1891',
    distance: '13 km', chapters: 'Caps. 91–94', participants: 45,
    winner: 'Sloop John B', winnerId: 'sloop-john-b', podium: ['Sloop John B', 'Pocoloco', 'Norisuke Higashikata'],
    leader: 'Pocoloco', coords: [-74.01, 40.71],
  },
];

export const raceFacts = {
  start: 'San Diego, 25 de setembro de 1890',
  finish: 'Trinity Church, Nova York — 19 de janeiro de 1891',
  distance: '~6.000 km',
  entryFee: 'US$ 1.200 por participante',
  prize: 'US$ 50 milhões ao campeão',
  points: '1º 100 pts · 2º 50 · 3º 40 · 4º 35 · 5º 30 …',
};
