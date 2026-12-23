// Which painting a release hangs in, and the small sums the music page's parts share.
import ART from '../../data/room-art.json' with { type: 'json' };

export const clock = (s) => Math.floor(Math.round(s) / 60) + ':' + String(Math.round(s) % 60).padStart(2, '0');

// A release without a painting moves into the empty room, and its cover goes on the wall.
export function roomOf({ room }) {
  const name = ART[room] ? room : 'vacant';
  return { name, wall: ART[name].wall };
}
