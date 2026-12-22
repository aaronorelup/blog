// Safari and Firefox can decode a static WebP even without WebCodecs ImageDecoder.
// Both studio loops start with one complete picture followed by rectangular updates.
// Keep only the compressed file, the viewer's existing canvas and one decoded patch.
export function patchLoop(bytes) {
  const data = new DataView(bytes)
  const u24 = at => data.getUint16(at,true) + data.getUint8(at+2)*65536
  const u32 = at => data.getUint32(at,true)
  const tag = at => String.fromCharCode(...new Uint8Array(bytes,at,4))
  if (tag(0) !== 'RIFF' || tag(8) !== 'WEBP' || tag(12) !== 'VP8X') throw new Error('Invalid WebP')
  const width = u24(24)+1, height = u24(27)+1
  const frames = []
  for (let at=12; at+8<=bytes.byteLength;) {
    const size = u32(at+4), start = at+8
    if (start+size > bytes.byteLength) throw new Error('Truncated WebP')
    if (tag(at) === 'ANMF') {
      const x = 2*u24(start), y = 2*u24(start+3)
      const w = u24(start+6)+1, h = u24(start+9)+1
      const flags = data.getUint8(start+15)
      if (size<24 || x+w>width || y+h>height) throw new Error('Invalid frame')
      // The ANMF payload already contains the encoded ALPH and VP8 chunks.
      // Reuse the file header, dropping the animation flag and setting patch size.
      const header = bytes.slice(0,30)
      const view = new DataView(header)
      view.setUint32(4,30+size-16-8,true)
      view.setUint8(20,tag(start+16)==='ALPH' ? 16 : 0)
      new Uint8Array(header,24,6).set(new Uint8Array(bytes,start+6,6))
      const blob = new Blob([header,new Uint8Array(bytes,start+16,size-16)],{type:'image/webp'})
      frames.push({x,y,w,h,flags,blob,duration:u24(start+12)})
    }
    at = start+size+(size%2)
  }
  if (!frames.length) throw new Error('No WebP frames')
  let previous = -1
  return {
    count:frames.length,
    async draw(ctx,index,signal) {
      // 049 opens two seconds into the walk. Composite the preceding patches
      // once before showing that frame. Each subsequent draw needs one patch.
      if (previous === -1) {
        ctx.canvas.width = width
        ctx.canvas.height = height
      }
      for (let i = index<=previous ? 0 : previous+1; i<=index && !signal.aborted; i++) {
        const f = frames[i]
        const patch = await createImageBitmap(f.blob)
        try {
          if (signal.aborted) return
          const prior = frames[previous]
          if (prior?.flags & 1) ctx.clearRect(prior.x,prior.y,prior.w,prior.h)
          if (f.flags & 2) ctx.clearRect(f.x,f.y,f.w,f.h)
          ctx.drawImage(patch,f.x,f.y)
          previous = i
        } finally {
          patch.close()
        }
      }
      return frames[index].duration
    }
  }
}
