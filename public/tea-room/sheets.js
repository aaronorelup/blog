// Each room's own stylesheet, put before the tour's (head>[data-room]) when the room is first wanted. The build
// (scripts/build/tea-room.mjs) replaces these addresses with those of the minified, hashed copies.
const base = '/labs/tea-room/working/assets/css/chapters/'
const rooms = ['film','games','art','toybox','agents','learning','site']
export const sheets = Object.fromEntries(rooms.map(id => [id, base+id+'.css']))
