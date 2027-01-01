import assert from 'node:assert/strict'
import { parseSession } from '../../src/stats/parse-session.ts'
import { lines, main, now, tool } from '../support/session-fixtures.ts'

const facts = parseSession(main + '\nnot json\n')
assert.equal(facts.calls.length, 2)
assert.equal(facts.calls[0].ms, 500)
assert.equal(facts.calls[1].error, 'Error: boom')
assert.deepEqual(facts.latest?.names, ['bash', 'mcp__math__evaluate'])
assert.equal(facts.offered.get('bash')!.size, 1) // one day bucket
assert.deepEqual(facts.startup?.parts.map(p => p.label), ['System prompt', '~/.dsh/AGENTS.md', 'AGENTS.md'], 'user prompt excluded, one part per instruction file')
assert.deepEqual(facts.startup?.tools.map(t => t.name), ['ancient_tool'], 'first request\'s tools kept for per-source grouping')

// a header without time falls back to the previous event's time instead of vanishing
const noTime = parseSession(lines([{ type: 'session' }, { type: 'tool/call', time: now, data: { callId: 'x', name: 'a' } }, { type: 'request/header', data: { header: { tools: [tool('a')] } } }]))
assert.equal([...noTime.offered.get('a')!.values()][0].req, 1)
console.log('parse-session.test: ok')
