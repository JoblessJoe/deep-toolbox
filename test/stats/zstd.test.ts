import assert from 'node:assert/strict'
import { zstdCompressSync } from 'node:zlib'
import { decodeZstdFrames } from '../../src/stats/zstd.ts'

// multi-frame files (dsh appends one frame per batch) + a torn tail
const two = Buffer.concat([zstdCompressSync(Buffer.from('a\n')), zstdCompressSync(Buffer.from('b\n'))])
assert.equal(decodeZstdFrames(two), 'a\nb\n')
assert.equal(decodeZstdFrames(Buffer.concat([two, two.subarray(0, 6)])), 'a\nb\n')
console.log('zstd.test: ok')
