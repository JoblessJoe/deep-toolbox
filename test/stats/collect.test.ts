import assert from 'node:assert/strict'
import { agentSummary } from '../../src/stats/agent-summary.ts'
import { collect } from '../../src/stats/collect.ts'
import { makeSessionsRoot, now } from '../support/session-fixtures.ts'

// collect over a fake sessions root (v4 + v3 file names)
const root = makeSessionsRoot()
const report = collect(30, root, now + 1000, {})
const row = (n: string) => report.rows.find(r => r.name === n)!
assert.equal(report.sessions, 2)
assert.equal(row('bash').calls, 3)
assert.equal(row('bash').subCalls, 1)
assert.equal(row('bash').errors, 1)
assert.equal(row('bash').avgMs, 300) // (500 + 100) / 2; the sub call has no result
assert.equal(row('bash').current, true)
assert.equal(row('read').current, false, 'subagent headers do not define the current config')
assert.equal(row('old_tool').current, false)
assert.equal(row('mcp__math__evaluate').calls, 0)
assert.equal(report.current.tools, 2)
assert.equal(row('bash').offeredRequests, 2)
assert.equal(row('old_tool').offeredRequests, 1)
assert.equal(row('bash').sentTok, 2 * row('bash').cost)
assert.equal(report.rows.find(r => r.name === 'ancient_tool'), undefined, 'headers older than the range are not counted')
assert.equal(report.startup.parts[0].label, 'System prompt') // sorted biggest first
assert.ok(report.startup.total > 0)
assert.equal(report.current.unused, 1)
assert.equal(report.current.cost, row('bash').cost + row('mcp__math__evaluate').cost)
// a range that ends before every call drops them
assert.equal(collect(1, root, now + 3 * 86_400_000, {}).sessions, 0)

// plugin owners: a known owner moves a tool out of built-in, in rows and in the startup chart
const owned = collect(30, root, now + 1000, { bash: 'my-plugin', ancient_tool: 'my-plugin' })
assert.equal(owned.rows.find(r => r.name === 'bash')!.group, 'plugin:my-plugin')
assert.ok(owned.startup.parts.some(p => p.label === 'Plugin: my-plugin'))

// agent summary
const summary = agentSummary(report)
assert.match(summary, /MCP: math: 1 tools, \d+ tok\/request, 0 calls ← never used\n/)
assert.match(summary, /Built-in tools: .*\n/)
assert.match(agentSummary(collect(30, root, now + 1000, { old_tool: 'gone-plugin' })), /Plugin: gone-plugin: 1 tools, \d+ tok\/request, .*not in the latest request/, 'removed sources stay priceable')
assert.match(summary, /plugin_manager/)
console.log('collect.test: ok')
