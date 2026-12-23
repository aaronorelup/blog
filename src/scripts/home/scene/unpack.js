// Reads back what scripts/tools/tea-house/pack.js wrote (its head comment has the format): the vertices as one buffer
// of 16 bytes each, laid out for world.glsl, the indices, and the sets drawn from them.
export async function unpack(bytes) {
  const raw = await new Response(new Blob([await bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
  const headLen = new DataView(raw).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, headLen)));
  const { n } = head, src = new Uint8Array(raw, 4 + headLen);
  const data = new ArrayBuffer(n * 16), pos = new Int16Array(data), col = new Uint8Array(data), dir = new Int8Array(data);
  let at = 0;
  const step = (z) => (z >> 1) ^ -(z & 1);
  head.back.forEach((back, c) => {
    if (c < 3) {
      for (let i = 0; i < n; i++) pos[i * 8 + c] = (i < back ? 0 : pos[(i - back) * 8 + c]) + step(src[at + i] | (src[at + n + i] << 8));
      at += 2 * n;
      return;
    }
    // the rest are a byte each: 8 9 shading normal, 10 11 outline normal, 12 material, 7 flags, 6 sway, 13 sky, 14 lamp
    const to = [8, 9, 10, 11, 12, 7, 6, 13, 14][c - 3];
    for (let i = 0; i < n; i++) col[i * 16 + to] = (i < back ? 0 : col[(i - back) * 16 + to]) + step(src[at + i]);
    at += n;
  });
  const wide = (v) => Math.round(((v - 32) / 31) * 127);
  for (let i = 8; i < data.byteLength; i += 16) for (let k = 0; k < 2; k++) {
    const nor = col[i + k], hull = nor + dir[i + 2 + k];
    dir[i + k] = wide(nor); dir[i + 2 + k] = wide(hull);
  }
  const index = new Uint16Array(head.idx);
  for (let i = 0, next = 0; i < head.idx; i++) {
    const below = src[at + i] | (src[at + head.idx + i] << 8);
    index[i] = next - below;
    if (!below) next++;
  }
  return { data, index, sets: head.sets };
}
