// The three sheets this scene is drawn on.  WORLD: what the water mirrors.  RINGS: how the water is bent.  SHEET: both together, laid on black paper with chalk.
const noise = `
float h1(vec2 p){ p = fract(p*vec2(.1031,.1030)); p += dot(p, p.yx+33.33); return fract((p.x+p.y)*p.x); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }`;
export const COLD = [.62, .72, .86], CREAM = [.96, .90, .78], WARM = [.95, .50, .19];      // the only three chalks
const chalks = `const vec3 COLD = vec3(.62,.72,.86), CREAM = vec3(.96,.90,.78), WARM = vec3(.95,.50,.19);`;

// ---- one hand of a bird. Five numbers bend its five fingers (hand.json explains the parabola)
export const handVertex = `
attribute vec3 d, e, r, n0, n1; attribute float finger;
attribute vec4 iA, iB, iC, iD, iE;      // A: x y size turn   B: side flap tilt depth   C: four fingers   D: thumb heat light ghost   E: lag, lamp x, lamp y, seed
varying vec3 vN, vR; varying vec4 vD; varying float vF, vSeed, vBig, vHer, vPalm; varying vec2 vL;
void main(){
  vPalm = n0.z; vHer = step(20000., iB.w); vBig = smoothstep(70., 330., iA.z); float c = finger < .5 ? iD.x : finger < 1.5 ? iC.x : finger < 2.5 ? iC.y : finger < 3.5 ? iC.z : iC.w;
  vec3 q = position + c*d + c*c*e, n = normalize(n0 + c*n1);
  float hinge = smoothstep(-.030, .042, q.x);                                   // it beats from the wrist: the hooked thumbs and the crossed arms stay calm
  float a = (iB.y + iE.x*clamp((q.x - .03)/.13, 0., 1.))*hinge, s = sin(a), k = cos(a);      // the end of the wing comes a little late
  q = vec3(q.x*k - q.z*s, q.y, q.x*s + q.z*k); n = vec3(n.x*k - n.z*s, n.y, n.x*s + n.z*k);
  q.x *= iB.x; n.x *= iB.x; q.z += .006*iB.x;
  float ts = sin(iB.z), tk = cos(iB.z); q.yz = vec2(q.y*tk - q.z*ts, q.y*ts + q.z*tk); n.yz = vec2(n.y*tk - n.z*ts, n.y*ts + n.z*tk);
  float z = iA.z/.34; vec2 f = vec2(sin(iA.w), -cos(iA.w)), g = vec2(-f.y, f.x), p = (g*q.x + f*q.y)*z*(1. + 1.1*q.z);
  vN = vec3(g*n.x + f*n.y, n.z); vR = r; vD = iD; vF = finger; vSeed = iE.w; vL = iE.yz;
  gl_Position = projectionMatrix*viewMatrix*vec4(iA.xy + p, iB.w + q.z*z, 1.);
}`;
export const handFragment = `
precision highp float; ${noise} ${chalks}
varying vec3 vN, vR; varying vec4 vD; varying float vF, vSeed, vBig, vHer, vPalm; varying vec2 vL; uniform sampler2D tSkin; uniform float haveSkin;
void main(){
  vec3 n = normalize(vN); if (n.z < 0.) n = -n;
  float along = vR.x, across = vR.y + vR.z*.7, heat = vD.y, ghost = vD.w;      // heat 0 = she comes, cold; 1 = she leaves, warm
  vec2 uv = vec2((vR.x + .140)/.288, 1. - (.076 - vR.y)/.144); uv.y = clamp(uv.y, .004, .996)*.5 + (vPalm > 0. ? .5 : 0.);      // the two drawings of the hand, inside above, back below
  float skin = mix(.62, texture2D(tSkin, uv).r, haveSkin), st = n2(vec2(along*60. + vSeed*9., across*420.));
  float arm = smoothstep(-.150, -.070, along + (st - .5)*.050); if (arm < .10 + .55*st) discard;                // the forearms go out into the dark, like a tail
  float key = max(dot(n, normalize(vec3(-.42, -.62, .66))), 0.), low = max(dot(n, normalize(vec3(vL, .30))), 0.);
  float cold = .19 + .80*pow(key, 1.55), warm = pow(low, 1.7)*.80, form = smoothstep(.02, .50, n.z);      // form: the dark contour that keeps finger from finger
  vec3 A = mix(mix(COLD, CREAM, .22), mix(CREAM, WARM, .42), heat), B = mix(vec3(.33,.44,.62), WARM, .15 + .85*heat);
  vec3 col = cold > warm ? A*cold + B*warm*.35 : B*warm + A*cold*.35; col *= skin*(1.24 + .34*(1. - vBig))*mix(.12, 1., form)*(.80 + .40*st);
  col = mix(col, mix(COLD, WARM, heat)*(.05 + .30*st*skin)*(.4 + .6*n.z), ghost);
  gl_FragColor = vec4(col*vD.z*arm, mix(1., .0, ghost));
}`;

