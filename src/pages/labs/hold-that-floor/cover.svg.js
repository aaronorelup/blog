// The sleeve is typeset and cut here. All measurements are in a 1000-unit square.
export const prerender = true;

const ink = '#122323';
const red = '#ec4827';
const stock = '#f3e6c6';
const teal = '#057a7b';

// Solid, square-shouldered display lettering. Each printing block is 70 by 100.
const letters = {
  H: 'M0 0H23V38H47V0H70V100H47V59H23V100H0Z',
  O: 'M0 33Q0 0 35 0T70 33V67Q70 100 35 100T0 67ZM24 29V71Q24 81 35 81T46 71V29Q46 19 35 19T24 29Z',
  L: 'M0 0H24V79H68V100H0Z',
  D: 'M0 0H34Q70 0 70 33V67Q70 100 34 100H0ZM24 20V80H33Q46 80 46 68V32Q46 20 33 20Z',
  T: 'M0 0H70V21H47V100H23V21H0Z',
  A: 'M0 100L20 0H50L70 100H46L43 81H27L24 100ZM29 62H41L35 23Z',
  F: 'M0 0H70V20H24V41H62V61H24V100H0Z',
  R: 'M0 0H37Q69 0 69 29Q69 50 55 55L71 100H45L33 62H24V100H0ZM24 19V43H33Q46 43 46 31T33 19Z',
};

function title(text, x, y, w, h, fill) {
  let cursor = 0;
  const blocks = [...text].map(c => {
    if (c === ' ') { cursor += 26; return ''; }
    const block = `<path transform="translate(${cursor})" d="${letters[c]}"/>`;
    cursor += 77;
    return block;
  });
  return `<g fill-rule="evenodd" fill="${fill}" transform="translate(${x} ${y}) scale(${w / (cursor - 7)} ${h / 100})">${blocks.join('')}</g>`;
}

function grain() {
  let seed = 23;
  const next = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
  let light = '', heavy = '';
  for (let n = 0; n < 320; n++) {
    const mark = `M${Math.floor(next() * 127)} ${Math.floor(next() * 127)}h${n % 9 === 0 ? 3 : 1}`;
    if (n % 3) light += mark;
    else heavy += mark;
  }
  return `<pattern id="pulp" width="127" height="127" patternUnits="userSpaceOnUse">
    <path stroke="${stock}" stroke-width="1.3" d="${light}"/>
    <path stroke="${ink}" stroke-width="1" d="${heavy}"/>
  </pattern>`;
}

function grooves() {
  return Array.from({ length: 27 }, (_, i) => {
    const r = 217 + i * 5.65;
    const band = i % 6 === 0;
    return `<circle r="${r.toFixed(1)}" fill="none" stroke="${band ? stock : teal}"
      stroke-width="${band ? 2.4 : 1.3}" opacity="${band ? 0.72 : 0.9}"/>`;
  }).join('');
}

function keys() {
  const x = (n, u) => Math.round(573 + (n - 5.5) * (29 + u * 30));
  const y = u => Math.round(789 + u * 147);
  let out = '';
  for (let i = 0; i < 11; i++) {
    out += `<path d="M${x(i,0)} 789H${x(i+1,0)}L${x(i+1,1)} 936H${x(i,1)}Z" fill="${stock}" stroke="${ink}" stroke-width="4"/>`;
  }
  for (const n of [1,2,4,5,6,8,9]) {
    const u = 0.52;
    out += `<path d="M${x(n-.32,0)} 789H${x(n+.32,0)}L${x(n+.32,u)} ${y(u)}H${x(n-.32,u)}Z" fill="${ink}"/>`;
  }
  return out;
}

