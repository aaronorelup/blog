// The two of them: a trumpet and a cowbell, built out of tubes and folded tin. Lit by one flash beside the lens, like everything in the picture.
export function makeBrass(T, PHOTO) {
  const mat = (tone, col, rough) => new T.ShaderMaterial({
    uniforms: { uTone: { value: tone }, uCol: { value: new T.Vector3(...col) }, uTint: { value: 0 }, uLight: { value: 1 }, uRough: { value: rough } }, side: T.DoubleSide,
    vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position,1.); vP = p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: `uniform float uTone, uTint, uLight, uRough; uniform vec3 uCol; varying vec3 vN; varying vec3 vP; ${PHOTO}
      void main(){ vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 v = normalize(-vP), r = reflect(-v, n);
        float up = r.y * .5 + .5; float e = mix(.16, .92, smoothstep(.42, .86, up)); e = mix(e, .10, exp(-pow((up - .47) / .055, 2.))); e = mix(e, .42, smoothstep(.40, .1, up)); e += .10 * sin(r.x * 9. + r.y * 4.);
        float d = .28 + .72 * max(0., n.z); e = mix(e, d, uRough) * mix(1., .6 + .5 * d, .6);
        float s = pow(max(0., dot(r, v)), mix(60., 9., uRough)); e = uTone * e + s * mix(.95, .28, uRough);
        gl_FragColor = vec4(photo(uCol * (.35 + e * .85) * e * 1.45, uTint) * uLight, 1.); }`,
  });
  const V = (x, y, z) => new T.Vector3(x, y, z), tube = (pts, r, m, seg = 40, closed = false) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, closed, 'centripetal'), seg, r, 9, closed), m);
  const spin = (prof, m, n = 36) => new T.Mesh(new T.LatheGeometry(prof.map(([r, y]) => new T.Vector2(r, y)), n), m);

  // ---- trumpet: about 1 long, the bell looks along +x
  const brass = mat(1.05, [1.0, .74, .30], .06), pearl = mat(1.15, [.95, .93, .86], .7), trumpet = new T.Group(), add = (g, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); g.add(m); return m; };
  const bell = []; for (let i = 0; i <= 26; i++) { const u = i / 26; bell.push([.0135 + .012 * u + .128 * Math.pow(u, 7) + .014 * Math.pow(u, 24), u * .46]); } bell.push([.171, .458], [.166, .452]);
  const b = spin(bell, brass, 48); b.rotation.z = -Math.PI / 2; add(trumpet, b, .06, .06, 0);
  const bow = (x, y0, y1, z, dir) => { const o = [], r = (y0 - y1) / 2; for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; o.push(V(x + dir * r * Math.sin(a), (y0 + y1) / 2 + r * Math.cos(a), z)); } return o; };
  trumpet.add(tube([V(.06, .06, 0), V(-.1, .06, 0), V(-.24, .06, 0), ...bow(-.28, .06, -.06, 0, -1), V(-.2, -.06, 0), V(-.07, -.06, .01)], .0135, brass, 70));
  trumpet.add(tube([V(-.5, .06, .05), V(-.2, .06, .05), V(.16, .06, .05), ...bow(.2, .06, -.06, .05, 1), V(.12, -.06, .05), V(.07, -.06, .03)], .0115, brass, 80));
  for (const [x, z] of [[.17, .05], [.12, .05]]) for (const y of [.06, -.06]) { const f = new T.Mesh(new T.CylinderGeometry(.0165, .0165, .022, 14), brass); f.rotation.z = Math.PI / 2; add(trumpet, f, x, y, z); }
  const mouth = spin([[.006, 0], [.007, .05], [.012, .07], [.021, .085], [.022, .094], [.017, .096], [.009, .088]], brass, 20); mouth.rotation.z = Math.PI / 2; add(trumpet, mouth, -.49, .06, .05);
  const valves = [];
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * .062, g = new T.Group(); add(trumpet, g, x, 0, .022);
    add(g, new T.Mesh(new T.CylinderGeometry(.023, .023, .19, 18), brass)); for (const y of [.097, -.1]) add(g, new T.Mesh(new T.CylinderGeometry(.026, .026, .017, 18), brass), 0, y);
    const p = new T.Group(); g.add(p); add(p, new T.Mesh(new T.CylinderGeometry(.006, .006, .07, 8), brass), 0, .135); add(p, new T.Mesh(new T.CylinderGeometry(.019, .019, .012, 16), pearl), 0, .172); valves.push(p);
  }
  trumpet.add(tube([V(.03, .062, .0), V(.05, .1, 0), V(.075, .11, 0), V(.1, .1, 0), V(.11, .07, 0)], .005, brass, 14)); add(trumpet, new T.Mesh(new T.TorusGeometry(.02, .005, 6, 16), brass), .13, -.088, .05);
  for (const x of [-.18, .14]) add(trumpet, new T.Mesh(new T.CylinderGeometry(.005, .005, .11, 6), brass), x, 0, .0);

  // ---- cowbell: folded sheet, .44 high, its mouth looks down
  const tin = mat(.92, [.86, .70, .40], .45), dark = mat(.3, [.5, .36, .2], 1.), cow = new T.Group();
  const sheet = (k, m, seam) => { const w0 = .105 * k, d0 = .045 * k, w1 = .175 * k, d1 = .098 * k, h = .19, P = [], I = [], N = 7;      // four sides that bulge a little, a flat roof
    const ring = (u) => { const w = w0 + (w1 - w0) * u, d = d0 + (d1 - d0) * u, r = .022, y = h - 2 * h * u, o = []; for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= 4; i++) { const a = (a0 + i / 4) * Math.PI / 2; o.push([sx * (w - r) + r * Math.cos(a), y, sz * (d - r) + r * Math.sin(a)]); } return o; };
    const R = 20; for (let j = 0; j <= N; j++) for (const p of ring(j / N)) P.push(...p); for (let j = 0; j < N; j++) for (let i = 0; i < R; i++) { const a = j * R + i, b = j * R + (i + 1) % R, c = a + R, d = b + R; I.push(a, b, c, b, d, c); }
    if (seam) { const m0 = P.length / 3; P.push(0, h, 0); for (let i = 0; i < R; i++) I.push(m0, (i + 1) % R, i); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const q = g.toNonIndexed(); q.computeVertexNormals(); g.computeVertexNormals(); return new T.Mesh(g, m); };
  cow.add(sheet(1, tin, true)); cow.add(sheet(.955, dark, true));
  cow.add(tube([V(-.06, .185, 0), V(-.058, .25, 0), V(-.03, .275, 0), V(.03, .275, 0), V(.058, .25, 0), V(.06, .185, 0)], .012, tin, 24));
  for (const s of [-1, 1]) { const f = new T.Mesh(new T.BoxGeometry(.012, .38, .03), tin); f.rotation.z = s * .183; add(cow, f, s * .148, 0, 0); for (const y of [-.12, 0, .12]) add(cow, new T.Mesh(new T.SphereGeometry(.011, 8, 6), tin), s * (.148 - y * .183), y, .02); }
  const rim = tube([V(.172, -.19, .09), V(-.172, -.19, .09), V(-.176, -.19, -.09), V(.176, -.19, -.09)], .008, tin, 40, true); cow.add(rim);
  const set = (g, tint, light) => g.traverse((o) => { if (o.isMesh) { o.material.uniforms.uTint.value = tint; o.material.uniforms.uLight.value = light; } });
  return { trumpet, cow, valves, tint: (which, tint, light) => set(which === 'trumpet' ? trumpet : cow, tint, light) };
}
