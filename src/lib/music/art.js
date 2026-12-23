// Covers and posters are made large for their own pages. The music page asks for a small copy (scripts/music/art.mjs),
// and for the picture itself while there is none.
import small from '../../data/music-art.json' with { type: 'json' };

export const thumbOf = (art) => (small[art] ? `/music/art/${small[art]}.webp` : art);
