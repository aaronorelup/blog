// Numbered by the artist's selection. Keep display names separate from
// generation filenames. Only include pictures available in the public build.
const garden='/labs/tea-room/tests/garden-gallery/img/pictures/'
const wallpaper='wallpapers-nobody-saw'
function artwork(id,title,w=1920,h=1086) {
  const path='/tea-room/art/'+String(id).padStart(2,'0')
  return {title,w,h,src:path+'.webp',thumb:path+'-sm.webp'}
}
const characters=[
  {
    character:'Jefrie',
    story:'You’ve met her in the games. I found Jefrie by accident, trying to draw BloodTailor. Her tail weighs more than she does. Watch her jump and you’ll see the tail launch her into the air.'
  },
  {
    character:'BloodTailor',
    story:'BloodTailor was my gamertag at fourteen. Now he’s a blind man who can spin his own blood into a saw around his wrist. He’ll put himself between you and danger, even if you’re running from him.'
  },
  {
    character:'Echo',
    story:'In the Dead Letter Office, Echo keeps the last words of the dying. Each delivery costs one porcelain bead and a voice. When the last bead breaks, Echo gets to say one sentence of its own.'
  }
]
const highlights=[
  {title:'The first Jefrie',src:'/media/jefrie-lora/origin-01231.webp',w:1216,h:832,slug:'jefrie-lora'},
  {...artwork(2,'BloodTailor leaps the fence',1920,1072),weather:'rain',cast:true},
  {...artwork(3,'Echo in the Dead Letter Office'),slug:'echo-the-borrowed-voice'}
]
const sky=[
  artwork(6,'Ichigo and the snail'),
  artwork(12,'Kite at dawn'),
  artwork(14,'Siloam and Yusef'),
  artwork(15,'A night at the tea house'),
  artwork(16,'Siloam and Kite'),
  {title:'The Giga Run Airship Poster',src:garden+'the-giga-run.webp',thumb:garden+'s/the-giga-run.webp',w:1216,h:832},
  {title:'Jefrie on the Cage',src:'/media/'+wallpaper+'/sept-climbing.webp',w:960,h:540,slug:wallpaper,weather:'cage'},
  artwork(23,'Kite and Jefrie'),
  artwork(24,'BloodTailor at work'),
  artwork(25,'Noor’s move'),
  artwork(26,'The man with the cage',1433,1920),
  artwork(27,'Yusef and BloodTailor')
]
export const pictures=[...highlights.map((p,i)=>({...p,...characters[i]})),...sky]
