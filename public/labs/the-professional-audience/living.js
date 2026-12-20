/* The Professional Audience / film & live print edition. All times follow the audio. */
;(()=>{'use strict';
const T=Math.PI*2,P=Math.PI,{sin,cos,abs,min,max,floor,sqrt,exp,pow}=Math;
const W='#ffedc2',B='#171412',R='#ee381e',U='#1542ad',J='#ffaebb',G='#ffb408',C='#62d5ce',V='#d4ee30',M='#fb67a4',S='#e6dfb6'
const textures={"0:paid":[11,3,357,165],"0:by":[11,177,522,165],"0:palm":[11,351,423,165],"0:yen":[11,525,240,152],"0:ap":[11,686,400,197],"0:stereo":[11,892,1632,148],"0:request":[11,1049,1592,101],"0:ch0":[11,1159,1622,122],"1:floor":[11,3,1010,147],"1:our":[11,159,1172,147],"1:guest":[11,315,615,145],"1:floorj":[11,469,1575,152],"1:solo":[11,630,1617,127],"1:ch1":[11,766,1631,106],"2:nose":[11,3,608,148],"2:bya":[11,160,515,143],"2:race":[11,312,800,199],"2:race2":[11,520,1065,171],"2:post":[11,700,231,145],"2:won":[11,854,186,158],"2:vs":[11,1021,284,143],"2:ch2":[11,1173,1627,125],"3:fora":[11,3,862,143],"3:comp":[11,155,1045,182],"3:rio":[11,346,1635,120],"3:rio2":[11,475,1633,158],"3:ch3":[11,642,1618,145],"4:smile":[11,3,505,160],"4:money":[11,172,1621,139],"4:eight":[11,320,789,199],"4:dent":[11,528,1641,94],"4:teeth":[11,631,1619,113],"4:count":[11,753,989,172],"4:mini":[11,934,383,197],"4:ch4":[11,1140,1626,125],"5:draw":[11,3,719,165],"5:fear":[11,177,363,165],"5:drawj":[11,351,1547,119],"5:ch5":[11,479,1631,105],"6:other":[11,3,698,146],"6:side":[11,158,1148,146],"6:fr":[11,313,1640,114],"6:ch6":[11,436,1613,146],"7:nobody":[11,3,989,184],"7:watch":[11,196,1009,184],"7:watchj":[11,389,1576,120],"7:ch7":[11,518,1622,134],"8:over":[11,3,308,149],"8:time":[11,161,289,146],"8:trainj":[11,316,1198,201],"8:trainsec":[11,526,799,200],"8:trainno":[11,735,520,145],"8:ch8":[11,889,1608,149],"9:sign":[11,3,698,171],"9:off":[11,183,462,171],"9:free":[11,363,1534,149],"9:album":[11,521,1638,126],"9:now":[11,656,1519,145],"9:ap":[11,810,400,197],"9:fin":[11,1016,202,200],"9:ch9":[11,1225,1617,150]}, images=Object.create(null),sprites=['seat shoe','shoe','horse cabbage','heart shoe','grin bell','ear knock','accordion dancer','dancer','train','seat dancer shoe'];
const starts=[0,128,236,332,460,580,708,820,940,1060,1200];
let g,i,t,b,k,n,v,h,l,d,A,s,X,Y,still,opts;
const sat=x=>max(0,min(1,x)),E=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)},frac=x=>x-floor(x),rnd=x=>frac(sin(396.463*x+341.67)*43758.5453);
const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
function dot(x,y,r,c){if(r<=0)return;g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,T);g.fill()}
function ring(x,y,r,w,c){if(r<=0||w<=0)return;g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.arc(x,y,r,0,T);g.stroke()}
function line(x,y,X,Y,w,c){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
function poly(p,c){g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let u=2;u<p.length;u+=2)g.lineTo(p[u],p[u+1]);g.closePath();g.fill()}
function pic(name,x,y,w,r=0,a=1,ht=0){
 let fr=textures[i+':'+name],img=images[(fr?i+'-type':name)+'.webp'];if(!img||!w||a<=0)return;
 let H=ht||abs(w)*(fr?fr[3]/fr[2]:img.height/img.width);
 g.save();g.translate(x,y);if(r)g.rotate(r);if(a!==1)g.globalAlpha*=sat(a); if(w<0){g.scale(-1,1);w=-w}
 if(fr)g.drawImage(img,...fr,-w*.5,-H*.5,w,H);else g.drawImage(img,-w*.5,-H*.5,w,H);g.restore();
}
function off(x,y,angle=0){g.save();g.translate(x,y);if(angle)g.rotate(angle)}
function rays(x,y,a,r1,r2,N,arc,w,c){off(x,y,a);let step=arc/N;for(let u=0;u<N;u++){line(r1,0,r2,0,w,c);g.rotate(step)}g.restore()}
function sparks(x,y,p,q,c){if(p>0.015){off(x,y,q);for(let j=0;j<8;j++){let e=j%2?34:84;poly([0,-3,e*p,0,0,3],c);g.rotate(T/8)}g.restore()}}
function star(x,y,rad,n,r,c,ir=.7){let points=[];for(let z=0;z<n*2;z++){let aa=z*P/n+r,rr=z%2?rad*ir:rad;points.push(x+rr*cos(aa),y+rr*sin(aa))}poly(points,c)}
function grid(x,y,r,c,j=10,rows=6){for(let r0=0;r0<rows;r0++)for(let u=0;u<j;u++)dot(x+u*r*3+(r0%2)*r*1.5,y+r0*r*2.6,r*(1-.8*r0/rows),c)}
function palm(x,y,size,p,ang=0){off(x,y,ang);for(let side of [-1,1]){let r=side*(.23-p*.319);off(side*.31*size,0,r);pic(side<0?'palmL':'palmR',0,size*.1,size);g.restore()}g.restore()}
function audience(x,y,size,count,gap,arc=0){for(let j=0;j<count;j++){let a=(j-(count-1)/2),c=abs(a)/(count/2),r=sin(b*P-.36*j);let p=max(s.clap,sat(.4*n+.7*r+.18),A),q=rnd(j);palm(x+a*gap+X*20,y-size*(.12*r+.35*p+.42*q+.25*A)+Y*12-arc*c*c,size*(.72+q*.32),p,.23*(q-.5)+.09*sin(b*P/2+j))}}
function clapFX(){
 for(let q of opts.claps||[]){let f=q.age;if(f<0||f>1.3)continue;let x=1920*q.x,y=1080*q.y;
 g.save();g.globalAlpha=1-E(.24,.84,f);let z=1-(1-sat(f*1.3))**3
 if(still){ring(x,y,36,5,R);g.restore();continue}
 let a=rnd(floor(300*q.x))*T;
 for(let u=0;u<14;u++){
 let th=a+T*u/14,rr=z*(140+155*rnd(75+u))+30,xx=x+rr*cos(th),yy=y+rr*sin(th)+280*f*f;
 off(xx,yy,th+f*(6+u));rect(-14,-6,29,12,[B,G,W,R][u%4]);g.restore()}
 ring(x,y,25+z*150,9*(1-z),W);palm(x,y+62-145*z,76*(.8+z*.5),1-E(.04,.24,f),.2*sin(f*17));g.restore();
 }
}
function files(j){return ['paper','palmL','palmR',j+'-type',...sprites[j].split(' ')].map(n=>n+'.webp')}
function paid(){
 let center=1382-X*15,cy=498-Y*20,sa=s.hit,bar=b/4;
 rect(0,0,1920,1080,W);poly([0,899,1920,735,1920,1080,0,1080],G);
 dot(center,cy,616,G);dot(center,cy,555,B);ring(center,cy,589,4,B);
 for(let j=0;j<72;j++){
 let u=j*T/72+t*.042, r=516-(j%3===0?44:0)-41*(.5+.5*sin(u*11+t*5))*(.25+.75*l)-10*h;
 line(center+r*cos(u),cy+r*sin(u),center+543*cos(u),cy+543*sin(u),j%3?4:10,j%3?W:R)
 }
 let bob=sin(b*P)*.6+k*.4;
 off(464-X*10,457-Y*12,-.056);
 pic('paid',-51,-212-10*k,676,0,1,292);pic('by',-51,2+7*n,674,0,1,112);
 pic('palm',-51,219+12*d,687,-.008,1,280);
 rect(-383,387,671,5,B);pic('request',-46,427,682,0,1,44);rect(-383,470,671,5,B);g.restore();
 let x=1320+18*X,y=511-24*bob+17*Y-19*A;
 let voices=115+v*32;
 for(let j=0;j<10;j++){
 let u=j*T/10-b*T/128,rad=318+14*sin(j+b*.6);
 let xx=x+cos(u)*rad, yy=y+sin(u)*rad;
 if(sin(u)<.65){dot(xx,yy,60,B);dot(xx,yy,51+sa*9,G);ring(xx,yy,40,2,B);
 pic('yen',xx,yy,59,u+P/2+sa*.2)}
 }
 pic('seat',x,y,551+16*d,.022*sin(b*P)); 
 let sign=t>41.85&&t<54||t>56.7&&t<59||t>99&&t<121;
 off(x+248+v*6,y-290-22*v,.16+.035*sin(t*7));
 rect(-118,-68,236,136,W);rect(-111,-61,222,122,sign?R:B);pic('ap',0,0,177,0,1,90);if(sign)rays(0,0,3.82,154,168+v*46,9,1.94,9,R);g.restore();
 let foot=sin(P*b*.5),pos=E(61,95,t);
 for(let j of [-1,1]){
 let up=max(0,j*foot),xx=x+j*167+X*32,yy=895+Y*17-(30+120*pos)*up-18*s.pitch*(j+1)-k*22-44*A;
 g.save();g.translate(xx,1014);g.scale(1,.105);dot(0,0,155-up*28,B);g.restore();
 pic('shoe',xx,yy,-j*309,.12*j-.18*j*up-.13*j*d);
 if(k>.2||A)rays(xx+172*j,yy,(j<0?P:0)-.56,26,33+60*max(k,A),4,1.48,7,B);
 }
 audience(1854,1055,195,3,188,100);audience(779,1133,144,3,138,12)
 off(253,1003,-.056);rect(-180,-28,368,56,B);pic('stereo',4,-2,326,0,1,34);g.restore();
 if(t>75&&t<84||t>99&&t<111){let z=s.chat;for(let p=0;p<3;p++)line(822+p*22,915,824+p*26,891-z*(34+p*13),8,R)}
}
function floorShow(){
 const dx=X*48,dy=Y*32;
 rect(0,0,1920,1080,'#192841');
 let z=E(60,106,t);
 off(960,540,-.202);
 rect(-1300,-80,2700,1100,C);
 for(let j=0;j<18;j++){
 let x=((j*237+b*46+dx+5604)%2700)-1450,y=-600+42*j;
 rect(x,y,130+202*rnd(j)+165*h,6+(j%3)*7,[R,C,W][j%3]);
 }
 let fx=530+dx*.45,fy=-76+dy*.5;
 dot(fx,fy,466,R);ring(fx,fy,428,5,B);
 for(let j=0;j<27;j++)line(fx,fy,fx+2350*cos(-.3+j*.15),fy+2350*sin(-.3+j*.15),4,B)
 for(let j=0;j<12;j++){let u=frac((j+b*.42)/12);rect(-1380,fy+970*u**2.3,2760,2+22*u*u,B)}
 for(let m=0;m<5;m++){
 let left=75+211*m,p=m%2?-1:1,ht=176+53*sin(.5*b*P+m)+27*d+46*max(0,p*sin(b*P))*(1+z);
 let low=334-20*m;
 rect(left,low-ht,211,ht,m%2?W:B);poly([left,low-ht,left-110,low-ht-64,left+97,low-ht-64,left+211,low-ht],m%2?B:W);
 poly([left-110,low-ht-64,left,low-ht,left,low,left-110,low-64],R);
 }
 off(-385+X*14,-115+Y*16,.045);g.scale(.855,.86);
 rect(-611,-396,1168,314,B);pic('floor',-3,-237-14*n,1066,0,1,254);
 rect(-596,-78,1115,182,C);pic('our',-12,9,1060,0,1,151);
 rect(-603,116,1170,339,R);pic('guest',-9,283+13*k,1092,0,1,295);
 rect(-615,460,911,93,B);pic('floorj',-147,506,818,0,1,62);g.restore();
 g.restore();
 let phase=b*P*.5,bc=cos(phase);
 for(let m=0;m<2;m++){
 let j=m?1:-1,foot=max(0,j*bc),u=foot*(1+.32*z),
 xx=1493+dx-73*j+100*j*sin(phase)-35*s.pitch,
 yy=446+181*j+dy-133*u-40*s.hit-55*A;
 off(xx,yy,.17*j+.14+.2*u+.08*d);
 for(let a=0;a<7;a++){let l=117+150*rnd(a)+h*59;rect(214+a*24,23*a-66,l,7,a%2?W:B)}
 pic('shoe',0,0,m?782:615);g.restore();
 if(foot<.1){rays(xx-278,yy+73,2.23,40,65+65*s.hit,6,1.64,11,W)}
 }
 off(1584,965,-.08);rect(-244,-49,488,95,W);pic('solo',0,0,440,0,1,52);g.restore()
}
function race(){
 let flash=exp(-abs(t-42)*11),win=E(38,42,t),lead=E(46,49,t),slip=sin(t*.7)*44;
 rect(0,0,1920,1080,W);
 for(let j=0;j<10;j++)rect(-30,98+j*93,2020,5,'#beab8d');
 rect(0,0,1920,101,R);rect(0,969,1920,128,B);
 for(let j=0;j<22;j++){let y=j*52,x=1550+X*33;rect(x+52*(j%2),y,52,52,B);rect(x+52*((j+1)%2),y,52,52,W)}
 for(let j=0;j<55;j++){let x=(4627*rnd(j)-b*151%2111+4110)%2144-410;let y=137+rnd(j+96)*800;rect(x,y,120+290*rnd(-j),3+7*(j%3===0),j%3===0?R:B)}
 let xx=581+slip+E(22,42,t)*184-lead*90+X*45,yy=615-46*abs(sin(b*P/2))-36*k+Y*22;
 dot(xx-81,yy,396,R);
 pic('horse',xx,yy,998,.093*sin(b*P/2)-.07);
 let x2=1262-79*sin(.38*t)+490*win+X*66,
 y2=752-108*abs(sin(b*P*.5+.46))-24*d+Y*44-80*A;
 if(t>42){x2=1513-83*sin(t*.47)+X*48}
 for(let j=0;j<6;j++){let u=frac(b*.34+j/6);dot(x2-145-320*u,y2+64*sin(j+u*3),max(.1,(1-u)*40),j%2?'#a7d336':B)}
 pic('cabbage',x2,y2,422+165*lead+22*s.hit,b*.34+.1*d);
 if(t>47.7){star(x2+133,y2-152,108+19*s.hit,14,.27,G);pic('won',x2+133,y2-152,111,-.15,1,97)}
 off(1383-X*23,206-Y*9,-.05);g.scale(.92,.85);
 rect(-451,-163,885,323,W);rect(-448,-169,883,12,B);
 pic('bya',-198,-88,475,0,1,127);pic('nose',10,77+6*n,853,0,1,167);
 rect(65,-148,375,116,R);pic('race',251,-92,316,0,1,78);g.restore();
 pic('race2',303,1022,490,0,1,68)
 for(let u=0;u<31;u++){let j=(u+floor(b*2))%31;rect(623+j*41,990,6,u%4===0?54+26*h:26,W)}
 if(t>=42&&t<42.17){g.globalAlpha=.59*flash;rect(0,0,1920,1080,W);g.globalAlpha=1}
}
function samba(){
 rect(0,0,1920,1080,'#093e44');
 const dx=X*38,dy=Y*24;let x=1322-dx,y=494-dy;
 let bh=.5+.42*sin(P*b);
 for(let j=0;j<34;j++){
 let a=j*T/34+b*.012;
 let u=80+30*sin(j*4+t*3),r=1900;
 let an=a+.11+.025*s.chord;
 poly([x,y,x+r*cos(a),y+r*sin(a),x+r*cos(an),y+r*sin(an)],[G,'#14655a','#06776e','#14655a'][j%4])
 }
 for(let j=0;j<5;j++){let p=frac(j/5+b*.074);ring(x,y,230+p*524,5+18*(1-p),j%2?B:W)}
 dot(x,y,444,B);dot(x,y,432,G);dot(x,y,396,W);
 for(let j=0;j<19;j++){
 let a=j*T/19+.064*t,q=j%2?s.air:l,r=456+q*72;
 off(x+cos(a)*r,y+sin(a)*r,a-.28);
 dot(0,0,22+16*q,B);dot(0,-5,19+15*q,j%3===0?G:R);line(-6,0,8,0,4,B);g.restore()
 }
 let heartX=1316+dx+25*sin(P*b*.5),heartY=532+dy-22*d-38*A;
 pic('heart',heartX,heartY,529+29*d+9*k,-.18+.045*sin(P*b));
 for(let a=0;a<3;a++){let u=frac(b*.32+a/3);sparks(1082-143*u+dx,358-202*u+dy,(1-u)*(.35+s.air),u*3,B);sparks(1526+164*u+dx,330-217*u+dy,(1-u)*(.2+l),u*3,R)}
 off(515-dx*.5,551-dy*.5,-.17);
 rect(-730,-164,1179,431,B);rect(-740,-183,1194,10,G);rect(-730,281,1189,10,G);
 pic('fora',-74,-42-17*n,750,0,1,224);
 pic('comp',-6,155+17*v,977,0,1,224);
 rect(-430,-292,658,84,G);pic('rio',-101,-251,595,0,1,44);
 rect(-262,297,697,77,G);pic('rio2',86,331,654,0,1,40);g.restore();
 for(let j of [-1,1]){let up=max(0,sin(b*P*.5)*j);pic('shoe',1365+j*239+dx,932-92*up-34*s.hit+dy*.5,-j*408,-j*(.13+.28*up))}
}
function ad(){
 let xx=965+X*41,yy=540+Y*19;
 let p=E(96,111,t),lift=floor(max(0,t-111.16)),jitter=s.cut*17*sin(t*94);
 rect(0,0,1920,1080,'#fff6da');
 for(let j=0;j<12;j++){let x=65+161*j-X*27;rect(x,-50,30,1230,'#b6e1e0');}
 rect(439,0,1044,1080,'#ffddd6');
 for(let m of [0,1]){
 let x=m?1684:227; off(x,0,jitter*.001);
 for(let n=0;n<6;n++){let y=frac(n/6-.059*b)*1190-42;poly([-90,y+18,0,y-67,90,y+18,90,y+66,0,y-16,-90,y+66],n%2?U:R)}
 g.restore()}
 let drift=14*sin(1.5*b)+jitter;
 off(xx,yy,-.035+.01*sin(b*.79));
 star(0,-6,589,28,b*.013,'#ffc03f',.83);
 pic('smile',0,-296+drift,1251,0,1,362);
 pic('grin',0,55-22*v-20*A,942+30*d+14*v,-.044+.04*sin(t*4));
 sparks(172,34,h*.8+.1,t*1.3,W);sparks(-161,-3,s.hit+.26,t,G)
 rect(-697,278,1394,148,W);pic('money',0,349+8*k,1331,0,1,103);g.restore()
 off(1496+X*52,433+Y*27-24*k,.22);
 star(0,0,210,20,.6,R,.83);pic('eight',4,-84,240,0,1,61);
 pic('bell',0,35-s.hit*29,235,.15*s.hit);if(s.hit>.08)rays(0,-20,3.8,194,215+s.hit*91,9,1.8,10,B);g.restore()
 off(428+X*42,562-57*s.hit+Y*25,-.124);
 dot(0,0,158,U);ring(0,0,143,6,W);dot(0,0,121,W);
 let num=t<111.16?8:max(0,8-lift);let u=textures['4:count'],sheet=images['4-type.webp'];if(sheet)g.drawImage(sheet,u[0]+u[2]*num/10,u[1],u[2]/10,u[3],-53,-89,106,179)
 g.restore();
 rect(0,993,1920,87,U);
 for(let j=0;j<4;j++){let a=(j*848+b*25)%3392-424;
 pic(j%2?'teeth':'dent',a,1034,715,0,1,49);dot(a+424,1033,18,R)}
}

