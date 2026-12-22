// The sky only needs thumbnails. Each experiment creates its own player or
// interactive scene once opened, and releases it before the next one mounts.
const root = '/tea-room/art/candy/'
const film = (name) => ({clip: 'candy-machine/' + name})
function sphere(id, view, moving = false) {
  return {
    panorama: root + id + '-pano.webp', view,
    motionSphere: moving ? root + id + '-motion.webp' : undefined
  }
}
function piece(id, title, kind, story, cue, media) {
  const path = root + id
  return {id, title, kind, story, cue, src:path+'.webp', thumb:path+'-sm.webp', ...media}
}

export const candy = [
  piece('036', 'Ichigo and the snail', 'One continuous take',
    'How long can a video model tell one story before it starts repeating itself? I gave it a single opening picture. It made all 600 frames in one pass on my laptop’s 8 GB graphics card. At 30 seconds the same joke started happening twice.',
    'Watch the snail wait for Ichigo to notice it. The payoff takes almost the full 25 seconds.',
    film('ichigo-snail-25s')),

  piece('029', 'A town in gold leaf', '16 megapixels',
    'I wanted to know whether generating a huge picture would give me more to discover up close. The machine painted this six-panel Japanese folding screen at full size in 75 seconds. The tabby cats are acting out earlier Candy experiments.',
    'Follow the camera into the town. Look for the cat climbing a ladder to a black lantern.',
    film('folding-screen-tour')),

  piece('seasons', 'Four seasons in the garden', 'A year in one shot',
    'Could I change the season without changing the garden? I started with one grey scene. The machine painted 96 variations, shifting the trees a little further through the year each time, then joined them into a loop.',
    'Keep an eye on the same tree as the colours change and the year comes back around.',
    {src:'/tea-room/art/seasons.webp',thumb:'/tea-room/art/seasons-sm.webp',loop:'/tea-room/art/seasons-loop.webp'}),

  piece('099', 'Wind for the kite', 'Motion control',
    'I wanted to direct exactly when the kite lifts and where it flies. Both clips start with the same picture, words and random seed. On the left, I also gave the video model a simulation of wind pulling a kite and string in Blender.',
    'Compare the first second on both sides. The guided kite catches the gust on cue. Watch how closely it holds that path as the shot goes on.',
    {study:true}),

  piece('068', 'The reader in the window', '256× zoom',
    'There’s a book in this room, a canal in the book and a reader across the water. In the first picture that window is only a few yellow pixels. At each step, AI repainted a smaller patch and invented the detail you’d see up close.',
    'Zoom into the book. Switch to the original pixels at the same magnification to see what the eight new paintings added.',
    {study:true}),

  piece('073', 'A rare strike', 'Branching animation',
    'I wanted Jefrie to surprise me even after I’d seen every move. Thirteen short clips share three poses. As each move ends, the player rolls the dice among clips that begin in that pose. I weighted the lightning strike to appear about once an hour.',
    'Let it choose a path, or take over and call down the lightning yourself.',
    {strike:true}),

  piece('049', 'Walking into a painting', 'Depth and motion',
    'How do you make Jefrie belong in a room that’s just a painting? AI estimated the distance to every surface. For every frame, the machine compared that map with Jefrie’s distance from the camera to work out which parts of her 3D model to hide.',
    'Drag to follow Jefrie. Watch her feet meet the floor and her legs disappear behind the table.',
    sphere('049',[0,-8,75],true)),

  piece('033', 'One leaf in Ohori Park', '4,096× zoom',
    'This started with a single maple leaf on a pond. Twelve times, AI painted beyond the edges of the previous picture, doubling the view each time. I lined them up to see how far the camera could travel without a cut.',
    'Watch the leaf shrink to a speck. Can you spot where one painting gives way to the next?',
    film('leaf-to-park-zoom')),

  piece('052', 'At arm’s length', '360° portrait',
    'Most panoramas put the interesting things in the distance. I wanted to meet Ichigo at the bow of a boat. The machine painted the whole world around her, then used a character reference to repaint her face in a flat view and fit it back into the sphere.',
    'Drag to turn away and back. Watch what happens to her face as it moves to the edge of your view.',
    sphere('052',[0,4,86])),

  piece('087', 'A light for Nettle Pye', 'Interactive lighting',
    'Nettle is a flat painting. I asked AI to take the light out of it, then estimate which way each tiny surface faces. The browser uses that second image, called a normal map, to light every quill as if it were sculpted in clay.',
    'Move your pointer over Nettle or use the arrow keys. Watch the quills facing the light brighten while the others fall into shadow.',
    {relight:true,src:root+'nettle.webp',thumb:root+'nettle-sm.webp'}),

  piece('074', 'Land speed record', 'Motion graphics',
    'I wanted perfectly legible numbers that still felt like part of an AI film. I drew the speed in code, matched the pink and teal inks, then tracked the tortoise frame by frame to cut its moving silhouette out of the lettering.',
    'Watch the 0.3 km/h readout slip behind the shell. That tiny overlap puts the type on the road.',
    {clip:'tea/candy/land-speed-record'}),

  piece('050', 'A shadow on the workshop floor', 'Light and shadow',
    'A rover can look pasted on even with its wheels in exactly the right place. I turned the painted workshop’s depth map into an invisible 3D room. In Blender, the painting lights PAWN and a copy of the floor catches the rover’s moving shadow.',
    'Drag to follow PAWN and look just under the wheels. The shadow changes shape as the rover moves across the floor.',
    sphere('050',[64,-40,64],true)),

  piece('090', 'Lanterns on the river', 'Spatial sound',
    'Can you find your way around a painting by ear? I gave the grill, handbell, wind chimes and boat engine their own sound and a position in the market. The browser moves each sound around your head as you turn.',
    'Turn on audio, ideally with headphones. Drag until the bell sounds straight ahead, then turn away and listen to it pass behind you.',
    sphere('090',[114,-12,73])),

  piece('082', 'Story time', 'Narration and camera',
    'I wanted the camera to follow the storyteller’s voice. The machine painted two 16-megapixel pages, then matched the timing of individual words to places in the scene. Each camera move lands just as the narrator names the next detail.',
    'Listen for the badger, the round window and Ottoline on her ladder. Each gets a turn in the frame.',
    {clip:'tea/candy/story-time',narrated:true})
]
