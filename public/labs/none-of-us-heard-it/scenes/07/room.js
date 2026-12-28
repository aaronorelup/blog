// The shop as a real space: the painted picture is thrown back onto simple walls from the exact place it was "taken" from.
// Picture 1664 x 928, vanishing point (850, 455), focal length 1084 of its pixels, eye one unit above the floor.
export const PIC = { w: 1664, h: 928, u: 850, v: 455, f: 1084 };
export const at = (u, v, z) => [(u - PIC.u) / PIC.f * z, (PIC.v - v) / PIC.f * z, -z];
// Noise is one small picture that repeats, not worked out for every pixel: red = three layers of soft clouds (repeats after 16 units), green = one fine layer (after 64)
export const GLSL_NOISE = `
uniform sampler2D uNoise; float fbm(vec2 p){ return texture2D(uNoise,p/16.).r; } float vn(vec2 p){ return texture2D(uNoise,p/64.).g; }`;
export const makeNoise = (THREE) => { const n = 512, d = new Uint8Array(n * n * 4), layer = (P, s) => { const T = new Float32Array(P * P), k = P / n; for (let i = 0; i < P * P; i++) { const q = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; T[i] = q - Math.floor(q); } return (x, y) => { const u = x * k, v = y * k, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), i1 = (i + 1) % P, j1 = (j + 1) % P, A = T[j * P + i], B = T[j * P + i1], C = T[j1 * P + i], D = T[j1 * P + i1]; return (A + (B - A) * a) * (1 - b) + (C + (D - C) * a) * b; }; }, a = layer(16, 1), b = layer(32, 2), c = layer(64, 3), e = layer(64, 4);
  for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k += 4) { d[k] = (a(x, y) * .55 + b(x, y) * .3 + c(x, y) * .15) * 255 + .5; d[k + 1] = e(x, y) * 255 + .5; d[k + 3] = 255; }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };

