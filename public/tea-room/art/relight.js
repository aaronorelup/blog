// Nettle Pye, from the second lighting treatment in Candy 087. Only the
// mouse or a key press redraws the light. Keep the painting as a fallback.
import * as T from 'three'

export function relight(host) {
  const renderer=new T.WebGLRenderer({alpha:true})
  const canvas=renderer.domElement
  const camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
  const scene=new T.Scene(), loader=new T.TextureLoader()
  let closed=false
  renderer.setSize(780,1170,false)
  canvas.tabIndex=0
  canvas.setAttribute('aria-label','Move the light over Nettle with your pointer or the arrow keys')
  const light=new T.Vector2(.34,.76)
  const geometry=new T.PlaneGeometry(2,2)
  const material=new T.ShaderMaterial({
    uniforms:{light:{value:light},paint:{value:null},normals:{value:null},outline:{value:null}},
    transparent:true,
    vertexShader:`
      varying vec2 v;
      void main() { v=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader:`
      uniform sampler2D paint, normals, outline;
      uniform vec2 light;
      varying vec2 v;
      void main() {
        vec2 offset=(light-v)*vec2(1024.,1536.);
        vec3 direction=vec3(offset,300.);
        float fade=1./(1.+dot(direction,direction)/(520.*520.));
        vec3 n=texture2D(normals,v).rgb*2.-1.;
        n.z=max(n.z,.05);
        float l=max(dot(normalize(n),normalize(direction)),0.);
        vec3 color=texture2D(paint,v).rgb*(.28+2.*l*fade);
        float alpha=texture2D(outline,v).a;
        vec3 bg=vec3(.055,.055,.107)+vec3(.42,.25,.1)*fade*fade;
        gl_FragColor=vec4(mix(bg,color,alpha),1.);
      }`
  })
  scene.add(new T.Mesh(geometry,material))
  const draw=()=>renderer.render(scene,camera)
  canvas.onpointermove=canvas.onpointerdown=e=>{
    const r=canvas.getBoundingClientRect()
    light.set((e.clientX-r.left)/r.width,1-(e.clientY-r.top)/r.height)
    draw()
  }
  canvas.onkeydown=e=>{
    const d={ArrowLeft:[-.06,0],ArrowRight:[.06,0],ArrowDown:[0,-.06],ArrowUp:[0,.06]}[e.key]
    if (!d) return
    e.preventDefault()
    e.stopPropagation()
    light.x+=d[0];light.y+=d[1]
    light.clampScalar(0,1)
    draw()
  }
  let loaded=0
  const load=(name,file)=>{
    material.uniforms[name].value=loader.load('/tea-room/art/candy/nettle'+file,()=>{
      if (++loaded===3 && !closed) {
        draw()
        host.append(canvas)
      }
    })
  }
  load('paint','-base.webp')
  load('normals','-normals.png')
  load('outline','.webp')
  return ()=>{
    closed=true
    for (const u of Object.values(material.uniforms)) u.value?.dispose?.()
    geometry.dispose()
    material.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
  }
}