/* Two faces of the same sheet. The ear on its front, a concertina behind. */
function fear(){
 const m=s.hit, cut=s.cut, off=(rnd(floor(24*t)+22)-.5)*cut, rip=E(124.88,127.91,t), turn=E(90.64,95.99,t);
 rect(-20,-20,1960,1120,W);
 g.save();g.translate(-15*X,-14*Y);
 // The ruled surface is stationary. The head of the drafting machine moves above it.
 poly([783,-26,1965,-26,1965,1110,575,1110],R);
 g.globalAlpha=.27;g.beginPath();
 for(let j=0;j<29;j++){let x=692+j*48;g.moveTo(x,1110);g.lineTo(x+207,-22)}
 for(let j=0;j<24;j++){let y=j*48;g.moveTo(787-.19*y,y);g.lineTo(1950,y)}
 g.strokeStyle=B;g.lineWidth=1.6;g.stroke();g.globalAlpha=1;
 const rc=537+21*d+24*A;
 dot(1230,524,rc,U);
 for(let j=0;j<3;j++)ring(1230,524,rc+13+10*j,2.7,W);
 g.save();g.translate(1230,524);g.rotate(-t*.052+X*.03);
 g.beginPath();
 for(let j=0;j<100;j++){const a=j*T/100,r=rc-(j%5?18:42+15*h);g.moveTo(rc*sin(a),rc*cos(a));g.lineTo(r*sin(a),r*cos(a))}
 g.strokeStyle=W;g.lineWidth=3;g.stroke();g.restore();g.restore();
 // In the raster the two halves are always one word. Only the platter can misregister it.
 g.save();g.translate(72-9*X,126-12*Y);g.rotate(-.048+.017*off);g.scale(.95,1);
 rect(0,0,624,12,B);rect(0,22,185+419*s.calls,5,R);
 pic('draw',309,107,619,0,1,123);
 const fh=285+8*k+12*A;
 if(cut<.07)pic('fear',307,324,633,0,1,fh);
 else{
  for(let j=0;j<5;j++){
   const drift=18*cut*(rnd(j+floor(16*t))-.5)+29*off;
   g.save();g.beginPath();g.rect(-62,175+j*60,777,61);g.clip();
   pic('fear',307+drift*(j%2?1:-1),324,633,0,1,fh);g.restore();
  }
 }
 rect(-1,482,624,11,B);rect(341,504,282,6,U);
 for(let j=0;j<23;j++)rect(j*14,503,8,12+23*s.chord*(1+sin(j*.68+b*P*.5)),j%4?B:R);
 g.restore();
 // Opposed forces: the impact of a printed hand and the rebound of the paper.
 g.save();g.translate(1173+17*X+10*m+14*A+17*off,526+9*Y-7*k);
 g.rotate(-.086+.014*X+.012*sin(.21*b)+.015*m);
 const plane=[-349,-433,349,-433,349,433,-349,433];
 g.save();g.translate(42+23*d,36+17*k);poly(plane,B);g.restore();
 poly(plane,W);
 // Alignment crosses and the tiny punched edge of a loose leaf.
 for(let j=0;j<16;j++)dot(-329,-397+j*53,6.5,U);
 for(const x of [-306,312])for(const y of [-390,390]){
  line(x-18,y,x+18,y,2.6,B);line(x,y-18,x,y+18,2.6,B);ring(x,y,9,2,B)
 }
 const erased=E(75.9,78.61,t), reprint=E(94.36,96.1,t);
 const reveal=1-erased+reprint;
 // Spectral dimension lines are always there, like an architect's underdrawing.
 g.save();g.globalAlpha=.26;
 for(let j=0;j<9;j++)line(-312,-382+95*j,321,-382+95*j,1.5,U);
 for(let j=0;j<7;j++)line(-285+96*j,-402,-285+96*j,402,1.5,U);
 g.restore();
 const ea=-31-17*X+7*sin(.63*t)-7*m,ey=-68-8*Y-7*v-7*A;
 const r=209+24*s.voice+9*l;
 dot(ea,ey,r,R);ring(ea,ey,r+14,3,R);
 for(let j=0;j<3;j++){
  g.beginPath();g.arc(ea,ey,r+27+j*(11+5*m),-.92+.05*sin(t),.53+v*.52);g.strokeStyle=U;g.lineWidth=j===2?3:5;g.stroke()
 }
 // An ear where the door-knocker ought to be.
 g.save();g.translate(ea,ey);g.scale(turn>.12?-1:1,1);
 pic('ear',0,0,250+18*v+11*s.chat+9*A,-.37+.061*sin(.68*t)+.15*m+.08*s.dj);
 g.restore();
 const draws=E(13.99,16.14,t),handle=E(17.47,18.7,t),key=E(40.48,42.66,t);
 let px=286+24*X+18*off,py=324+31*Y-27*k-43*s.prop;
 // The nib follows an actual path measured in pixels, including the corners.
 function trace(points,amount,width,ink,follow){
  let length=0;
  for(let j=2;j<points.length;j+=2)length+=Math.hypot(points[j]-points[j-2],points[j+1]-points[j-1]);
  let x=points[0],y=points[1],left=amount*length;
  g.beginPath();g.moveTo(x,y);
  for(let j=2;j<points.length && left>0;j+=2){
   const u=points[j]-x,w=points[j+1]-y,z=Math.hypot(u,w);
   x+=u*min(1,left/z);y+=w*min(1,left/z);g.lineTo(x,y);left-=z;
  }
  g.strokeStyle=ink;g.lineWidth=width;g.stroke();
  if(follow>0){px+=(x-px)*follow;py+=(y-py)*follow}
  return [x,y]
 }
 const drawing=E(13.35,13.99,t)*(1-E(16.14,16.7,t));
 const hold=E(16.86,17.47,t)*(1-E(18.7,19.08,t));
 const keying=E(39.67,40.48,t)*(1-E(42.66,43.35,t));
 g.save();g.beginPath();g.rect(-341,-403+806*(1-reveal),676,806*reveal);g.clip();
 trace([-273,366,-273,-354,276,-354,276,366,-273,366],draws,17,B,drawing);
 trace([-251,368,-251,-332,254,-332,254,368],draws,4,U,0);
 if(handle>0){
  g.beginPath();g.arc(206,128,37,0,handle*T);g.strokeStyle=B;g.lineWidth=10;g.stroke();
  trace([206,128,203,118,103,118,100,139,202,139,206,128],handle,10,B,hold);
  dot(206,183,13,B);poly([201,186,193,211,219,211,211,186],B);
 }
 if(key>0){
  const keyrot=.02*sin(t*4)+.16*m-.26*A;
  g.save();g.translate(-149,265);g.rotate(keyrot);
  let ringpart=sat(key*2.34);
  g.beginPath();g.arc(0,0,47,0,T*ringpart);g.strokeStyle=U;g.lineWidth=19;g.stroke();
  if(keying && ringpart<1){px+=(47*cos(T*ringpart)-149-px)*keying;py+=(47*sin(T*ringpart)+265-py)*keying}
  const amt=sat((key-1/2.34)/(1-1/2.34));
  const [tx,ty]=trace([47,0,207,0,207,32,220,32,220,0,243,0,243,32,253,32,253,0,270,0],amt,18,U,0);
  if(amt>0 && keying){px+=(-149+tx*cos(keyrot)-ty*sin(keyrot)-px)*keying;py+=(265+tx*sin(keyrot)+ty*cos(keyrot)-py)*keying}
  g.restore();
 }
 g.restore();
 // Coarse eraser, fitted to the original recording of the stroke.
 const rubbing=E(75.47,75.95,t)*(1-E(78.37,78.76,t));
 if(rubbing){
  const ry=-373+756*erased,rx=278*sin(23*(t-75.94));
  px+=(rx-px)*rubbing;py+=(ry-py)*rubbing;
  for(let j=0;j<31;j++){
   const phase=(j/31+t*2.1)%1;
   rect(rx-52+106*rnd(j+3)-phase*rx*.37,ry-95*phase,12*rnd(j),3+j%4,j%2?U:B)
  }
 }
 // The vanished door opens from the wrong side. On clap, flex the torn edge.
 const split=max(0,(.17+.34*m+.21*A)*E(78.48,78.66,t)*(1-E(93.5,96,t)),rip);
 if(split>0){
  const x=193-150*rip,w=split*(85+48*m+33*A+235*rip);
  const points=[x,-381,x-18-w,-174,x-w*.9,6,x-17-w,154,x,381,x+w,133,x+w*.83,-3,x+w,-137];
  poly(points,B);
  g.save();g.clip();g.translate(x,0);
  for(let q=0;q<38;q++){
   g.rotate(T/38);poly([0,0,443,0,443,24],q%2?J:R);
  }
  dot(0,0,64+38*rip+16*m,R);ring(0,0,81+38*rip+16*m,5,J);g.restore();
  poly([x,-381,x-18-w,-174,x-w*.9,6,x-17-w,154,x,381,x-.55*w,11],R);
  poly([x,-381,x+.32*w,-98,x+.49*w,110,x,381,x+w,133,x+w*.83,-3,x+w,-137],J);
 }
 // A lacquered six-sided blue drafting pencil rotated as a rigid object.
 g.save();g.translate(px,py);g.rotate(-1.162+.14*X+.072*sin(t*.74)-.043*d+.07*s.cut);
 const wid=1+.08*A;g.scale(wid,wid);
 poly([0,0,159,-48,727,-48,738,-37,738,37,727,48,159,48],B);
 poly([18,0,163,-43,176,-20,146,15,174,42],W);
 poly([47,11,154,8,170,42],G);
 poly([163,-43,672,-43,672,42,174,42,145,7,171,-16],U);
 poly([161,-43,672,-43,672,-22,167,-22],W);
 poly([145,7,673,7,673,30,160,29],B);
 for(let j=0;j<3;j++)rect(632+14*j,-42,8,83,G);
 rect(677,-41,53,82,R);rect(677,-37,53,13,J);
 if(rubbing>.1){rect(-23,-28,97,56,B);rect(-19,-24,77,48,J);rect(36,-24,20,48,R)}
 g.restore();g.restore();
 // Letters and flow lines get the tape edits, the fist gets individual knocks.
 const punch=140*min(1,m*1.40)+A*(82-50*m)+16*k;
 if(m>.42||A>.5){
  g.save();g.translate(850+14*X,735+22*Y);
  const flash=max(m,A);
  for(let j=-3;j<=3;j++){
   let z=.47*j;
   line(25*cos(z),25*sin(z),(86+43*(j%2===0))*flash*cos(z),(86+43*(j%2===0))*flash*sin(z),9*flash,j%2?B:R)
  }
  g.restore();
 }
 g.save();g.translate(439+punch+29*X+32*off,828+21*Y-17*d);
 g.rotate(-.087-.053*m+.035*sin(t));
 for(let j=0;j<12;j++){
  const offset=j*16-95;
  rect(-606,offset,395+floor(93*rnd(j))+(38*h+64*s.cut)*(j%3),j%3?4:12,j%4?U:R);
 }
 pic('knock',0,0,565+16*s.prop,-.2);
 g.restore();
 g.save();g.translate(1841-9*X,567+26*Y);g.rotate(P/2);
 rect(-357,-46,714,92,B);pic('drawj',0,-1,664);
 rect(-347,-53,186+489*l,5,W);g.restore();
}
function tango(){
 const breakIn=E(31.2,32,t)*(1-E(62.5,63.9,t))+E(79.2,80,t)*(1-E(102.6,104,t));
 const slip=E(55.4,56.08,t)*(1-E(61.78,62.52,t));
 const lift=E(103.6,110,t),step=s.hit;
 const laugh=(t>=14.99&&t<15.99||t>=30.9&&t<32.12||t>=55&&t<56.1||t>=78.88&&t<80.12||t>=95&&t<96.1)?s.calls:0;
 rect(-20,-20,1960,1120,B);
 // The drafting sheet is now a fan. Each alternate fold shows its other face.
 const ox=610+30*X+10*d, oy=546+25*Y-14*k, pulse=sin(t*.71)+.2*cos(t*1.43);
 g.save();g.translate(ox,oy);
 const pleats=38, base=.027*pulse+.027*X+.023*l+.094*slip+.045*A;
 for(let j=0;j<pleats;j++){
  const a=base+T*j/pleats, z=a+T/pleats;
  const width=.15+.039*sin(j*.47+b*.19)+.08*s.chord+.08*breakIn+.075*A;
  const q=a+(z-a)*width,u=q+(z-a)*(.078+.08*h+.017*lift);
  poly([0,0,1660*cos(a),1660*sin(a),1660*cos(q),1660*sin(q)],j%2?R:J);
  poly([0,0,1660*cos(q),1660*sin(q),1660*cos(u),1660*sin(u)],j%2?J:R);
 }
 // A moving rosette, ivory in front as the rhythm lifts into D major.
 const r=377+22*d+27*s.calls+16*s.chat+32*A;
 dot(0,0,r+28,B);dot(0,0,r,R);
 ring(0,0,r+14,6,J);
 for(let j=0;j<8;j++){
  const u=r-15-j*(9.5+2*sin(t*1.37)+.8*l);
  ring(0,0,u,4,j%2?B:J)
 }
 dot(0,0,r-110+17*lift,J);g.restore();
 // The dark field is cut on a bias, like opposite folds of a paper theatre.
 const diag=13*X+12*sin(.57*t)+14*d-24;
 poly([976+diag,-60,1960,-60,1960,1140,1221+diag,1140,1139+diag,531],R);
 poly([1007+diag,-60,1960,-60,1960,1140,1260+diag,1140,1174+diag,531],J);
 poly([1041+diag,-60,1960,-60,1960,574,1198+diag,690],B);
 // A miniature corps de ballet, alternately the front and back of the same cut-out.
 g.save();g.translate(1494-16*X,849-12*Y-15*step);g.rotate(-.129+.023*X);
 for(let j=-2;j<=2;j++){
  let phase=b*P/2+j*.77;
  const x=j*(150+9*l+10*breakIn+16*laugh), width=104+16*breakIn+12*s.calls+(j===0?34:0);
  const y=30*cos(phase)+17*sin(j*1.37)-23*(j%2?step:s.clap)-38*A-37*laugh;
  // Once the audience has left, only the unobserved dancer continues.
  const exit=j!==0?E(61+abs(j)*.68,63.94+j*.25,t)*(1-E(76.8+abs(j)*.44,78.7+abs(j)*.47,t)):0;
  g.save();g.translate(x,max(-223+width,y));g.rotate(.09*cos(phase)+.048*s.chat);
  dot(0,71,81+13*k+16*n,j%2?R:W);
  if((j%2===0)!==(slip>.5))g.scale(-1,1);
  pic('dancer',0,510*exit,width,.27*sin(phase)+.11*step+exit*1.4);
  g.restore()
 }
 g.restore();
 // The line of type rises on the same oblique as the orchestra pit.
 g.save();g.translate(1520-12*X,298-9*Y);g.rotate(-.187+.012*sin(.41*t));
 const tw=668+17*v;
 rect(-332,-215,642,6,R);
 pic('other',-91-11*laugh,-105,474,0,1,146);
 pic('side',0,64+n*8,tw,0,1,163);
 rect(-325,172,645,5,W);rect(-325,239,103+287*s.calls+115*s.dj,10,R);
 pic('fr',-3,208,637,0,1,42);
 g.restore();
 // The bandoneon pivots about the lower hinge while the pleats open on the lead.
 g.save();g.translate(ox+10*X-21*slip,oy+9*Y-19*k-15*A+32*slip);
 g.rotate(-.208+.075*sin(b*P/8)+.035*step-.024*d-.11*slip-.14*A+.054*X);
 const size=821+48*l+28*s.calls+46*breakIn+42*A;
 if(slip>.5)g.scale(-1,1);
 pic('accordion',0,0,size);
 g.restore();
}


