/* Night School FM • Cut the plates once, offset them by hand */
(() => {
'use strict';
const ink='#171812',red='#ef401b',paper='#f4e8ca',tau=2*Math.PI;
let seed=885;
const r=()=> (seed=seed*16807%2147483647)/2147483647;
function plate(size=1700) {
 let c=document.createElement('canvas'); c.width=c.height=size;
 let g=c.getContext('2d'); g.scale(size/1000,size/1000);
 g.translate(500,500);g.lineCap=g.lineJoin='round'; return g
}
function layer(g) {
 function path(p,col=ink,w=0) {
  if(typeof p==='string')p=new Path2D(p);
  g.fillStyle=g.strokeStyle=col;
  if(w){g.lineWidth=w;g.stroke(p)}else g.fill(p)
 }
 function arc(x,y,rad,col,w=0,a=0,b=tau){let p=new Path2D();p.arc(x,y,rad,a,b);path(p,col,w)}
 function box(x,y,w,h,col=ink){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function label(str,x,y,h,w,col=ink) {
  g.save();g.translate(x,y);g.font='900 80px Arial, sans-serif';
  const m=g.measureText(str);g.scale(w/m.width,h/(m.actualBoundingBoxAscent||60));g.fillStyle=col;
  g.fillText(str,0,0);g.restore()
 }
 function plough(a,b,count,width=2,flip=false,col=ink) {
  for(let j=0;j<count;j++){
   let t=(j+.5+r()*.22)/count,x=a.map((v,i)=>v*(1-t)+b[i]*t+r()*.94);
   let p=new Path2D();p.moveTo(x[0],x[1]);p.bezierCurveTo(...x.slice(2));
   path(p,col,Math.max(.33,width*(flip?1-t:t)**.7*(.5+.7*r())+.35))
  }
 }
 function hatch(p,slope,pitch=6,bow=0,weight=2,col=ink){
  g.save();g.clip(new Path2D(p));g.rotate(slope);
  for(let j=-540;j<550;j+=pitch) {
   let q=new Path2D(); q.moveTo(-580,j);q.quadraticCurveTo(0,j+bow+r()*.9,580,j);
   path(q,col,weight*(.74+.5*r()))
  }g.restore()
 }
 return {path,arc,box,label,plough,hatch}
}
function disc(){
 let g=plate(), {arc,path,box,label}=layer(g);arc(0,0,427,red);
 for(let i=0;i<41;i++){
  const rad=147+i*6.8;
  arc(0,0,rad,ink,i%8===0?2.7:1.25+.6*Math.sin(i*.75));
  const a=1.5+r()*.3;arc(0,0,rad,paper,r()*1.3+.5,a,a+.49+r()*.33);
  arc(0,0,rad,paper,r()+.5,a+Math.PI,a+Math.PI+.26+r()*.27)
 }
 for(let j=0;j<640;j++){let a=r()*tau,R=170+r()*245;arc(0,0,R,r()<.5?paper:ink,.45+r()*.58,a,a+r()*.035)}
 return g.canvas
}
function auricle() {
 let g=plate(),{arc,box,path,label,plough,hatch}=layer(g);
 g.rotate(.155);g.translate(-12,-4);
 let shell='M-209 95C-224 75 -257 -31 -258 -110C-265 -303 -146 -406 7 -409C165 -414 289 -303 290 -141C295 7 201 91 170 161C127 263 94 401 -61 405C-160 411 -187 318 -167 241C-156 198 -204 172 -205 145Q-212 124 -209 95Z';
 g.save();g.translate(17,8);path(shell,ink);path(shell,ink,12);g.restore();
 path(shell,paper);path(shell,ink,9);
 g.save();g.clip(new Path2D(shell));
 plough([-199,41,-301,-310,-60,-426,122,-370],[-206,153,-339,-263,-109,-500,176,-391],16,4);
 plough([73,-398,396,-294,193,40,135,127],[106,-402,438,-290,263,42,142,187],14,4);
 plough([-141,204,-207,422,43,407,106,260],[-179,146,-262,465,81,432,128,271],17,5);
 plough([86,253,114,215,123,167,164,111],[136,294,147,225,130,186,206,94],15,4);
 hatch('M-250 39Q-316 -320 -90 -381Q-258 -240 -226 -14Z',-1,6,-45,2);
 hatch('M-184 234Q-194 407 28 365L136 265L78 422L-245 433Z',-.7,6,70,2);
 const ridge='M-210 33C-348 -383 121 -464 222 -233C312 -29 120 61 93 184C128 -13 240 -64 165 -191C102 -307 -180 -270 -203 -91Q-210 -53 -210 33Z';
 path(ridge);
 plough([-209,33,-271,-112,-223,-290,-54,-318],[-216,70,-285,-90,-238,-299,-47,-347],9,3.8);
 plough([-217,-68,-208,-326,157,-386,203,-150],[-218,-32,-158,-322,160,-297,205,-128],13,2.45,false,paper);
 plough([42,-330,305,-287,233,-38,150,37],[12,-359,313,-345,258,-50,154,68],12,2.7,false,paper);
 plough([79,-249,207,-202,183,-40,110,91],[132,-294,269,-222,207,-25,132,77],17,3.4);
 plough([69,-54,140,36,60,117,17,187],[112,-145,235,-24,154,91,46,216],25,3.8);
 hatch('M97 -222C209 -217 234 -61 111 84Q143 -114 97 -222Z',-.38,7,80,1.45);
 plough([-179,-40,-218,-218,-14,-275,120,-204],[-126,0,-188,-72,-53,-272,75,-173],16,3.2,true);
 path('M-169 -1C-210 -213 -40 -293 98 -212C-36 -237 -79 -110 -82 -62Q-104 -139 -61 -192Q-151 -157 -169 -1Z');
 plough([-96,-84,-74,-194,21,-235,107,-202],[-78,-53,-12,-157,66,-212,125,-154],15,3.6,true);
 plough([-124,-12,-37,-41,22,-203,102,-171],[-132,24,18,4,34,-154,144,-129],15,3.3,true);
 path('M-44 -50C-26 -125 74 -203 108 -141C31 -143 5 -81 -44 -50Z');
 plough([-54,-49,12,-149,93,-176,109,-126],[-75,-61,6,-205,122,-205,133,-105],12,3.3,true);
 let bowl='M-91 82C-195 28 -95 -33 -42 -26C14 -22 26 -42 27 -80C147 63 1 133 -10 231C-124 255 -102 159 -84 119Q-78 96 -91 82Z';
 path(bowl);
 plough([-169,39,-112,-72,3,56,14,-95],[-173,28,-154,-48,-24,-22,42,-112],13,4,true);
 plough([36,-82,143,14,18,137,-18,226],[64,-91,195,42,57,147,21,251],16,3.2,true);
 plough([23,30,79,91,-31,117,-45,217],[49,-33,116,67,-19,144,-12,212],9,2.7,true,paper);
 plough([-167,24,-149,107,-50,46,-118,164],[-114,48,-64,41,-18,71,-90,146],15,2.2,false,paper);
 path('M-200 65C-178 29 -91 65 -119 141C-123 81 -185 107 -200 65Z');
 plough([-205,91,-158,94,-146,211,-165,249],[-210,47,-125,88,-66,153,-139,251],20,3.9,true);
 plough([-154,152,-66,199,-166,311,22,283],[-151,216,-158,274,-109,393,60,265],22,2.7,true);
 plough([-117,215,-119,287,-21,297,42,212],[-123,166,-104,236,-36,312,99,121],16,4);
 hatch('M-179 200C-47 312 -55 241 22 229L-58 282L-132 272L-191 248Z',-.6,5,115,1.8);
 path('M-158 256C-154 405 8 393 71 273C7 374 -135 373 -158 256Z');
 plough([-89,327,55,360,90,180,107,111],[-106,340,79,389,101,211,156,75],15,2.8);
 plough([-171,-181,-128,-226,-79,-237,-49,-233],[-144,-147,-108,-172,-90,-196,-53,-205],10,2.4,true);
 // Inking speckle concentrated along cartilage
 for(let i=0;i<13000;i++) {
  let a=r()*tau,x=-15+278*(r()**.44)*Math.cos(a),y=-4+421*(r()**.46)*Math.sin(a);
  box(x,y,.55+r()*1.8,.46+r()*1.86,r()<.67?ink:paper)
 }
 g.restore();return g.canvas
}
function pencil(){
 let g=plate(),{path,arc,label,box,hatch}=layer(g);
 g.translate(-96,79);g.rotate(-.52);g.scale(.93,.93);
 path('M4 0L151 -47H653L665 -36V36L653 47H151Z',paper);
 path('M4 0L151 -47H653L665 -36V36L653 47H151Z',ink,6);
 path('M7 0L64 -19L57 -7L72 3L61 16Z');
 hatch('M59 8L157 20V46L61 15Z',-.91,4,2,2.7);
 hatch('M63 -15L156 -46V-28L60 -7Z',-.91,5,2,1.5);
 path('M153 -44H616V44H153Q131 29 156 13Q129 -7 157 -18Q131 -31 153 -44Z',red);
 path('M153 15H588V44H153Q134 30 153 15Z',ink);
 path('M153 -15H578V-12H153Z',ink);
 path('M156 -35H588V-32H156Z',paper);
 label('NIGHT  SCHOOL    ★    2B',190,7,17,306);
 for(let j=0;j<9;j++)box(538+j*6,-43,j%3===0?5:3,86);
 box(590,-43,65,86);box(593,-43,5,86,paper);box(608,-33,34,4,paper);
 return g.canvas
}
function waves(){
 let g=plate(),{path}=layer(g);
 for(let i=-1;i<=1;i++){
  g.save();g.translate(-238,96);g.rotate(i*.56-.35);
  const p='M-18 -3L-112 12L-89 -13L-238 8L-70 -46L-90 -21Z';
  path(p,ink,8);path(p,paper);g.restore();
 }return g.canvas
}
window.printCover=canvas=>{
 let vinyl=disc(),ear=auricle(),lead=pencil(),bolts=waves(),g=canvas.getContext('2d');
 return (time,x=0,y=0,accent=0)=>{
  g.setTransform(canvas.width/1000,0,0,canvas.height/1000,canvas.width/2,canvas.height/2);
  g.clearRect(-500,-500,1000,1000);
  function stamp(plate,dx,dy,angle,scale) {
   g.save();g.translate(dx,dy);g.rotate(angle);g.scale(scale,scale);g.drawImage(plate,-500,-500,1000,1000);g.restore()
  }
  stamp(vinyl,-x*7,-y*7,time*.045,1);
  stamp(ear,x*7,y*7+Math.sin(time*.9)*3,Math.sin(time*.8)*.012,1+.018*accent);
  stamp(lead,x*18-9*accent,y*18+Math.cos(time*1.4)*5+4*accent,Math.sin(time*1.1)*.022,1);
  stamp(bolts,x*24-11*accent,y*25,0,.984+Math.sin(time*2.8)*.016+.033*accent)
 }
}
})();

