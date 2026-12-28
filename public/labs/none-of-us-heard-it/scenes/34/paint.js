export const tau = 2 * Math.PI
export const clamp = (v, lo=0, hi=1)=>Math.max(lo,Math.min(hi,v))
export const lerp = (a,b,q)=>a+(b-a)*q
export function ease(a,b,x) {
  let u=clamp((x-a)/(b-a))
  return u*u*(3-2*u)
}
export const span=(t,a,b,c,d)=>ease(a,b,t)*ease(d,c,t)
export function paper(w,h) {
  const c=document.createElement('canvas')
  c.width=w; c.height=h
  return c.getContext('2d')
}
export function wash(g,...colors) {
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
  return g
}
export function oval(c,x,y,w,h,ink) {
  c.beginPath(); c.ellipse(x,y,w,h,0,0,tau)
  if(ink){ c.fillStyle=ink; c.fill() }
}
export function stroke(c,color,n=1) {
  c.strokeStyle=color; c.lineWidth=n; c.stroke()
}
const dies=new Map()
export function shape(c,d,ink) {
  // d is always a literal engraving, never a moving outline.
  if(!dies.has(d))dies.set(d,new Path2D(d))
  const p=dies.get(d)
  c.fillStyle=ink; c.fill(p)
}
export function spot(c,x,y,r,ink) {
  oval(c,x,y,r,r,wash(c.createRadialGradient(x,y,0,x,y,r),ink,'#0000'))
}