function dance(){
 // Sixteen empty floors. One light is awake.
 const dark='#100f25',sky='#29285b',blue='#554dae',lime='#ff7037',a=E(34,63,t)*(1-E(94,115,t));
 rect(0,0,1920,1080,dark);
 let x=1400-X*39,y=463-Y*31,angle=.04*cos(t/5);
 for(let j=6;j>=0;j--){let radius=395+j*54+16*s.chord+5*sin(t+j*.3);
  dot(x,y,radius,[J,'#c46883','#8b477c','#663777','#422e66','#2d2246','#1d1836'][j]);
 }
 for(let j=0;j<96;j++){
 let xx=(rnd(j)*2200+2400+12*t-55*X)%2190-115, yy=rnd(j+920)*637+Y*23;
 if((xx-x)**2+(yy-y)**2<391**2)continue;
 if(j%9===0)sparks(xx,yy,.1+.19*l+.06*sin(j*145+t*2),t*.1,W);else dot(xx,yy,1+rnd(j+311)*2+2*h,W)
 }
 // staggered reflection from the brushed kit
 rect(0,681,1920,399,sky);
 for(let r=0;r<21;r++){
 let u=r/21,q=693+r*22+8*sin(2*t+r*.72),w=881-802*u+87*cos(r*2.2+t*2),xx=x+32*sin(r+t)+24*X;
 rect(xx-w/2,q,w,14*(1-u),r%2?J:'#e06495');
 rect(xx-w/2+23+h*28,q+8,w*.26,3,W);
 }
 for(let r=0;r<2;r++){
 for(let j=0;j<20;j++){
 let u=r*47+j,px=j*121-231+X*32*(r+1),z=rdHeight(j);
 function rdHeight(j){return 71+231*(1-r*.38)*rnd(u+23)}
 if(px>901&&px<1618)continue;
 let py=734+r*92-z;
 rect(px,py,121,1100-py,r?dark:sky);line(px+12,py,px+12,py-36,3,dark);
 for(let m=0;m<4;m++)for(let f=0;f<4;f++){
 let z=rnd(37*u+m*4+f);
 if(z<.48)continue;
 let color=z<.64&&s.chat>.18?W:z<.69?.45<d?J:blue:z<.8&&s.calls>.09?lime:sky;
 rect(px+11+m*23,py+16+f*34,12,21,color)}
 }}
 let q=b*P*.25,dx=x+65*X+26*sin(.39*t),dy=532+23*Y-43*abs(sin(q))-46*s.hit-53*A;
 // Borrow the second voice from the samba.
 if(a>0)for(let side of [-1,1]){
 let yy=dy-89*abs(cos(q+side*.67))+30;
 pic('dancer',dx+side*(168+60*a),yy,-side*299,-side*.16, a*(.24+s.calls*.46))
 }
 g.save();g.translate(dx,912);g.scale(1,.097);dot(0,0,231-24*k,dark);g.restore()
 pic('dancer',dx,dy,384+7*d,.09*sin(q)+.045*sin(.6*t));
 off(495-X*9,477-Y*21,-.14);
 pic('nobody',-18,-130-12*v,835,0,1,296);
 pic('watch',-2,113-12*v,905,0,1,296);
 rect(-384,292,786,88,dark);pic('watchj',10,333,744,0,1,60);
 g.restore();
 if(s.chat>0||v>0)for(let j=0;j<3;j++){
 let r=110+j*27+12*v;g.lineWidth=5+v*3;g.strokeStyle=W;g.beginPath();g.arc(dx-14,dy-235,r,-.45,.16);g.stroke()}
}
function train(){
 const left='#bd201a',right='#153da1', switcher=sin(b*P*.25)>0;
 let x=1128+X*44,y=466+Y*22,jam=E(49,54,t)*(1-E(58,62,t));
 rect(0,0,1920,1080,R);poly([1110,0,2010,0,2010,1080,410,1080],right);
 for(let j=0;j<46;j++){
 let a=T*j/46+P/28, dist=1680, r=267+52*sin(j*1.8+b*.051)+l*37;
 let e=(j%3===0?.082:.036)+.017*s.breaks;
 poly([x+r*cos(a),y+r*sin(a),x+dist*cos(a),y+dist*sin(a),x+dist*cos(a+e),y+dist*sin(a+e)],j%4===0?W:(cos(a+.47)<-.24?left:B))
 }
 // One commuter clock, a dial that measures the walking bass
 let mx=1203-28*X,my=325-22*Y;
 dot(mx,my,412,B);dot(mx,my,377,W);
 for(let j=0;j<60;j++){let a=j*T/60;let w=j%5===0?78:31;
 line(mx+(352-w)*cos(a),my+(352-w)*sin(a),mx+351*cos(a),my+351*sin(a),j%5===0?17:6,j%5===0&&d>.38?R:B)}
 let a=lerp(b*T/32,-P/2,jam),a2=b*T/430;
 function lerp(a,b,p){return a+Math.atan2(sin(b-a),cos(b-a))*p}
 line(mx,my,mx+300*cos(a),my+300*sin(a),17,R);
 line(mx,my,mx+180*cos(a2),my+180*sin(a2),23,B);dot(mx,my,31,B)
 off(403-X*13,476+Y*14,-.11);
 rect(-355,-373,776,450,B);pic('over',29,-152-8*n,724,0,1,383);
 rect(-384,68,739,434,right);pic('time',-11,280+9*d,686,0,1,379);g.restore();
 let q=21*sin(b*P/2)*(1-jam),u=37*jam,xx=1383+X*23-24*d-63*jam,yy=585+Y*13+q-23*k;
 for(let j=0;j<3;j++)line(503+j*235,1192,2177+j*118,678,25,B);
 pic('train',xx,yy,1028+u+15*A,-.14+.032*cos(b*P*.5)*(1-jam));
 if(jam>.05)for(let j=0;j<5;j++){
 g.beginPath();g.strokeStyle=G;g.lineWidth=10;g.arc(xx-203,yy-266,256+134*frac(t*.71+j*.25),3.85,5.1);g.stroke()
 }
 off(1655,172-24*max(k,A),.09);rect(-204,-93,413,178,B);rect(-191,-80,387,65,switcher?R:right);pic('trainj',0,-47,355,0,1,51);rect(-191,-8,387,80,G);
 pic('trainsec',-93,32,173,0,1,48);pic('trainno',94,31,170,0,1,52);g.restore()
 for(let j=0;j<8;j++){let a=frac(b*.09+j/8);rect(910+1110*a,986,127,24,j%2?W:G)}
}
function finale(){
 // The sign goes out for good at the relay click. The audience supplies the light.
 let mute=E(2.71,2.78,t),open=E(10.3,11.4,t),end=E(132.98,134.37,t),rise=E(13,54,t),lift=E(78,108,t);
 let x=963+X*45,y=556+Y*25,phase=b*P/3;
 rect(0,0,1920,1080,B);
 g.save();g.globalAlpha=1-end;
 let light='#913413';
 if(rise>0){
 for(let j=0;j<56;j++){
 let r=j*T/56+t*.016,run=404+151*sin(7*r+t*.9)+646*rise+53*s.chord;
 let a=r+.023+.019*lift+.014*s.air;
 poly([x,y,x+run*cos(r),y+run*sin(r),x+run*cos(a),y+run*sin(a)],j%2?(j%3===0?W:G):R)
 }}
 dot(x,y,414+49*s.chord,G);ring(x,y,427+62*s.chord,4,G);
 for(let j=0;j<75;j++){
 let prog=frac((t*1.2+j*16.77)/13),r=rnd(j+21),xx=1920*rnd(j+88)+80*sin(j*4+t*.94)+X*(r*56),yy=1394*prog-101;
 if(rise>0&&r<rise){off(xx,yy,prog*14+j);rect(-6,-15,18*(.3+abs(sin(j+t*3))),31,[W,G,R,B][j%4]);g.restore()}
 }
 // Two banks of type with an unlit studio sign.
 off(408-24*X,507+Y*23,-.105);rect(-357,-174,684,348,B);pic('sign',-15,-8-9*v,647,0,1,287);g.restore();
 off(1514+26*X,503-Y*23,.105);rect(-306,-174,656,348,B);pic('off',19,-7+12*d,616,0,1,287);g.restore();
 let centerY=584-17*k+Y*28;
 pic('seat',x,centerY,499,.018*sin(phase));
 if(open>0){
 let sx=x+23*sin(t*1.16)+X*27,sy=641-43*abs(sin(phase))-(40+39*lift)*k-A*45;
 pic('dancer',sx,sy,313+22*lift,.12*sin(phase*.5),open)
 }
 off(961,117-Y*11,-.02);rect(-214,-97,428,199,B);rect(-205,-88,410,181,mute?'#312821':R);pic('ap',0,2,280,0,1-.89*mute,132);
 if(!mute)rays(0,0,P*.12,245,287+28*v,7,2.72,10,G)
 if(open){g.globalAlpha*=open;rect(-290,62,580,74,G);pic('free',0,96,534,0,1,51)}
 g.restore()
 audience(965,1037,167,11,194,202);audience(940,1222-80*lift,224,9,236,153)
 if(t>73.5&&t<77.6||t>106&&t<130){
 off(956,935-21*s.calls-10*n,-.032);
 rect(-386,-57,772,114,R);pic('now',0,0,690,0,1,74);g.restore()}
 g.restore();
 if(end>0){
 g.save();g.globalAlpha=end;
 let fx=961+X*9,fy=523;
 dot(fx,fy,302,G);pic('seat',fx,fy-32,419);
 let lt=E(137.98,138.025,t),rt=E(138.22,138.256,t),last=E(138.705,138.76,t);
 pic('shoe',fx-137,fy+218-22*lt,241,-.08,lt);pic('shoe',fx+144,fy+224-27*rt,-241,.07,rt);
 if(last){g.globalAlpha*=last;off(fx,940,-.026);rect(-492,-65,984,130,W);pic('album',0,1,934,0,1,91);g.restore();sparks(fx+260,fy-139,1-E(138.74,139.34,t),.12,W)}
 g.restore()}
}