export async function makeRoom({ kit, THREE }) {
  const cold = await kit.texture('cold.webp'), warmT = await kit.texture('warm.webp'), room = new THREE.Group();
  const U = { cold: { value: cold }, pic: { value: cold }, uWarm: { value: 0 }, uLight: { value: 1 }, uPin: { value: 0 }, uPon: { value: 0 }, uShelf: { value: 0 }, uSway: { value: 0 } };
  const wall = (name, w, h, box) => {                                                          // box: the part of the picture this wall may read (left, top, right, bottom)
    const m = new THREE.ShaderMaterial({ uniforms: { ...U, uBox: { value: new THREE.Vector4(...box) } },
      vertexShader: 'varying vec3 P; void main(){ vec4 q=modelMatrix*vec4(position,1.); P=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }',
      fragmentShader: `uniform sampler2D pic; uniform float uWarm,uLight,uPin,uPon,uShelf,uSway; uniform vec4 uBox; varying vec3 P;
      void main(){ float z=max(-P.z,.35); vec2 q=vec2(${PIC.u}.+P.x/z*${PIC.f}.,${PIC.v}.-P.y/z*${PIC.f}.); if(uSway!=0.) q.x+=uSway*(P.y+1.02)*(14.+10.*sin(P.z*1.1)); q=clamp(q,uBox.xy,uBox.zw);
        vec3 c=texture2D(pic,vec2(q.x/${PIC.w}.,1.-q.y/${PIC.h}.)).rgb;
        if(uPin+uPon>.002){ vec3 lp=(P-vec3(-.62,1.62,-9.4))*vec3(1.,1.,.7), lq=(P-vec3(.36,1.62,-9.4))*vec3(1.,1.,.7); float dp=dot(lp,lp), dq=dot(lq,lq); vec3 pc=mix(vec3(.75,1.,.92),vec3(1.,.72,.34),uWarm);
          c+=c*pc*(uPin*4.6/(1.+dp*1.5)+uPon*4.6/(1.+dq*1.5))+pc*(uPin*.10/(.4+dp*3.)+uPon*.10/(.4+dq*3.)); }
        c*=uLight*(1.+uShelf*.5*smoothstep(1.2,1.9,abs(P.x))); gl_FragColor=vec4(c,1.); }` });
    const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 1, 1), m); o.name = name; room.add(o); return o;
  };
  const D = 9.85, H = PIC.h, floorY = -1.02, L = -2.16, R = 1.98, ceilY = 2.1;
  const f = wall('floor', 5.2, 11, [0, 566, 1664, 794]); f.rotation.x = -Math.PI / 2; f.position.set(-.1, floorY, -D + 5.5);
  const c = wall('ceiling', 6.4, 9, [0, 82, 1664, 224]); c.rotation.x = Math.PI / 2; c.position.set(-.1, ceilY, -D + 4.5);
  const l = wall('left', D + .3, 3.6, [0, 82, 606, 796]); l.rotation.y = Math.PI / 2; l.position.set(L, .6, -D / 2);
  const r = wall('right', D + .3, 3.6, [1070, 82, 1664, 796]); r.rotation.y = -Math.PI / 2; r.position.set(R, .6, -D / 2);
  // the back wall round the door
  const X0 = at(612, 0, D)[0], X1 = at(1068, 0, D)[0], Y1 = at(0, 262, D)[1], Y0 = floorY, W = X1 - X0, HH = Y1 - Y0;
  const piece = (x0, y0, x1, y1, box) => { const o = wall('back', x1 - x0, y1 - y0, box); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, -D); };
  piece(-2.6, Y0 - .2, X0 + .02, 2.6, [560, 100, 610, 566]); piece(X1 - .02, Y0 - .2, 2.6, 2.6, [1072, 100, 1120, 566]); piece(X0, Y1 - .01, X1, 2.6, [612, 100, 1068, 258]);

  // the door itself is built, so that it stays sharp when we stand right in front of it
  const plastic = new THREE.MeshStandardMaterial({ color: '#dfe8e4', roughness: .35 }), glass = new THREE.MeshStandardMaterial({ color: '#0b1212', roughness: .1, transparent: true, opacity: .42 }), door = new THREE.Group(); door.position.set((X0 + X1) / 2, Y0, -D + .02); room.add(door);
  const bars = (g, L, m = plastic) => { const P = [], Q = [], I = []; for (const [x, y, w, h, d = .08, z = 0] of L) { const b = new THREE.BoxGeometry(w, h, d).translate(x, y, z), n = P.length / 3; P.push(...b.attributes.position.array); Q.push(...b.attributes.normal.array); for (const i of b.index.array) I.push(n + i); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(Q, 3)); o.setIndex(I); const q = new THREE.Mesh(o, m); g.add(q); return q; }, dark = new THREE.MeshStandardMaterial({ color: '#2b3533', roughness: .5 });
  bars(door, [[0, HH - .13, W + .1, .28, .16, .06], [-W / 2 - .02, HH / 2, .09, HH, .14, .05], [W / 2 + .02, HH / 2, .09, HH, .14, .05], [0, .015, W, .03, .12, .04]]);
  const leaf = (s) => { const g = new THREE.Group(), w = W / 2, h = HH - .26; door.add(g); g.userData = { s, w };
    bars(g, [[-w / 2 + .05, h / 2, .1, h], [w / 2 - .05, h / 2, .1, h], [0, .09, w, .18], [0, h - .05, w, .1], [0, h / 2, .05, h, .05]]); const q = new THREE.Mesh(new THREE.PlaneGeometry(w - .1, h - .2), glass); q.position.set(0, h / 2, 0); g.add(q);
    bars(g, [[-s * (w / 2 - .05), h * .48, .045, .22, .12, .03]], dark); return g; };
  const leaves = [leaf(-1), leaf(1)];
  const lamp = (x) => { const g = new THREE.Group(), cap = new THREE.Mesh(new THREE.CylinderGeometry(.15, .17, .14, 24), plastic), m = new THREE.MeshBasicMaterial({ color: '#889' }), b = new THREE.Mesh(new THREE.SphereGeometry(.15, 24, 16, 0, 7, Math.PI / 2, Math.PI / 2), m), halo = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { a: { value: 0 }, c: { value: new THREE.Color('#bff') } }, vertexShader: 'varying vec2 q; void main(){ q=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 q; uniform float a; uniform vec3 c; void main(){ float d=length(q); float g=pow(max(0.,1.-d),2.6)*.9+smoothstep(.03,.0,abs(d-.62*a-.12))*.25*(1.-a)*step(.01,a); gl_FragColor=vec4(c*g*a,1.); }' }));
    cap.position.y = .1; halo.position.set(0, -.04, .25); g.add(cap, b, halo); g.position.set(x, 1.66, -D + .2); room.add(g); return { m, halo }; };
  const lamps = [lamp(at(782, 0, D)[0]), lamp(at(890, 0, D)[0])];
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: kit.before().texture })); room.add(outside);
  const night = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), new THREE.MeshBasicMaterial({ color: '#05080b' })); night.position.set(0, 0, -D - 1.2); room.add(night);
  const cw = new THREE.Color('#dfe8e4'), ww = new THREE.Color('#b98a52'), off = new THREE.Color('#6d7a78'), offW = new THREE.Color('#8a6238'), pin = new THREE.Color('#eafff8'), amb = new THREE.Color('#ffd27a'), tmp = new THREE.Color();
  return { room, U, door, leaves, outside, night, D, W, HH, X0, X1, Y0, Y1, mid: (X0 + X1) / 2,
    set({ warm, light, pinOn, ponOn, open, shelf = 0 }) {
      U.uWarm.value = warm; U.pic.value = warm > .5 ? warmT : cold; U.uLight.value = light; U.uPin.value = pinOn; U.uPon.value = ponOn; U.uShelf.value = shelf; plastic.color.copy(cw).lerp(ww, warm); plastic.roughness = .35 + .5 * warm;
      for (const g of leaves) g.position.set(g.userData.s * (g.userData.w / 2 + open * g.userData.w * .985), 0, -.04 - open * .06);
      [pinOn, ponOn].forEach((v, i) => { tmp.copy(warm > .5 ? amb : pin); lamps[i].m.color.copy(warm > .5 ? offW : off).lerp(tmp, Math.min(1, v * 1.4)); lamps[i].halo.material.uniforms.a.value = Math.min(1, v); lamps[i].halo.material.uniforms.c.value.copy(tmp); });
    } };
}
