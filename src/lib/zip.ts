const te = new TextEncoder()
const td = new TextDecoder()

const CRC_TABLE = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1)
    t[n] = c >>> 0
  }
  return t
})()

function crc32(u8: Uint8Array) {
  let c = 0xffffffff
  for (let i = 0; i < u8.length; i++) c = CRC_TABLE[(c ^ u8[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
function u16(n: number) { return new Uint8Array([n & 255, (n >>> 8) & 255]) }
function u32(n: number) { return new Uint8Array([n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]) }
function concat(parts: Uint8Array[]) {
  let n = 0
  for (const p of parts) n += p.length
  const out = new Uint8Array(n)
  let o = 0
  for (const p of parts) { out.set(p, o); o += p.length }
  return out
}

async function deflateRaw(u8: Uint8Array) {
  if (typeof CompressionStream === 'undefined') return null
  try {
    const stream = new Blob([u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength) as ArrayBuffer]).stream().pipeThrough(new CompressionStream('deflate-raw'))
    const out = new Uint8Array(await new Response(stream).arrayBuffer())
    return out.length && out.length < u8.length ? out : null
  } catch {
    return null
  }
}

async function inflateRaw(u8: Uint8Array) {
  const stream = new Blob([u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength) as ArrayBuffer]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}

export async function packZip(name: string, text: string): Promise<Blob> {
  const data = te.encode(text)
  const deflated = await deflateRaw(data)
  const method = deflated ? 8 : 0
  const payload = deflated || data
  const nameBytes = te.encode(name)
  const crc = crc32(data)
  const local = concat([
    u32(0x04034b50), u16(20), u16(0), u16(method), u16(0), u16(0),
    u32(crc), u32(payload.length), u32(data.length), u16(nameBytes.length), u16(0), nameBytes, payload,
  ])
  const central = concat([
    u32(0x02014b50), u16(20), u16(20), u16(0), u16(method), u16(0), u16(0),
    u32(crc), u32(payload.length), u32(data.length), u16(nameBytes.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(0), nameBytes,
  ])
  const end = concat([u32(0x06054b50), u16(0), u16(0), u16(1), u16(1), u32(central.length), u32(local.length), u16(0)])
  return new Blob([concat([local, central, end])], { type: 'application/zip' })
}

export async function unpackZip(buf: ArrayBuffer): Promise<string> {
  const u8 = new Uint8Array(buf)
  const view = new DataView(buf)
  let off = 0
  while (off + 30 <= u8.length) {
    const sig = view.getUint32(off, true)
    if (sig !== 0x04034b50) break
    const method = view.getUint16(off + 8, true)
    const comp = view.getUint32(off + 18, true)
    const nameLen = view.getUint16(off + 26, true)
    const extra = view.getUint16(off + 28, true)
    const name = td.decode(u8.slice(off + 30, off + 30 + nameLen))
    const start = off + 30 + nameLen + extra
    const payload = u8.slice(start, start + comp)
    off = start + comp
    if (!name.endsWith('.json') && name.includes('.')) continue
    const raw = method === 8 ? await inflateRaw(payload) : payload
    return td.decode(raw)
  }
  throw new Error('no json in zip')
}
