// The homepage's winter (data/season.js). The contract (scene/scene.js mount, world/index.js buildWorld):
//   colours: { day: {...}, night: {...} }  new palette keys (or a few existing ones changed), both modes, hex numbers
//   build(s, kit) -> Object3D[]            the season's parts, added before the static collapse
//   particles (optional): { build(s, kit) -> Object3D, set(s, f), update(s, seconds) }  in place of the petals;
//                         set keeps s.petalCount (0 = nothing falls, the scene then draws only when the camera moves)
// The garden in a picture book's winter, in the scene's own toon-and-ink, one small thing to find at each stop:
//   garden   snow falling in place of the petals and lying on the roof, the ridge, the lanterns, the stones and on top
//            of the pink canopies; a fir in a wooden tub with three presents on the left, a yukidaruma on the right,
//            and a string of small gold and vermilion bulbs along the eave from either side of the card toward the
//            corners
//   alcove   a slim swag of fir boughs with warm bulbs on the tokonoma's head beam, snow on the painting's mountains
//   desk     three stockings under the window, a cream mug of cocoa at the desk's near end, snow on the court wall
//   tea room hot chocolate with whipped cream at two corners of the tea table
//   gate     a small wreath over the doorway, the tree and its star through the bay, snow falling past it
// On a tall, narrow window (a phone: the portrait cameras of camera.js, aspect under 0.9, decided once when the world
// is built) each card covers most of its stop, so the props move to the strips it leaves or stay out of sight rather
// than ghost through the glass behind the text: the tree with its presents and the snowman stand in the lawn under
// the garden card, with two bulbs of the eave's string in the strip of eave left of it, the stockings hang from the
// desk window's head rail above its card, a mug of cocoa waits on the tatami under the tea room's card, a pair of
// presents waits on the mat under the alcove's card and another under the gate's, and the swag, the rest of the eave
// lights and the wreath (whose beams sit behind their cards) are left out. A window resized across that line keeps
// the layout it was built with.
// Nothing moves but the snow; no light is added (every glow is a flat colour). One prop per file in winter/ (gifts.js:
// the phone's floor presents).
import { BackSide, ShaderChunk, ShaderMaterial } from 'three';
import { P } from '../palette.js';
import { buildAlcove } from './winter/alcove.js';
import { buildCaps } from './winter/caps.js';
import { buildCocoa } from './winter/cocoa.js';
import { buildGifts } from './winter/gifts.js';
import { buildLights } from './winter/lights.js';
import { SNOW } from './winter/snow.js';
import { buildSnowman } from './winter/snowman.js';
import { buildStockings } from './winter/stockings.js';
import { buildTree } from './winter/tree.js';
import { buildWreath } from './winter/wreath.js';

// Snow and fir are lit by the moon, not by the house: the night lamps (world/lamps.js, point lights with no shadows)
// reach through walls, and at full strength they warmed every drift near the house to a lilac grey and turned the
// fir's house-facing side (the side the gate sees) an olive khaki. These two materials take only a share of the lamps'
// light (the snow a fifth, enough to warm what lies right by the lit shoji; the fir a tenth), so each keeps one moonlit
// key at every stop. One program per share (the cache key), shared by every material damped by the same share.
function damped(mat, share) {
  mat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>',
      ShaderChunk.lights_fragment_begin.replace('getPointLightInfo( pointLight, geometryPosition, directLight );',
        `getPointLightInfo( pointLight, geometryPosition, directLight ); directLight.color *= ${share.toFixed(2)};`));
  };
  mat.customProgramCacheKey = () => `xmas-damped-${share.toFixed(2)}`;
  return mat;
}

// The small props' line: the kit's own outline colour (its ink shader's colour uniform, shared, so the time of day
// repaints it with the house's line: palette.js paint), drawn back-faced on a shell the prop already pushed out to its
// own width (util.js shell), so it adds no width of its own
function line(kit) {
  return new ShaderMaterial({
    side: BackSide,
    uniforms: { uC: kit.ink.uniforms.uC },
    vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 uC;\nvoid main(){ gl_FragColor = vec4(uC, 1.0); }',
  });
}