function draw(ctx,seconds,o={}){
 g=ctx;opts=o;let r=min(1199.999,max(0,seconds));s=SCORE.at(r);i=s.i;still=!!o.reduced;
 if(still){s={...s};for(let id of 'kick snare hat clap prop bass chord lead air calls dj chat fx cut energy breaks pitch voice hit'.split(' '))s[id]=.12;}
 t=s.t;b=s.beat;k=s.kick;n=s.snare;v=s.voice;h=s.hat;l=s.lead;d=s.bass;
 X=still?0:(o.x||0)+.23*sin(.408*t)+.09*sin(.93*t);Y=still?0:(o.y||0)+.22*cos(.308*t);
 A=0;if(!still)for(let q of o.claps||[])A=max(A,exp(-max(q.age,0)*6.6));
 g.save();g.scale((o.width||g.canvas.width)/1920,(o.height||g.canvas.height)/1080);g.imageSmoothingEnabled=true;
 g.save();rect(0,0,1920,1080,W);
 let fn=[typeof paid!='undefined'&&paid,typeof floorShow!='undefined'&&floorShow,typeof race!='undefined'&&race,typeof samba!='undefined'&&samba,typeof ad!='undefined'&&ad,typeof fear!='undefined'&&fear,typeof tango!='undefined'&&tango,typeof dance!='undefined'&&dance,typeof train!='undefined'&&train,typeof finale!='undefined'&&finale][i];
 if(fn)fn();g.restore();
 let fade=i===9?1-E(133.15,134.5,t):1;
 if(fade>0){g.save();g.globalAlpha=fade;rect(48,32,276,40,B);pic('ch'+i,185,51,250,0,1,25);g.restore()}
 clapFX();
 let pap=images['paper.webp'];if(pap)g.drawImage(pap,0,0,1920,1080);
 if(!still){
 let across=min(starts[i+1]-r,r-starts[i]);
 if(across<.216&&r>.22&&r<1199.75){
 let f=(1-sat(across/.216))**3;
 if(i%3===1&&r-starts[i]<.216||i%3===0&&starts[i+1]-r<.216){
 for(let j=0;j<9;j++)rect(0,j*120,1920*sat(f*1.4-j*.041),121,j%2?R:B)
 }else if(i===9||i===8&&r>1059){rect(0,0,1920,1080*f*.51,B);rect(0,1080-1080*f*.51,1920,1080*f*.51,B)}
 else{off(960,540,-.26);rect(-1400,-1100,2800*f,2200,i%2===0?B:R);g.restore()}
 }
 }
 g.restore()
}
globalThis.Living={draw,files,images};
})();
