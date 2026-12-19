window.sketch=(key,example)=>{
const yes=example,A=yes?'#dcff64':'#ff795f',B='#93eff0',G='#52646b',D='#111619',W='#efeee4';let out='';
const mark=(shape,p,fill,extra='')=>out+='<'+shape+' '+p+' fill="'+fill+'" '+extra+'/>';
const circle=(x,y,r,c=B)=>mark('circle',`cx="${x}" cy="${y}" r="${r}"`,c);
const box=(x,y,w,h,c=B)=>mark('rect',`x="${x}" y="${y}" width="${w}" height="${h}"`,c);
const line=(x,y,u,v,c=G,w=2)=>mark('line',`x1="${x}" y1="${y}" x2="${u}" y2="${v}"`,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round"`);
const poly=(p,c=B)=>mark('polygon','points="'+p+'"',c);
const type=(x,y,t,c=W)=>out+='<text font-family="monospace" text-anchor="middle" font-size="11" x="'+x+'" y="'+y+'" fill="'+c+'">'+t+'</text>';
const eye=(x,y,r,c=B)=>{circle(x,y,r,c);circle(x,y,.63*r,D);circle(x+r*.18,y-r*.18,r*.2,W)};
const loop=(n,f)=>{for(let i=0;i<n;i++)f(i)};
const body=(x,y,c=A)=>{circle(x,y-26,8,c);line(x,y-14,x,y+2,c,12);line(x,y,x-8,y+21,c,5);line(x,y,x+7,y+21,c,5)};
box(0,0,300,145,D);
switch(key){
case 'shape':circle(150,60,24,A);poly('120,94 150,71 180,94 184,128 116,128',A);if(yes){poly('132,53 138,16 185,5 157,23 161,45',A);line(165,91,211,54,A,20)}else{circle(142,58,2,D);circle(158,58,2,D);line(144,70,155,70,D,2)}break;
case 'space':body(148,81);line(148,70,yes?210:159,87,A,10);line(yes?210:159,87,yes?177:154,42,A,10);if(yes)poly('165,69 195,78 177,55',B);break;
case 'repeat':case 'hierarchy':loop(15,i=>{const x=i%5*51+48,y=28+43*Math.floor(i/5);if(key==='repeat'&&!yes){if(i%3===0)box(x-10,y-10,20,20,G);else if(i%3===1)circle(x,y,7,A);else poly(`${x-11},${y+8} ${x},${y-12} ${x+11},${y+8}`,B)}else eye(x,y,i===7&&yes&&key==='hierarchy'?21:14,!yes||i===7?A:key==='hierarchy'?G:B)});break;
case 'scale':eye(150,65,60,A);if(yes){box(25,95,250,44,G);loop(9,i=>box(35+i*27,100,12,9,W));body(113,115,B)}break;
case 'shade':case 'shine':case 'poly':{
const id=key+(yes?'t':'f');out+='<defs><radialGradient id="'+id+'" cx="35%" cy="32%" r="70%"><stop stop-color="'+B+'"/><stop offset="1" stop-color="#24414f"/></radialGradient></defs>';
if(key==='poly'&&yes){poly('94,61 121,20 173,20 206,55 195,99 154,128 106,111',B);poly('94,61 158,73 121,20',W);poly('94,61 106,111 158,73',G);poly('158,73 206,55 195,99 154,128 106,111','#378891');poly('121,20 158,73 173,20',A)}
else if(key==='shade'&&yes){circle(150,72,56,G);out+='<path d="M 109,110 A 56,56 0 0,1 194,37 Q 138,35 109,110" fill="'+B+'"/>'}
else if(key==='shine'){[76,220].forEach((x,i)=>{circle(x,79,49,'url(#'+id+')');circle(x+(yes&&i?22:-22),58,9,W);line(x+(i?54:-54),16,x+(i?35:-35),35,A,3)})}
else{circle(150,72,56,'url(#'+id+')');if(key==='poly')loop(9,i=>box(120+(i%3)*20,42+Math.floor(i/3)*20,19,19,i%2?G:B))}
break}
case 'value':box(23,23,254,100,yes?'#383e42':'#777');circle(150,73,32,yes?W:'#888');break;
case 'stage':loop(5,i=>{if(i!==2)body(45+i*53,yes?85:70+16*(i%2),yes?G:B)});body(151,80);if(!yes)loop(15,i=>circle(23+i*18,23+Math.sin(i*2)*20,5,A));break;
case 'perspective':body(150,88);[74,225].forEach(x=>{out+='<g transform="translate('+x+' 76) scale('+(yes?.93:.45)+')">';body(0,0,B);out+='</g>'});line(50,113,245,113);break;
case 'angle':out+='<g transform="rotate('+(yes?-19:0)+' 150 72)">';box(16,92,269,40,G);line(15,91,285,91,B);out+='<g transform="rotate('+(yes?0:-24)+' 150 88)">';body(150,69);out+='</g></g>';break;
case 'ortho':loop(7,i=>line(35+38*i,126,yes?35+38*i:119+i*10,16,B));loop(5,i=>{let y=16+(yes?i*27:110*(i*i/16)),l=yes?0:84*(126-y)/110;line(35+l,y,263-l,y,G)});break;
case 'spacing':line(26,68,274,68,G);loop(9,i=>circle(26+(yes?Math.pow(i/8,2):i/8)*248,68,5,i===0||i===8?W:A));type(38,108,'1');type(266,108,'9');break;
case 'anticipate':loop(3,i=>{const x=72+i*74;out+='<g transform="translate('+x+' 100) rotate('+(i===0?0:i===1?(yes?-33:0):39)+')">';body(0,-20,i===1?A:B);out+='</g>'});line(38,102,268,102);break;
case 'overlap':case 'phase':loop(3,i=>{for(let t=0;t<238;t++){let y=33+i*38,x=t+30;let f=u=>y+Math.sin((u-(yes?i*21:0))*(yes||key==='overlap'?.049:.04+.014*i))*13;line(x,f(t),x+1,f(t+1),i===1?B:A,2)}});line(150,10,150,135,W,1);break;
case 'plant':line(20,110,280,110);loop(3,i=>{let x=100+50*i;circle(x,38,11,i===1?A:G);line(x,53,x,72,B,10);let end=yes?150:x;line(x,72,end,106,B,5);line(end-4,107,end+10,107,A,6)});break;
case 'step':loop(4,i=>{const x=i*57+35,y=110-i*22;line(x,y,x+57,y-(yes?0:22),B,3);if(yes)line(x+57,y,x+57,y-22,G);circle(x,y,5,A)});break;
case 'cut':case 'smash':loop(4,i=>{box(7+73*i,26,67,93,i<2?G:yes?W:G);if(i<2||!yes){circle(40+73*i,72,16,i<2?B:A)}if(i>=2&&yes)box(23+73*i,54,35,35,D);if(!yes&&key==='cut'&&[1,2].includes(i))box(28+i*73,60,26,24,'#fff7')});break;
case 'lower':case 'ui':body(152,67,B);box(37,81,226,37,G);if((key==='lower')===yes){box(10,98,213,30,A);type(115,117,key==='lower'?'MINISTRY OF TIME':'POINTS   003',D)}else{box(191,42,82,49,A);box(219,90,23,19,A);type(232,72,'003',D)}break;
case 'odd':box(45,14,210,118,W);box(60,30,180,18,D);type(150,43,'NEW HIRE FORM');type(150,80,yes?'CHOOSE YOUR DOOM':'CHOOSE YOUR SHIFT',D);[0,1,2].forEach((i)=>circle(115+i*35,105,9,['#ff583f','#00809a','#a1be16'][i]));break;
}return '<svg aria-hidden="true" viewBox="0 0 300 145">'+out+'</svg>';
};