export default {
  // Every colour is the palette's or derived from it:
  //   snow      day = cloud #FFFFFF; night = a moonlit grey-lavender, #CCCDE2: the night clouds' and the paper's
  //             family. Under the night rig alone it came out at half the flakes' value (a slate-blue snowman, grey
  //             puddles), so at night it also gives off a little of its own grey ('snowEmis', black by day): lit, it
  //             sits about #6A7095, the lightest unlit surface in the garden after the shoji, still under the lamps
  //             and a step under the flakes. Snow takes only a fifth of the house's lamplight (damped above), so the
  //             drifts by the lit shoji and the stones seen from the gate stay moonlit like the rest
  //   flake     day = cloud #FFFFFF; night = the moonlight #A8B4E4 at 70% over the night coin rim #5A5470, #9197C2:
  //             the same moonlit snow as the cards' caps (season.css), a step over the snow lying on the ground
  //   xgold     the UI's gold heading, #BE7A10 by day and #F0C06A by night: flat for the star and the baubles (they
  //             glow at night); lit for the presents' ribbons and a stocking (they dim with the night)
  //   xberry    day = vermilion #C2603F; night = the UI's night terracotta #E2795C, flat: the coral bulbs and the red
  //             baubles, the only other things that glow
  //   xfir      the fir's lit green: by day the palette's dark leaf #6E8B3D, at night the day leaf #8FAE55, so under the
  //             moon the tree stays a readable dark green (about #314327) instead of going black against the lawn; it
  //             takes only a tenth of the lamplight, so its side toward the house (the side the gate sees) stays that
  //             green rather than khaki. The tree, the garland's bough and the wreath's ring are all this one fir
  //   xclump    the darker fir clumps that break the garland's and the wreath's edges: one step under the fir as it
  //             renders, about 0.8 of it (#546A2E by day, derived from the lit #6A8337); at night the palette's own
  //             night dark leaf #2C3B29, under the moonlit fir's #354829. Flat, so they stay darker than the bough by
  //             day and at night
  //   xgiftRE, xgiftSE   the red and the slate presents are the palette's own vermilion and cushion slate, lit (so
  //             a box shows its faces by day), giving off a little of their own night colour at night as the snow does
  //             ('snowEmis'; black by day): lit by the moon alone they went near black (#240E0D, #0D1329) under a tree
  //             whose ornaments glow, so at night each comes out about at the palette's night value (the scarf's
  //             #803D2C; the cushions' #39425F, lifted to about #3E4868) and keeps its colour. Nothing is lit by them
  // and the palette's own vermilion as a flat colour (red by day, a muted brick at night) for the bows and the
  // snowman's scarf. The small props' lines (bulbs, bows, mugs, the wire, the neighbours' roofs, the phone's floor
  // presents) and the snowman's coal are drawn in the scene's own outline colour: the kit's ink shader (world/kit.js),
  // which writes the ink key's value as it is, so it renders the near-black #0B0B0E by day the tea cups and the house
  // are lined in, not the slate a lit or flat material of the same key shows. Their widths stay their own (util.js
  // shell). The eave bulbs are the house's lamp paper (cream by day, warm gold at night) and the xberry.
  colours: {
    day: { snow: 0xFFFFFF, snowEmis: 0x000000, flake: 0xFFFFFF, xgold: 0xBE7A10, xberry: 0xC2603F, xfir: 0x6E8B3D,
      xclump: 0x546A2E, xgiftRE: 0x000000, xgiftSE: 0x000000 },
    night: { snow: 0xCCCDE2, snowEmis: 0x4A4A58, flake: 0x9197C2, xgold: 0xF0C06A, xberry: 0xE2795C, xfir: 0x8FAE55,
      xclump: 0x2C3B29, xgiftRE: 0x783825, xgiftSE: 0x3A435D },
  },
  build(s, kit) {
    const snow = damped(kit.L('snow', { emissive: P.snowEmis }), 0.2);
    kit.reg.push({ mat: snow, key: 'snowEmis', prop: 'emissive' });     // repainted with the time of day, like the shoji
    const mats = {
      snow, gold: kit.B('xgold'), goldLit: kit.L('xgold'), berry: kit.B('xberry'), ribbon: kit.B('vermilion'),
      ink: line(kit), fir: damped(kit.L('xfir'), 0.1), clump: kit.B('xclump'),
      giftRed: kit.L('vermilion', { emissive: P.xgiftRE }), giftSlate: kit.L('cushion', { emissive: P.xgiftSE }),
    };
    kit.reg.push({ mat: mats.giftRed, key: 'xgiftRE', prop: 'emissive' }, { mat: mats.giftSlate, key: 'xgiftSE', prop: 'emissive' });
    // a phone's tall window: the portrait cameras (camera.js; scene.js sets s.portrait only after the world is built)
    const env = { portrait: typeof innerWidth !== 'undefined' && innerWidth / innerHeight < 0.9 };
    return [
      buildCaps(kit, mats), buildTree(kit, mats, env), buildSnowman(kit, mats, env), buildLights(kit, mats, env),
      buildAlcove(kit, mats, env), buildStockings(kit, mats, env), buildCocoa(kit, mats, env), buildGifts(kit, mats, env),
      ...buildWreath(kit, mats, env),
    ];
  },
  particles: SNOW,
};