// Draw the seven characters in the same square-cut hand as the display type.
// The obi reads 音楽専用昇降機, a lift reserved for music.
const kanji = {
  音: 'M50 7V15M13 18H87M28 23L35 36M72 23L65 36M7 40H93M20 94V54H80V94M20 72H80M20 90H80',
  楽: 'M50 6L45 15M34 48H66V16H34ZM34 32H66M10 14L21 23M22 39L9 48M91 14L80 23M78 39L91 48M7 63H93M50 50V95M44 64Q31 82 9 90M56 64Q69 82 91 90',
  専: 'M10 14H90M50 5V53M19 53V26H81V53ZM19 39H81M6 66H94M70 57V91H56M23 76L33 86',
  用: 'M8 92Q17 76 17 55V12H85V91H72M18 37H84M18 61H84M50 13V90',
  昇: 'M21 42V9H79V42ZM21 25H79M46 50L14 56M7 67H93M34 54V65Q34 83 14 93M68 49V94',
  降: 'M9 94V10H33L24 38Q44 69 20 69M58 6Q51 20 40 27M55 14H86Q75 41 40 49M49 23Q65 42 94 47M43 61H89M49 63L43 78H94M72 51V95',
  機: 'M19 6V94M5 29H32M18 32L5 65M20 41L31 55M51 6L38 23L48 30M58 17L37 41L57 39M56 34L59 43M82 6L69 23L79 30M89 17L68 41L89 39M87 34L91 44M36 55H94M61 43Q69 88 88 93L94 82M86 64Q74 83 55 94M47 57Q46 79 32 92M46 70L57 79M77 45L81 51',
};

function obi() {
  const glyph = (c, y) =>
    `<path d="${kanji[c]}" stroke-width="${c === '機' ? 7.3 : 9.3}" transform="translate(55 ${y}) scale(.78)"/>`;
  const label = [...'音楽専用'].map((c,i) => glyph(c,218 + i * 87)).join('');
  const lift = [...'昇降機'].map((c,i) => glyph(c,565 + i * 83)).join('');
  return `<rect x="38" width="128" height="1000" fill="${ink}" opacity=".18"/>
    <rect x="30" width="128" height="1000" fill="${red}"/>
    <path d="M40 0V1000M148 0V1000M43 197H146M43 833H146" stroke="${ink}" stroke-width="3"/>
    <path d="M58 99L94 38L130 99ZM58 114H130L94 175Z" fill="${ink}"/>
    <g fill="none" stroke-linecap="square" stroke-linejoin="bevel">
      <g stroke="${stock}">${label}</g>
      <g stroke="${ink}">${lift}</g>
    </g>
    <g text-anchor="middle" font-family="Arial, sans-serif" font-weight="900">
      <text x="94" y="878" font-size="23" letter-spacing="3" fill="${ink}">HTF</text>
      <text x="94" y="953" font-family="Arial, sans-serif" font-size="79" letter-spacing="-6" fill="${ink}">10</text>
    </g>`;
}

