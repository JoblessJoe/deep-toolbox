import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { readOwners } from '../../src/owners/file.ts'
import { stackFiles } from '../../src/owners/stack.ts'
import { trackOwners } from '../../src/owners/track-owners.ts'

const root = mkdtempSync(join(tmpdir(), 'deep-toolbox-'))
// attributes by the caller's package (stack → nearest package.json)
const mkPkg = (dir: string, name: string) => {
  mkdirSync(join(root, dir), { recursive: true })
  writeFileSync(join(root, dir, 'package.json'), JSON.stringify({ name }))
  writeFileSync(join(root, dir, 'index.mjs'), 'export function call(svc, name) { return svc.register({ name }) }\n')
  return import(join(root, dir, 'index.mjs'))
}
const plugin = await mkPkg('cool', 'cool-plugin')
const core = await mkPkg('core', '@deepseek-ai/dsh-tool-fs')
const svcTarget = { register(def: { name: string }) { return def.name } }
const original = svcTarget.register
const ownersPath = join(root, 'owners.json')
writeFileSync(ownersPath, JSON.stringify({ read: 'stale-plugin' }))
const undo = trackOwners({ get: () => svcTarget }, ownersPath)
assert.equal(plugin.call(svcTarget, 'cool_tool'), 'cool_tool', 'still registers')
core.call(svcTarget, 'read')
plugin.call(svcTarget, 'mcp__srv__x')
await new Promise(r => setTimeout(r, 700))
assert.deepEqual(readOwners(ownersPath), { cool_tool: 'cool-plugin' }, 'plugin recorded, core cleared, MCP ignored')
undo()
assert.equal(svcTarget.register, original, 'original restored')
assert.deepEqual(stackFiles('Error\n    at f (/a/b.js:1:2)\n    at file:///c/d.mjs:3:4\n    at node:internal/x:1:1'), ['/a/b.js', '/c/d.mjs'])
console.log('track-owners.test: ok')
