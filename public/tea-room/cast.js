import * as T from 'three'
import {GLTFLoader} from '/labs/tea-room/working/assets/lib/loaders/GLTFLoader.js'
import {MeshoptDecoder} from '/labs/tea-room/working/assets/lib/libs/meshopt_decoder.module.js'

// A second look at the painting, using the two rigs and their recorded
// motions from Aaron's fighting game. The pointer orbits the characters.
export async function stageCast(stage,controls,calm) {
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const files=await Promise.all(['jefrie','bloodtailor'].map(id=>loader.loadAsync('/labs/tea-room/working/assets/models/games/'+id+'.glb')))
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(34,16/9,.01,60)
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
  const light=new T.DirectionalLight(0xffe4c6,2.35)
  light.position.set(-3,4,5)
  const rim=new T.DirectionalLight(0x96cffb,3)
  rim.position.set(2,3,-4)
  scene.add(light,rim,new T.HemisphereLight(0xf6f3ff,0x7273a5,1.8))
  const cast=files.map(({scene:model,animations},i)=>{
    const rig=new T.Group()
    // Both rigs use the same floor and units. Their unposed skin bounds
    // include the folded cape and do not describe the standing figures.
    model.traverse(o=>{if(o.isSkinnedMesh)o.frustumCulled=false})
    rig.add(model)
    rig.position.x=i?1:-1
    rig.rotation.y=i?-.45:.5
    scene.add(rig)
    const shade=new T.Mesh(new T.CircleGeometry(.7,40),new T.MeshBasicMaterial({color:0x100d1b,transparent:true,opacity:.58}))
    shade.rotation.x=-Math.PI/2
    shade.position.x=rig.position.x
    scene.add(shade)
    const mixer=new T.AnimationMixer(model)
    const play=name=>mixer.clipAction(animations.find(clip=>clip.name===name))
    const idle=play('idle')
    idle.play()
    let busy=false
    const act=()=>{
      if (busy) return
      busy=true
      const action=play('taunt').reset().setLoop(T.LoopOnce,1).play()
      action.clampWhenFinished=true
      idle.crossFadeTo(action,.15)
      const done=()=>{
        action.crossFadeTo(idle.reset().play(),.23)
        mixer.removeEventListener('finished',done)
        busy=false
      }
      mixer.addEventListener('finished',done)
    }
    const button=document.createElement('button')
    button.textContent=i?'Cue BloodTailor':'Cue Jefrie'
    button.className='link'
    button.onclick=act
    controls.append(button)
    return mixer
  })
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
  const resize=new ResizeObserver(()=>{renderer.setSize(stage.clientWidth,stage.clientHeight,false)})
  resize.observe(stage)
  stage.querySelector('img').src='/media/wallpapers-nobody-saw/pilot-clean-bg.webp'
  stage.append(renderer.domElement)
  let last=0,frame,rotation=0
  function render(ms) {
    const dt=Math.min(.06,(ms-last)/1000)
    last=ms
    const turn=Number(stage.style.getPropertyValue('--mx'))*.77
    rotation+=(turn-rotation)*(1-Math.exp(-dt*5))
    camera.position.set(5.7*Math.sin(rotation),1.32-Number(stage.style.getPropertyValue('--my'))*.6,5.7*Math.cos(rotation))
    camera.lookAt(0,1,0)
    for (const mixer of cast) mixer.update(dt)
    renderer.render(scene,camera)
    frame=requestAnimationFrame(render)
  }
  frame=requestAnimationFrame(render)
  return ()=>{
    cancelAnimationFrame(frame)
    resize.disconnect()
    scene.traverse(m=>{
      m.geometry?.dispose()
      if (m.material) for(const material of [].concat(m.material)) {
        for (const prop of Object.values(material)) if(prop?.isTexture) prop.dispose()
        material.dispose()
      }
    })
    renderer.dispose()
    renderer.forceContextLoss()
  }
}
