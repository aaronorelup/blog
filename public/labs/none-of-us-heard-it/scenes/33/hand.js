// Each letter is a pen path with a second pass on the downstroke.
// Coordinates are relative to the baseline. Keep the tilt across words.
const letters = {
  L:[67,'M3 -41 C-13 -72 50 -109 46 -79 C43 -58 32 -5 8 1 C-8 5 0 -17 23 -9 Q64 7 71 -12','M42 -76 Q34 -20 15 -7'],
  S:[64,'M52 -65 C93 -115 -14 -89 12 -56 C25 -39 70 -43 52 -15 C35 9 -12 4 1 -18 Q5 -24 14 -24','M11 -68 C1 -43 55 -49 54 -24'],
  e:[39,'M0 -9 C43 -27 33 -58 13 -39 C-3 -22 1 21 41 -13','M13 -38 Q-1 -7 15 -3'],
  t:[32,'M2 -42 L41 -48 M20 -72 Q-6 29 34 -13','M18 -64 Q7 -23 11 -8'],
  h:[52,'M0 -11 C22 -38 41 -91 23 -89 Q9 -88 5 -1 C15 -34 46 -69 38 -25 Q30 15 54 -12','M12 -58 L6 -5 M39 -35 Q34 -10 39 -6'],
  i:[24,'M10 -44 Q-6 26 26 -13 M15 -64 L17 -68','M9 -38 Q3 -12 9 -6 M15 -64 L16 -65'],
  m:[76,'M0 -10 L9 -46 L5 -2 C11 -27 43 -76 29 -3 C44 -45 65 -62 61 -27 Q54 17 78 -12','M9 -38 L6 -6 M33 -35 L29 -6 M61 -32 Q56 -10 62 -6'],
  a:[51,'M37 -33 C32 -65 -2 -34 5 -8 C12 16 36 -26 39 -46 Q27 22 53 -12','M23 -43 Q1 -31 8 -8 M38 -37 Q29 -11 38 -5'],
  v:[46,'M-1 -10 Q10 -80 13 -12 Q14 11 28 -9 Q46 -37 37 -45 Q28 -42 34 -32 Q39 -24 49 -31','M8 -39 L14 -6'],
  l:[28,'M1 -10 C30 -50 36 -100 20 -88 C9 -80 -9 30 30 -12','M15 -67 Q1 -16 12 -6'],
  s:[38,'M0 -10 Q15 -33 17 -49 C9 -31 45 -24 23 -5 Q15 4 5 -3 Q0 -11 10 -9 Q25 -5 40 -13','M16 -38 Q36 -18 21 -6'],
  d:[54,'M36 -36 C27 -57 3 -39 4 -14 Q9 23 35 -30 Q58 -98 48 -87 C38 -82 18 30 56 -12','M19 -42 Q2 -30 8 -10 M42 -61 Q30 -15 38 -6'],
  n:[51,'M0 -10 L9 -46 L5 -2 C15 -36 49 -68 37 -23 Q32 15 54 -13','M9 -40 L6 -6 M39 -36 Q34 -10 40 -5'],
  c:[40,'M30 -32 C44 -59 6 -44 5 -17 C4 4 19 6 42 -13','M18 -42 Q-1 -19 11 -6'],
  w:[69,'M2 -10 L10 -46 Q-1 43 34 -41 Q26 44 58 -37 Q56 -55 51 -43 Q50 -27 71 -29','M9 -39 Q5 -11 13 -6 M33 -35 Q31 -8 39 -4'],
  k:[49,'M2 -12 Q40 -104 22 -85 Q14 -80 7 -1 M8 -13 C44 -70 55 -38 18 -23 Q32 12 51 -12','M13 -57 L7 -6 M21 -23 Q31 -3 37 -6'],
  o:[50,'M32 -43 C13 -53 -4 -9 10 -2 C29 9 49 -40 30 -43 C16 -46 26 -17 51 -29','M20 -42 Q0 -23 10 -6']
};
export function pen(words,rand) {
  const cache = new Map();
  for(const word of words) {
    if(cache.has(word))continue;
    const w=[...word].reduce((s,a)=>s+letters[a][0]+3,0);
    const paper=document.createElement('canvas');
    paper.width=(w+64)*3; paper.height=372;
    const u=paper.getContext('2d');
    u.setTransform(3,0,-.56,3,79,315);u.lineJoin=u.lineCap='round';
    for(const a of word) {
      const [step,hair,bold]=letters[a];
      u.save();u.translate(0,rand()*4-2);u.rotate((rand()-.5)*.069);
      for(const [d,color,size] of [[1.7,'#251c10',3.2],[0,'#edaf57',1.9],[-.7,'#fff0bb',0]]) {
        u.save();u.translate(0,d);u.strokeStyle=color;
        u.lineWidth=4.7+size;u.stroke(new Path2D(hair));
        u.lineWidth=8.7+size;u.stroke(new Path2D(bold));u.restore();
      }
      u.restore();u.translate(step+3,0);
    }
    // Little breaks where the pen skips across the grain.
    u.globalCompositeOperation='destination-out';u.resetTransform();
    for(let i=0;i<paper.width*1.7;i++){
      u.globalAlpha=.18+rand()*.65; u.fillRect(rand()*paper.width,rand()*350,1+rand()*2,1+rand()*11);
    }
    cache.set(word,{paper,w});
  }
  function line(c,items,width,y,t,opacity,base=0) {
    const gap=35, span=items.reduce((sum,q)=>sum+cache.get(q[2]).w+gap,-gap);
    c.save();c.translate(0,y);c.scale(width/span,width/span);
    let x=-span*.5;
    for (const [a,b,word] of items) {
      const {paper,w}=cache.get(word);
      const hit = Math.min(1,Math.max(0,(t-a)/Math.min(.19,(b-a)*.61)));
      const bright = Math.sin(Math.PI*hit);
      const show = (power,fraction)=>{
        if(power<.001 || fraction<=0)return;
        c.globalAlpha=power;
        c.drawImage(paper,0,0,paper.width*fraction,paper.height,x-79/3,-105,paper.width*fraction/3,124);
      };
      show(base*opacity,1);
      show(opacity,hit);
      if(bright>0){
        c.globalCompositeOperation='lighter';show(bright*.48*opacity,hit);c.globalCompositeOperation='source-over';
      }
      x+=w+gap;
    }
    c.restore();
  }
  return line;
}
