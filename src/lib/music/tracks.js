// The queue, in the order it plays, and the names the pressed files go by (scripts/music/press.mjs).
export const tracksOf = (m) => [...m.sets, ...m.singles, ...m.night, ...m.gallery, ...m.tapes, ...m.racer, m.musicBox];

export const slugOf = (track) => track.audio.split('/').pop().replace(/\.\w+$/, '');

// Changes when a release needs pressing again: another recording, another length or other movements.
export function hashOf({ audio, duration, movements = [] }) {
  let h = 5381;
  for (const c of JSON.stringify([audio, duration, movements.map(([t]) => t)])) h = (h * 33 ^ c.charCodeAt(0)) >>> 0;
  return h.toString(36);
}

// Every picture the page shows small. An SVG is small already.
export const artOf = (m) => [...new Set([...tracksOf(m), ...m.films].map((t) => t.art).filter((a) => a && !a.endsWith('.svg')))];

export const clipUrl = (track, clips, i) => `/media/music/walls/${slugOf(track)}-${i}-${clips[i]}.mp3`;
