import { sourceLabel } from './groups.ts'
import type { StatsReport } from './types.ts'

const k = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n))

interface SourceTotals { calls: number; cost: number; tools: number; current: boolean }

/**
 * Every source seen in range, not only the latest request's: another profile or a
 * since-removed MCP server must still be priceable.
 */
function sourceTotals(r: StatsReport): Map<string, SourceTotals> {
  const groups = new Map<string, SourceTotals>()
  for (const row of r.rows.filter(x => x.offeredRequests > 0)) {
    const g = groups.get(row.group) ?? { calls: 0, cost: 0, tools: 0, current: false }
    g.calls += row.calls; g.cost += row.cost; g.tools++; g.current ||= row.current
    groups.set(row.group, g)
  }
  return groups
}

function sourceLines(r: StatsReport): string[] {
  const lines = ['\nTool sources (tok each adds to every request it is loaded in, calls in range):']
  for (const [name, g] of [...sourceTotals(r)].sort((a, b) => b[1].cost - a[1].cost)) {
    lines.push(`- ${sourceLabel(name)}: ${g.tools} tools, ${k(g.cost)} tok/request, ${g.calls} calls${g.calls === 0 ? ' ← never used' : ''}${g.current ? '' : ' (not in the latest request: removed, or another profile)'}`)
  }
  return lines
}

function problemLines(r: StatsReport, top: number): string[] {
  const lines: string[] = []
  const unused = r.rows.filter(x => x.current && x.calls === 0).sort((a, b) => b.cost - a.cost)
  if (unused.length) lines.push(`\nNever called (${unused.length}, ${k(r.current.unusedCost)} tok per request), biggest: ${unused.slice(0, top).map(x => `${x.name} ${k(x.cost)}`).join(', ')}`)
  const failing = r.rows.filter(x => x.calls >= 3 && x.errors / x.calls >= 0.2)
  if (failing.length) lines.push(`\nOften failing: ${failing.map(x => `${x.name} ${x.errors}/${x.calls}, ${k(x.cost)} tok/request (${x.recentErrors[0]?.text.slice(0, 90) ?? ''})`).join('; ')}`)
  return lines
}

/** Compact plain-text summary for agents (the `toolbox_report` tool). */
export function agentSummary(r: StatsReport, top = 8): string {
  const lines: string[] = [`Last ${r.days} days, ${r.sessions} sessions. Every request carries ${r.current.tools} tool definitions = ${k(r.current.cost)} tok.`]
  if (r.startup.total) {
    lines.push(`\nStartup context of a new chat ≈ ${k(r.startup.total)} tok:`)
    for (const p of r.startup.parts.slice(0, top)) lines.push(`- ${p.label}: ${k(p.tokens)}`)
  }
  lines.push(...sourceLines(r), ...problemLines(r, top))
  lines.push('\nTo turn a source off: plugin_manager list_plugins → set_plugin enabled=false. Ask the user first; it changes every session.')
  return lines.join('\n')
}