// ---- stars, clouds, the moon
export const flatVertex = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`;
export const fullVertex = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
export const skyFragment = `
precision highp float; ${noise} ${chalks}
varying vec2 vUv; uniform sampler2D tSky, tCloud; uniform vec2 win, mid; uniform float U, stars, cloudEdge, cloudDrift, cloudLight, brass, moon, moonUp, turn, t, haveSky, haveCloud; uniform vec2 moonAt; uniform float far;
void main(){
  vec2 p = vec2(vUv.x, 1.-vUv.y)*win, q = (p - mid)/U;                        // css pixels, and heads
  float c = cos(turn), s = sin(turn); vec2 r = vec2(c*q.x - s*q.y, s*q.x + c*q.y);
  vec2 su = r/vec2(2600., 1462.) + .5; vec3 sk = texture2D(tSky, vec2(su.x, 1.-su.y)).rgb*haveSky;
  float tw = .75 + .25*sin(t*2.1 + 40.*h1(floor(r/26.)));
  vec3 col = max(sk - .05, 0.)*1.5*stars*(tw + far*smoothstep(80., -420., q.y)*step(.45, h1(floor(r/26.) + floor(t*6.))));
  float m = length(q - moonAt), disc = smoothstep(63., 59., m), halo = exp(-max(m-60., 0.)/150.);
  // clouds come from behind us: bottom to top. cloudEdge 0 = none, 1 = all of the sky
  vec2 cu = vec2(q.x/2400. + .5 + cloudDrift*.03, .5 - (q.y + 90.*sin(cloudDrift*.4))/1350. + cloudDrift*.11);
  vec3 cl = max(texture2D(tCloud, cu).rgb, texture2D(tCloud, cu*1.37 + vec2(.37, .46)).rgb*.72)*haveCloud; float cv = max(cl.r, max(cl.g, cl.b));
  vec2 wq = mat2(.79, .61, -.61, .79)*q + (cl.rg - .3)*70. + vec2(38.*sin(q.y/97. + 1.3), 31.*sin(q.x/113.)); float w = n2(wq/210. + vec2(0., cloudDrift*1.3))*.62 + n2(wq/70. + vec2(3., cloudDrift*2.1))*.38;
  float at = (q.y + 560.)/1120.;                                               // 0 top, 1 bottom
  float a = smoothstep(.0, .34, at - (1.16 - 1.52*cloudEdge) + (w - .5)*.75)*smoothstep(0., .07, cloudEdge);
  float light = cloudLight + brass*1.1*exp(-m/330.) + moonUp*.5*halo;
  col = mix(col, cl*light, a*smoothstep(.0, .30, cv + .22*a));
  float mare = n2(q/19. + 4.)*.55 + n2(q/8.)*.2;
  col = mix(col, mix(CREAM, COLD, .25)*(1.02 - .55*mare), disc*moon); col += mix(COLD, CREAM, .3)*halo*.13*moon*(1. - disc);
  gl_FragColor = vec4(col, .18);
}`;

// ---- my own head in the water: three paintings of it, and the eyes that follow her
export const headFragment = `
precision highp float; ${chalks}
varying vec2 vUv; uniform sampler2D tA, tB, tC, tE; uniform float lamp, star, back, flicker; uniform vec4 look;      // look: from, to, how far, lids
vec3 eye(float k, vec2 e){ return texture2D(tE, vec2(e.x, 1. - (clamp(e.y, .02, .98) + k)/5.)).rgb; }
void main(){
  vec4 a = lamp > .002 ? texture2D(tA, vUv) : vec4(0.), b = star > .002 ? texture2D(tB, vUv) : vec4(0.), c = back > .002 ? texture2D(tC, vUv) : vec4(0.);
  vec2 e = (vec2(vUv.x, 1.-vUv.y) - vec2(.3516, .3477))/vec2(.3437, .125);      // the box round the eyes
  if (back < 1. && e.x > 0. && e.x < 1. && e.y > 0. && e.y < 1.) {
    vec4 q = vec4(0.); float in1 = look.x > .5 ? 1. - look.z : 0., in2 = look.y > .5 ? look.z : 0.; if (in1 > 0.) q += vec4(eye(look.x - 1., e), 1.)*in1; if (in2 > 0.) q += vec4(eye(look.y - 1., e), 1.)*in2; if (look.w > 0.) q = mix(q, vec4(eye(4., e), 1.), look.w);
    float k = smoothstep(0., .10, e.x)*smoothstep(1., .90, e.x)*smoothstep(0., .22, e.y)*smoothstep(1., .78, e.y); q *= k;
    float l = dot(q.rgb, vec3(.33,.5,.17)); a.rgb = a.rgb*(1. - q.a) + q.rgb; b.rgb = b.rgb*(1. - q.a) + l*vec3(.56,.64,.76);
  }
  vec3 col = a.rgb*lamp*flicker + b.rgb*star; float m = max(a.a*min(1., lamp*4.), b.a*min(1., star*4.)); m = mix(m, c.a, back); col = mix(col, c.rgb, back);
  if (m < .01) discard; gl_FragColor = vec4(col, m);
}`;

// ---- rings: each note that touches the water. rg = where the picture is bent to, b = cold chalk on the crest, a = warm chalk
export const ringVertex = `
attribute vec4 iA, iB; varying vec2 vP; varying vec4 vB; varying float vW, vR;      // A: x y radius width   B: bend, cold, warm, dot
void main(){ float R = iA.z + iA.w*3.; vP = position.xy*R; vB = iB; vW = iA.w; vR = iA.z; gl_Position = projectionMatrix*viewMatrix*vec4(iA.xy + vP*vec2(1., .62), 0., 1.); }`;
export const ringFragment = `
precision highp float; ${noise} varying vec2 vP; varying vec4 vB; varying float vW, vR;
void main(){
  float d = length(vP); vec2 dd = d > .5 ? vP/d : vec2(0.); float hand = n2(dd*1.7 + vB.xw*3. + 20.), broken = mix(1., smoothstep(.12, .40, n2(dd*4.1 + vB.x*7. + 50.)), smoothstep(12., 60., vR)); float x = (d - vR - (hand - .5)*min(vW*1.1, vR*.10))/(vW*(.75 + .8*hand)), g = exp(-x*x*.9), w = cos(x*2.6)*g; vec2 dir = dd;
  float crest = pow(max(w, 0.), 2.2)*broken, second = pow(max(cos(x*2.6 + 2.6)*exp(-(x+1.6)*(x+1.6)*.6), 0.), 3.)*.45, spot = vB.w*exp(-d*d/(vW*vW*.5));
  float inside = smoothstep(0., vW*1.5, d); dir.y *= .62;
  gl_FragColor = vec4(dir*sin(x*2.6)*g*vB.x*inside, (crest + second)*vB.y + spot*min(vB.y*3., 1.), (crest + second)*vB.z + spot*min(vB.z*3., 1.));
}`;

// ---- the sheet of paper
export const sheetFragment = `
precision highp float; ${noise} ${chalks}
varying vec2 vUv; uniform sampler2D tWorld, tBirds, tRings, tPaper, tBefore; uniform vec2 win, mid, px, beforeSize; uniform float U, t, heave, tear, tearT, enter, fade; uniform vec2 boil; uniform vec4 holes[10]; uniform float night; uniform vec3 glow, silver, herd;
void main(){
  vec2 p = vec2(vUv.x, 1.-vUv.y)*win, q = (p - mid)/U;
  vec4 R = texture2D(tRings, vUv);
  // the slow heave of the lake: three long waves, and two short ones that break the picture into bands
  vec2 k1 = vec2(.0052, .0118), k2 = vec2(-.0091, .0063), k3 = vec2(.0031, -.0197); float a1 = dot(q,k1) + t*.9, a2 = dot(q,k2) - t*.71, a3 = dot(q,k3) + t*1.27;
  float a4 = q.y*.082 + q.x*.012*sin(a2) + t*2.1 + sin(a1)*2.2, a5 = q.y*.131 - q.x*.021 - t*2.9 + sin(a3)*1.7;
  vec2 b = heave*(k1*cos(a1)*700. + k2*cos(a2)*520. + k3*cos(a3)*260. + vec2(5.2*sin(a4) + 2.8*sin(a5), 2.6*cos(a4) + 1.4*cos(a5))*(.55 + .45*sin(a2*1.3 + a3*.6))) + R.rg;
  vec4 P = texture2D(tPaper, p/512. + boil);
  vec2 calm = (b - R.rg)*.5 + R.rg*.28;
  if (tear > .002) { float d1 = tearT*1.6; vec2 g1 = vec2(q.x/92., q.y/250. - d1), g2 = vec2(q.x/33. + 9., q.y/88. - d1*1.9);
    b += tear*(vec2(n2(g1) - .5, (n2(g1.yx*vec2(1.,1.3) + 17.) - .5)*2.1)*250. + vec2(n2(g2) - .5, (n2(g2 + 31.) - .5)*1.7)*74.); }
  vec2 uv = clamp(vUv + vec2(b.x, -b.y)*U/win, .001, .999);
  vec4 w = texture2D(tWorld, uv); if (tear > .002) w.rgb += texture2D(tBirds, uv).rgb*.42*min(1., tear*1.6);
  float slope = dot(b, vec2(-.5,-.86)); w.rgb *= (1. + clamp(slope*.016, -.45, .6))*(1. - .42*min(1., tear*1.3));
  vec4 bird = texture2D(tBirds, clamp(vUv + vec2(calm.x, -calm.y)*U/win, .001, .999));      // the picture tears, the birds do not: they are why it tears
  vec3 col = w.rgb*(1. - bird.a) + bird.rgb; float own = mix(w.a, 1., bird.a);
  float grain = (P.r - .5)*3.2 + (P.g - .5)*2.3;                               // the tooth of the paper, and the stroke of the flat chalk
  float L = max(col.r, max(col.g, col.b)); vec3 hue = col/max(L, .004);
  float cov = clamp((L*2.35 - .30 + grain*.25)*1.3, 0., 1.)*smoothstep(.02, .10, L);
  col = mix(col*(1. + grain*.10), hue*cov*(.66 + .34*L), own); float under = 1. - .85*bird.a;
  // chalk on the crests of the rings, and a breath of it on the long waves
  float lineC = clamp((R.b*1.9 - .42 + grain*.42)*1.6, 0., 1.)*smoothstep(.04, .2, R.b), lineW = clamp((R.a*1.9 - .42 + grain*.42)*1.6, 0., 1.)*smoothstep(.04, .2, R.a);
  col = max(col, mix(COLD, CREAM, .35)*lineC*.86*under); col = max(col, WARM*lineW*.92*under);
  // short flat strokes on the crests, as one draws water. Orange where the lamp lies on it
  vec4 D = texture2D(tPaper, vec2(q.x/760. + .021*sin(a1), (q.y + 7.*sin(a1) + 5.*sin(a2))/118.) + vec2(t*.0016, t*.0023)); float crest = .5 + .5*sin(a4 + a5*.3);
  vec2 lm = (p - silver.xy)/U; float mx = lm.x/(40. + .15*max(lm.y, 0.)), moonPath = silver.z*exp(-mx*mx)*smoothstep(20., 110., lm.y)*(1. - .6*smoothstep(250., 850., lm.y)), hair = 1. - smoothstep(.02, .15, w.a);
  float ahead = herd.x*exp(-max(q.y + 470., 0.)/herd.y)*(.55 + .45*sin(q.y*.021 - herd.z));      // the wings of the forty-eight, long before you see them
  float lift = min(1., moonPath + ahead*.8), dash = smoothstep(.60 - .15*lift, .86 - .10*lift, D.b*.72 + D.a*.28 + .10*crest + .07*(heave - .3)) * smoothstep(.0, .25, heave);
  vec2 lp = (p - glow.xy)/U; float path = glow.z*exp(-lp.x*lp.x/7200.)*smoothstep(-30., 40., lp.y)*1.2 + glow.z*.35*exp(-dot(lp, lp*vec2(1.,1.6))/130000.);
  dash *= 1. - .8*hair; float dc = clamp((dash*(.62 + path + moonPath*.5 + ahead*.5) - .30 + grain*.33)*1.5, 0., 1.)*smoothstep(.05, .3, dash); col = max(col, mix(COLD*.46*night*smoothstep(.30, .72, texture2D(tPaper, q/2300. + vec2(.13, t*.0031)).a), mix(CREAM, WARM, .62), clamp(path*1.6, 0., 1.))*dc*under); col = max(col, max(CREAM*.88*clamp(moonPath, 0., 1.), mix(COLD, CREAM, .35)*.95*clamp(ahead, 0., 1.))*dc*under);
  if (enter < 1.) {
    // it was only lying on the water. Every drop makes a hole in it, and through the holes you see down
    vec2 e = vec2(b.x*4.6, -b.y*4.6)*U/win*smoothstep(.0, .22, enter); vec2 bu = vUv + e; float s1 = win.x/win.y, s2 = beforeSize.x/beforeSize.y; bu = (bu - .5)*(s1 > s2 ? vec2(1., s2/s1) : vec2(s1/s2, 1.)) + .5;
    float edge = (P.r - .5)*34. + (P.b - .5)*150. + (texture2D(tPaper, q/1500.).a - .5)*240.; float open = 0., rim = 0.;
    for (int i = 0; i < 10; i++) { if (holes[i].z <= 0.) continue; float d = length(p - holes[i].xy)/U + edge*min(1., holes[i].z/260.); open = max(open, smoothstep(holes[i].z + 14., holes[i].z - 14., d)); rim = max(rim, exp(-abs(d - holes[i].z)/9.)*holes[i].w); }
    vec3 o = texture2D(tBefore, clamp(bu, .001, .999)).rgb; o = mix(o, vec3(dot(o, vec3(.3,.55,.15)))*mix(vec3(1.), COLD, .5), smoothstep(.15, .8, enter)*.7)*(1. - .55*smoothstep(.1, .7, enter)); 
    o *= mix(1., .55 + .9*P.r, smoothstep(.0, .3, enter));
    o = max(o, max(mix(COLD, CREAM, .35)*lineC, WARM*lineW)*.8*smoothstep(.02, .16, enter)); o = max(o, COLD*.42*dc*smoothstep(.04, .3, enter));      // it is water from the first moment on
    float keep = (1. - open)*(1. - smoothstep(.72, .97, enter + (P.b - .5)*.2));
    col = mix(col, o, keep); col = max(col, CREAM*rim*smoothstep(.3,.8, .55 + grain)*1.35*(1. - smoothstep(.55, .95, open))*(1. - smoothstep(.8, 1., enter)));
  }
  col = max(col, vec3(.030,.031,.038) + (P.r - .5)*.022 + (P.g - .5)*.012);
  gl_FragColor = vec4(col*fade, 1.);
}`;
// the boat's rim and the lamp on it: above the water, never bent
export const thingFragment = `
precision highp float; varying vec2 vUv; uniform sampler2D map; uniform vec3 lit; uniform float warm, cold, flame, have; uniform vec2 at;
void main(){ vec4 c = texture2D(map, vUv); if (c.a*have < .02) discard; float w = max(0., c.r - c.b); vec3 dark = vec3(dot(c.rgb, vec3(.3,.5,.2)))*vec3(.50,.60,.76)*cold; vec3 o = dark + c.rgb*warm; gl_FragColor = vec4(o, c.a*have); }`;
