import assert from 'node:assert/strict'
import { groupOf } from '../../src/stats/groups.ts'
import { clampDays } from '../../src/stats/units.ts'

assert.equal(clampDays(0), 1)
assert.equal(clampDays('abc'), 30)
assert.equal(groupOf('mcp__math__evaluate'), 'mcp:math')
assert.equal(groupOf('bash'), 'built-in')
assert.equal(groupOf('mcp__x__y', { mcp__x__y: 'z' }), 'mcp:x', 'MCP prefix wins')
console.log('units-and-groups.test: ok')
