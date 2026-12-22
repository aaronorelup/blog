import { candy } from './candy.js'

// Keep the numbered originals available alongside their moving editions.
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
const wallpaper=(motion,title)=>({
  title,motion,w:1920,h:1080,slug:'wallpapers-nobody-saw',
  src:'/tea-room/art/wallpapers/'+motion+'.webp'
})
const highlights=[
  wallpaper('jefrie','Jefrie cooking in the rain'),
  {...wallpaper('bloodtailor','BloodTailor leaps the fence'),cast:true},
  {...artwork(3,'Echo in the Dead Letter Office'),slug:'echo-the-borrowed-voice'}
]
const sky=[
  artwork(4,'Crimson Reaper in the Rain',1216,832),
  artwork(5,'Demonic Reaper in the Rain',1216,832),
  artwork(6,'Ichigo and the snail'),
  artwork(7,'Cat girl in forest stream',1024,1024),
  artwork(8,'Boots in the creek',1024,1024),
  artwork(9,'Roots by the water',1024,1024),
  artwork(10,'The family thread',1280,720),
  artwork(11,'Scythe Duel Painted Darker',1920,1080),
  artwork(12,'Kite at dawn'),
  artwork(13,'Dancing close',1344,768),
  artwork(14,'Siloam and Yusef'),
  artwork(15,'A night at the tea house'),
  artwork(16,'Siloam and Kite'),
  artwork(17,'At the iron dome',1433,1920),
  artwork(18,'The Giga Run Airship Poster',1216,832),
  artwork(19,'Jefrie on the Cage',1920,1080),
  artwork(20,'Grinning jester under the dome',1068,1472),
  artwork(21,'Walking Together',1920,808),
  artwork(22,'Hooded figure in rain',1920,1080),
  artwork(23,'Kite and Jefrie'),
  artwork(24,'BloodTailor at work'),
  artwork(25,'Noor’s move'),
  artwork(26,'The man with the cage',1433,1920),
  artwork(27,'Yusef and BloodTailor'),
  artwork(28,'Cracked bell mask',1344,768),
  artwork(29,'Kite on the hillside',1920,1072),
  artwork(30,'PAWN at the workbench'),
  artwork(31,'Echo and the broken bell'),
  artwork(32,'At the water’s edge'),
  artwork(33,'BloodTailor mends a sleeve'),
  artwork(34,'Kite’s weapon'),
  artwork(35,'Jefrie at the counter'),
  artwork(36,'By the campfire'),
  artwork(37,'Yusef’s lantern'),
  artwork(38,'Jefrie, boxed',1920,1920),
  artwork(39,'Noor in the galley'),
  artwork(40,'Basil’s portrait',1433,1920),
  artwork(41,'Kite and BloodTailor'),
  artwork(42,'Siloam',1433,1920),
  artwork(43,'Ichigo’s afternoon'),
  artwork(44,'Jefrie and her scythe',1433,1920),
  artwork(45,'A snail at the seaside',1920,1079),
  artwork(46,'Ichigo in the yellow boat',1920,1079),
  artwork(47,'Adventurers at the tea house',1664,928),
  artwork(48,'Context Window',1280,720),
  artwork(49,'Jefrie in the rain',1920,1313),
  artwork(50,'Great tree above the fog',1920,1371),
  artwork(51,'Winter cross and willows',1000,714),
  artwork(52,'Jefrie and BloodTailor',960,540),
  artwork(53,'Watermelon parade and typewriter',1024,1024),
  artwork(54,'Laughing boy in the tree',1024,1536),
  artwork(55,'Fox-eared reaper under the dome',1216,832),
  artwork(56,'Jefrie in red',1216,832),
  artwork(57,'A field of daisies',1920,1080),
  artwork(58,'Arcade street',1920,1080),
  artwork(59,'Jefrie reading in her coil',1920,1080),
  artwork(60,'Ichigo at the beach',1920,1440),
  artwork(61,'The red mask',1216,832),
  artwork(62,'A boot on the long table',1920,1920),
  artwork(63,'Horn tower in the wasteland',1344,768),
  artwork(64,'The bookshop is open late',1216,832),
  artwork(65,'Yusef chooses the road',1344,768),
  artwork(66,'A gentle touch',1920,1920),
  artwork(2,'BloodTailor leaps the fence · Original',1920,1073)
]
const experiments=[{
  title:'Four seasons in the garden',src:'/tea-room/art/seasons.webp',thumb:'/tea-room/art/seasons-sm.webp',
  story:'I started with one grey garden and asked AI to paint it 96 times. Each frame takes the trees a little further into the next season.',w:1344,h:768,
  loop:'/tea-room/art/seasons-loop.webp'
},{
  id:'087',title:'A light for Nettle Pye', w:1024,h:1536,relight:true,
  src:'/tea-room/art/candy/nettle.webp',thumb:'/tea-room/art/candy/nettle-sm.webp',
  story:'Move the light over Nettle’s quills. This is one flat painting. A second image tells the light which way each little surface faces.'
},...candy]
export const pictures=[
  ...highlights.map((p,i)=>({...p,...characters[i]})),...sky,
  ...experiments.map(p=>({...p,slug:'candy-machine',experiment:true})),
  artwork(1,'Serpentine Reaper in the Ruins',1920,1288)
]
const group=(start,count)=>({start,count,pages:Math.ceil(count/23)})
export const skyGroups=[group(highlights.length,sky.length),group(highlights.length+sky.length,experiments.length)]

// Shuffle without replacement. The order lasts for the visit, so paging
// back, changing rooms or closing a lantern never loses the chosen picture.
export function shuffleSky({start,count}) {
  for (let i=count-1;i>0;i--) {
    const a=start+i,b=start+Math.floor(Math.random()*(i+1))
    ;[pictures[a],pictures[b]]=[pictures[b],pictures[a]]
  }
}
shuffleSky(skyGroups[0])
