// Fake dsh session logs shared by the stats tests.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { zstdCompressSync } from 'node:zlib'

export const now = Date.now()
export const DAY = 86_400_000
export const tool = (name: string, description = 'x'.repeat(40)) => ({ name, description, parameters: { type: 'object' } })
export const lines = (events: object[]) => events.map(e => JSON.stringify(e)).join('\n')

/** A main-agent session: startup context, 4 request headers (one 40 days old), 2 bash calls (1 error). */
export const main = lines([
  { type: 'session', delegationDepth: 0 },
  { type: 'system/message', time: now - 6000, data: { message: { source: { kind: 'system-prompt' }, content: [{ type: 'text', text: 's'.repeat(400) }] } } },
  { type: 'user/message', time: now - 6000, data: { source: { kind: 'user' }, content: [{ type: 'text', text: 'my prompt' }] } },
  { type: 'user/message', time: now - 6000, data: { source: { kind: 'agent-instructions' }, content: [{ type: 'text', text: 'Instructions from: ~/.dsh/AGENTS.md\n\n# Rules\n' + 'r'.repeat(80) + '\n# Memory\n' + 'm'.repeat(40) + '\nInstructions from: AGENTS.md\n' + 'p'.repeat(40) }] } },
  // an old header (40 days ago) carrying a tool that is gone now
  { type: 'request/header', time: now - 40 * DAY, data: { header: { tools: [tool('ancient_tool')] } } },
  { type: 'request/header', time: now - 5000, data: { header: { tools: [tool('bash'), tool('mcp__math__evaluate'), tool('old_tool')] } } },
  { type: 'request/header', time: now - 1000, data: { header: { tools: [tool('bash'), tool('mcp__math__evaluate')] } } },
  { type: 'tool/call', time: now - 900, data: { callId: 'a', name: 'bash' } },
  { type: 'tool/result', time: now - 400, data: { message: { toolCallId: 'a', isError: false, content: [{ type: 'text', text: 'ok' }] } } },
  { type: 'tool/call', time: now - 300, data: { callId: 'b', name: 'bash' } },
  { type: 'tool/result', time: now - 200, data: { message: { toolCallId: 'b', isError: true, content: [{ type: 'text', text: 'Error:\n  boom' }] } } },
])

/** A subagent session (delegationDepth 1): one request, one unanswered call. */
export const sub = lines([
  { type: 'session', delegationDepth: 1 },
  { type: 'request/header', time: now, data: { header: { tools: [tool('read')] } } },
  { type: 'tool/call', time: now - 100, data: { callId: 'c', name: 'bash' } },
])

/** A temp sessions root with `main` (v4, one zstd frame per line) and `sub` (v3). */
export function makeSessionsRoot(): string {
  const root = mkdtempSync(join(tmpdir(), 'deep-toolbox-'))
  mkdirSync(join(root, 'cwd', 's1'), { recursive: true })
  mkdirSync(join(root, 'cwd', 's2'), { recursive: true })
  writeFileSync(join(root, 'cwd', 's1', 'session.v4.jsonl.zstd'), Buffer.concat(main.split('\n').map(l => zstdCompressSync(Buffer.from(l + '\n')))))
  writeFileSync(join(root, 'cwd', 's2', 'session.v3.jsonl.zstd'), zstdCompressSync(Buffer.from(sub)))
  return root
}