export function GET() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000" role="img" aria-labelledby="name description">
  <title id="name">Hold That Floor</title>
  <desc id="description">Two dancers inside a smiling lift on a vinyl record. An open piano keyboard leads out of the doors.</desc>
  <defs>
    ${grain()}
    <clipPath id="window"><rect x="188" y="306" width="775" height="626"/></clipPath>
    <pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(24)">
      <circle cx="4" cy="4" r="2.1" fill="${ink}"/>
    </pattern>
  </defs>
  <rect width="1000" height="1000" fill="${stock}"/>
  ${title('HOLD THAT',188,36,775,109,ink)}
  ${title('FLOOR',188,156,557,129,red)}
  <g transform="translate(762 157)" fill="${teal}">
    <path fill-rule="evenodd" d="M0 0H201V127H0ZM5 5V122H196V5Z"/>
    <path d="M5 84H196V123H5Z"/>
    <g fill="none" stroke="${teal}" stroke-width="7">
      <circle cx="82" cy="44" r="30"/><circle cx="119" cy="44" r="30"/>
    </g>
    <path d="M18 44H40M161 44H183" stroke="${teal}" stroke-width="4"/>
    <text x="103" y="114" text-anchor="middle" font-size="30" font-family="Arial, sans-serif" font-weight="900" letter-spacing="4" fill="${stock}">STEREO</text>
  </g>
  <g clip-path="url(#window)">
    <rect x="188" y="306" width="775" height="626" fill="${teal}"/>
    <path fill="url(#dots)" d="M188 306L964 932H188ZM964 306V932L188 306Z"/>
    <g transform="translate(573 642)">
      <circle r="368" fill="${ink}"/>
      ${grooves()}
      <path d="M0 0L-344 -130A368 368 0 0 1 -294 -221ZM0 0L344 130A368 368 0 0 1 294 221Z" fill="${stock}" opacity=".16"/>
      <circle r="255" fill="${red}"/>
      <circle r="236" fill="url(#dots)"/>
    </g>
    <!-- Enamel car, open doors and the third passenger. -->
    <path d="M351 365H800V794H351Z" fill="${ink}"/>
    <path d="M353 357H793V788H353Z" fill="${stock}"/>
    <path d="M365 370H781V778H365Z" fill="${ink}"/>
    <path d="M365 425H781" stroke="${stock}" stroke-width="10"/>
    <path d="M501 409L521 382L541 409Z" fill="${red}"/>
    <path d="M610 384H650L630 411Z" fill="${stock}"/>
    <text x="576" y="410" fill="${stock}" font-family="monospace" font-size="36" font-weight="bold" text-anchor="middle">03</text>
    <path d="M365 430H411V787H365ZM735 430H781V787H735Z" fill="${red}"/>
    <path d="M403 430V787M743 430V787" stroke="${ink}" stroke-width="6"/>
    <path d="M413 430H733V787H413Z" fill="${ink}"/>
    <g fill="${stock}">
      <ellipse cx="552" cy="464" rx="15" ry="23" transform="rotate(-12 552 464)"/>
      <ellipse cx="594" cy="464" rx="15" ry="23" transform="rotate(12 594 464)"/>
    </g>
    <circle fill="${ink}" cx="551" cy="474" r="9"/><circle fill="${ink}" cx="595" cy="474" r="9"/>
    <path d="M518 477Q573 532 628 477Q578 562 518 477Z" fill="${red}"/>
    <!-- Director points. Player answers in the other ear. -->
    <g fill="${stock}">
      <circle cx="492" cy="571" r="29"/>
      <path d="M467 613Q492 592 517 609L531 690L479 700Z"/>
      <path d="M453 762H485L499 777H453ZM553 728L574 719L590 739L562 746Z"/>
    </g>
    <g stroke="${stock}" stroke-width="23" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M488 618L440 650L464 686M507 621L548 598L558 558"/>
      <path d="M495 688L466 725L468 763M515 685L552 686L564 726" stroke-width="27"/>
      <path d="M556 562L569 538" stroke-width="9"/>
    </g>
    <path d="M482 535L474 512M460 545L442 532M510 536L518 519" stroke="${red}" stroke-width="7"/>
    <g fill="${red}">
      <circle cx="660" cy="559" r="29"/>
      <path d="M636 597Q659 582 680 607L657 688L607 675Z"/>
      <path d="M632 763H666L677 777H632ZM566 658L586 665L577 682L553 680Z"/>
    </g>
    <g stroke="${red}" stroke-width="23" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M644 609L608 627L587 601M669 612L706 606L710 567"/>
      <path d="M623 668L597 704L576 676M644 677L666 721L648 763" stroke-width="27"/>
    </g>
    <path d="M669 519L678 499M692 534L709 523" stroke="${stock}" stroke-width="7"/>
    ${keys()}
  </g>
  <g fill="${ink}" font-family="Arial, sans-serif" font-weight="bold" font-size="19" letter-spacing="2">
    <text x="188" y="969">TWO PASSENGERS</text>
    <text x="573" y="969" text-anchor="middle">TEN FLOORS</text>
    <text x="963" y="969" text-anchor="end">20 MINUTES</text>
  </g>
  ${obi()}
  <path d="M4 5H997V998H4Z" fill="none" stroke="${ink}" stroke-width="5" opacity=".13"/>
  <rect width="1000" height="1000" fill="url(#pulp)" opacity=".27"/>
</svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
}
