// The paintings and what moves in them. Every place is in percent of the painting, so it holds at any crop.
//   at      where to look when the frame is too narrow (a phone) or too low (an older set): [across, down]
//   hops    what jumps on the bass: [across, down, reach, strength]
//   props   what the music drives (src/scripts/house/props.js), each with its box [left, top, width, height] and z, how
//           near it is: .5 is the front of the room, -.5 the back wall. It leans with the painting by that much
//   alt     what is painted
// A painting with no entry here still hangs, still glows and still leans. Sizes and wall colours: room-art.json.
export const ROOMS = {
  kitchen: { at: [82, 50], hops: [[50.4, 91, 5, 1], [60.5, 93, 5, .8]],
    props: [{ kind: 'timer', box: [64.1, 41.6, 2.95, 3.1], z: .1 }],
    alt: 'A dark kitchen. The fridge is open and keeps a frosted saxophone, a trumpet and the eggs.' },
  landing: { at: [65, 48], hops: [[70.5, 45, 7, .5], [43.5, 32, 6, .5]],
    props: [{ kind: 'floor', box: [62.6, 5.6, 6, 5.5], z: .15 }],
    alt: 'An elevator holds its red doors open for a double bass. A piano keyboard rolls out of it like a carpet.' },
  tickets: { at: [70, 50], hops: [[48, 73, 9, .5]],
    props: [27.69, 33.59, 39.41, 45.31].map((top, i) => ({ kind: 'beat', nth: i, box: [74.4, top, 3.95, 4.4], z: -.11 })),
    alt: 'A closed counter with four empty chairs. A ticket machine with four lamps lets its paper run through all of them.' },
  studio: { at: [66, 48], hops: [[73, 65, 6, .7], [45, 63, 6, 1], [84, 65, 6, 1], [62, 16, 6, .9]], props: [],
    alt: 'Sheet music and tissues fly around a microphone, a sampler and a box of tissues on a stool.' },
  seats: { at: [76, 49], hops: [[78.6, 84, 5, 1.7]],
    props: [{ kind: 'sign', box: [54.3, 18, 21.2, 10.7], z: -.4 }],
    alt: 'Nine audience seats in a television studio. A spotlight is on number eight. Two shoes tap by themselves.' },
  station: { at: [70, 46], hops: [[76, 53, 6, .8], [45.5, 53, 4, .6]],
    props: [36.4, 40.75].flatMap((top, row) => [66.65, 69.05, 71.5].map((left, i) => ({ kind: 'line', nth: row * 3 + i, box: [left, top, 1.3, 2.7], z: -.17 }))),
    alt: 'A night radio booth with shelves of records. All six lines on the switchboard are lit and the receiver is off the hook.' },
  class: { at: [50, 50], hops: [[50, 86, 26, .7]], props: [],
    alt: 'A drawing class. The easel holds a drawing of an ear, and eight different shoes stand in a row.' },
  hall: { at: [50, 50], hops: [[49, 76, 12, .4]], props: [],
    alt: 'An empty dance hall. Five loudspeakers lean in towards one wooden chair with a tie on it.' },
  'cold-room': { at: [52, 50], hops: [[49, 50, 14, .8]], props: [],
    alt: 'A frozen fish market. One salmon waits on the scale beside a gavel and a bell.' },
  study: { at: [56, 50], hops: [[86, 74, 12, .7]], props: [],
    alt: 'A study where a giant pencil sharpener has buried the drum kit in shavings.' },
  hotel: { at: [52, 50], hops: [[20, 58, 12, .5]], props: [],
    alt: 'A grand hotel lobby. A microphone stands alone in a golden elevator.' },
  screening: { at: [69, 40], hops: [], props: [],
    alt: 'A small red cinema with two rows of seats and a popcorn cart.' },
  lobby: { at: [60, 48], hops: [[38, 78, 9, .4]], props: [],
    alt: 'A lobby on a rainy night with a bicycle, letterboxes and a vending machine that sells cassettes.' },
  garage: { at: [62, 60], hops: [[45, 68, 14, .5], [80.5, 58, 9, .5]], props: [],
    alt: 'A garage under the building. A red racer with a jet engine is parked beside a jukebox.' },
  boiler: { at: [66, 50], hops: [[52, 45, 8, .5]], props: [],
    alt: 'A boiler room. A music box feeds a long strip of punched paper through all the pipes.' },
  vacant: { at: [66, 45], hops: [], props: [{ kind: 'cover', box: [57.4, 11.5, 16.6, 38.7], z: -.37 }],
    alt: 'A room somebody has just moved into. The record hangs above the turntable and nothing else is unpacked.' },
  roof: { at: [62, 45], hops: [[42.5, 72, 7, .5]], props: [], alt: '' },
  'roof-day': { at: [62, 45], hops: [], props: [], alt: '' },
};
