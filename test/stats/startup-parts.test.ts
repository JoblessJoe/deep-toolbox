import assert from 'node:assert/strict'
import { mergeParts } from '../../src/stats/startup-parts.ts'

assert.deepEqual(mergeParts([
  { kind: 'tools', label: 'A', tokens: 500 }, { kind: 'context', label: 'Other', tokens: 3 },
  { kind: 'tools', label: 'A', tokens: 500 }, { kind: 'context', label: 'tiny', tokens: 5 }, { kind: 'system', label: 'B', tokens: 400 },
]).map(p => [p.label, p.tokens]), [['A', 1000], ['B', 400], ['Other', 8]])
console.log('startup-parts.test: ok')
