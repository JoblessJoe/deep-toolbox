import type { Report, T, ToolRow } from './types'

export interface Source {
  group: string; label: string; kind: 'built-in' | 'mcp' | 'plugin'; rows: ToolRow[]
  calls: number; cost: number; tools: number
  verdict: 'busy' | 'rare' | 'never'
}

/** Rarely used = under 10 calls in the range. */
const verdictOf = (calls: number): Source['verdict'] => (calls === 0 ? 'never' : calls < 10 ? 'rare' : 'busy')

/** Tool rows grouped per source (built-in, MCP server, plugin), biggest cost first. */
export function sourcesOf(report: Report, t: T): Source[] {
  const by = new Map<string, ToolRow[]>()
  for (const r of report.rows) by.set(r.group, [...(by.get(r.group) ?? []), r])
  return [...by].map(([group, rows]) => {
    const cur = rows.filter(r => r.current)
    const calls = cur.reduce((n, r) => n + r.calls, 0) // installed tools only: removed ones don't make a source "used"
    return {
      group, rows, calls,
      kind: group === 'built-in' ? 'built-in' : group.startsWith('mcp:') ? 'mcp' : 'plugin',
      label: group === 'built-in' ? t('group.builtin') : group.slice(group.indexOf(':') + 1),
      cost: cur.reduce((n, r) => n + r.cost, 0), tools: cur.length,
      verdict: verdictOf(calls),
    } satisfies Source
  }).filter(s => s.tools > 0 || s.rows.some(r => r.calls > 0))
    .sort((a, b) => b.cost - a.cost)
}
