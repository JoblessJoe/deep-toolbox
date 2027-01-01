import { zstdDecompressSync } from 'node:zlib'

const ZSTD_MAGIC = 0xfd2fb528

/**
 * dsh appends one zstd frame per event batch, and node:zlib stops after the
 * first frame — so walk the frame headers (same layout dsh's own
 * session-persistence-jsonl scanner reads) and decode frame by frame.
 * A torn final frame (file mid-write) is skipped.
 */
export function decodeZstdFrames(buf: Buffer): string {
  const out: Buffer[] = []
  let off = 0
  while (off + 5 <= buf.length && buf.readUInt32LE(off) === ZSTD_MAGIC) {
    const start = off
    const fhd = buf.readUInt8(off + 4)
    const fcsFlag = fhd >>> 6, single = (fhd & 0x20) !== 0, checksum = (fhd & 0x04) !== 0, dictFlag = fhd & 0x03
    off += 5 + (single ? 0 : 1) + (dictFlag === 3 ? 4 : dictFlag) + (fcsFlag === 0 ? (single ? 1 : 0) : 1 << fcsFlag)
    for (;;) {
      if (off + 3 > buf.length) return Buffer.concat(out).toString('utf8')
      const header = buf.readUIntLE(off, 3)
      off += 3 + (((header >>> 1) & 3) === 1 ? 1 : header >>> 3)
      if (header & 1) break
    }
    if (checksum) off += 4
    if (off > buf.length) break
    out.push(zstdDecompressSync(buf.subarray(start, off)))
  }
  return Buffer.concat(out).toString('utf8')
}
