// Reads back what scripts/tools/tea-house/pack.js wrote (its head comment has the format): the vertices as one buffer
// of 16 bytes each, laid out for world.glsl, the indices, and the sets drawn from them. breath() lets the page answer
// between the parts, so a slow phone never waits on the whole of it.
export const breath = () => new Promise((ok) => { setTimeout(ok); });

export async function unpack(bytes) {
  const raw = await new Response(new Blob([await bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
  const headLen = new DataView(raw).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, headLen)));
  const { n } = head, src = new Uint8Array(raw, 4 + headLen);
  const data = new ArrayBuffer(n * 16), pos = new Int16Array(data), col = new Uint8Array(data), dir = new Int8Array(data);
  let at = 0;
  // each number is written as its difference from the one `back` rows up, its sign in the lowest bit
  for (let c = 0; c < head.back.length; c++) {
    const back = head.back[c];
    if (c < 3) {
      for (let i = 0, to = c, from = c - back * 8; i < n; i++, to += 8, from += 8) {
        const z = src[at + i] | (src[at + n + i] << 8);
        pos[to] = (from < 0 ? 0 : pos[from]) + ((z >> 1) ^ -(z & 1));
      }
      at += 2 * n;
    } else {
      // a byte each: 8 9 shading normal, 10 11 outline normal, 12 material, 7 flags, 6 sway, 13 sky, 14 lamp
      const first = [8, 9, 10, 11, 12, 7, 6, 13, 14][c - 3];
      for (let i = 0, to = first, from = first - back * 16; i < n; i++, to += 16, from += 16) {
        const z = src[at + i];
        col[to] = (from < 0 ? 0 : col[from]) + ((z >> 1) ^ -(z & 1));
      }
      at += n;
    }
    if (c % 4 === 3) await breath();
  }
  const wide = Int8Array.from({ length: 256 }, (_, v) => Math.round((((v << 24 >> 24) - 32) / 31) * 127));
  for (let i = 8; i < data.byteLength; i += 16) for (let k = i; k < i + 2; k++) {
    const nor = col[k], hull = nor + dir[k + 2];
    dir[k] = wide[nor]; dir[k + 2] = wide[hull & 255];
  }
  const index = new Uint16Array(head.idx);
  for (let i = 0, next = 0; i < head.idx; i++) {
    const below = src[at + i] | (src[at + head.idx + i] << 8);
    index[i] = next - below;
    if (!below) next++;
  }
  return { data, index, sets: head.sets };
}
