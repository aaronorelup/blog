// Use the homepage's own night building, garden and camera positions. This
// canvas also belongs to the book and exploded house. Only its owner draws.
import {acquire,release} from 'scenes/learning/house.js'
const ease=t=>t*t*(3-2*t)
const path=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export function mount(host,{gate=false}) {
  const world=acquire()
  const {renderer,camera,scene,canvas}=world
  const name=gate?'torii':'return'
  let dirty=true
  function frame(p,t,point) {
    if (world.claim(host,name) || dirty) {
      dirty=false
      for(const piece of world.pieces) {
        piece.obj.position.copy(piece.home)
        piece.obj.rotation.set(0,0,0)
        piece.k=piece.c=-1
      }
      for(const lamp of world.lamps.lights) if (lamp.home) lamp.light.position.copy(lamp.home)
      world.look(1,0)
      world.moon(1,0)
      world.petals.mesh.visible=true
      world.spill.material.opacity=world.spill.userData.strength
      world.kit.ink.uniforms.uW.value=.012
      camera.up.set(0,1,0)
      camera.near=.1
      camera.aspect=innerWidth/innerHeight
      camera.clearViewOffset()
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.4))
      renderer.setSize(innerWidth,innerHeight,false)
      renderer.shadowMap.needsUpdate=true
      canvas.style.cssText='width:100%;height:100%;display:block'
    }
    const tall=innerWidth<innerHeight
    const garden=tall?[0,3.4,21,0,2.8,3,60]:[0,3.1,19,0,2.3,3,46]
    const table=tall?[1.4,1.8,2.4,-3.2,1.5,-4.6,58]:[1.1,1.6,1.4,-2.48,1.35,-4.63,46]
    const door=[.2,2,8.6,0,1.7,-1,tall?58:44]
    let pos
    if (gate) pos=path([0,2.75,34,0,2.6,7,50],[0,2.2,12,0,2,1,52],p)
    else if (p<0) pos=path([1.1,.53,1.7,-1,.63,-2,56],table,p+1)
    else pos=p<.46 ? path(table,door,p/.46) : path(door,garden,(p-.46)/.54)
    const [x,y,z,a,b,c,fov]=pos
    camera.position.set(x+.3*point.x,y-.16*point.y,z)
    camera.lookAt(a,b,c)
    camera.fov=fov
    if(tall && !gate) camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*.278*ease(Math.max(0,p)),innerWidth,innerHeight)
    camera.updateProjectionMatrix()
    world.burn(t,()=>1)
    world.petals.update(t)
    renderer.render(scene,camera)
    return true
  }
  return {frame,resize(){dirty=true},setActive(){},dispose(){release()}}
}
