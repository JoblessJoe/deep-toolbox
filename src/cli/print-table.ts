import type { StatsReport, ToolRow } from '../stats/index.ts'

const pad = (v: unknown, n: number) => String(v).padStart(n)
const ago = (ms: number) => (ms ? `${Math.round((Date.now() - ms) / 86_400_000)}d` : 'never')
const sumCalls = (rows: { calls: number }[]): number => rows.reduce((n, r) => n + r.calls, 0)

function groupRows(report: StatsReport): Map<string, ToolRow[]> {
  const groups = new Map<string, ToolRow[]>()
  for (const r of report.rows.filter(r => r.current || r.calls > 0)) groups.set(r.group, [...(groups.get(r.group) ?? []), r])
  return groups
}

function printRow(r: ToolRow): void {
  console.log(`  ${r.name.padEnd(42)}${pad(r.calls, 7)}${pad(r.errors || '', 5)}${pad(r.avgMs === null ? '-' : (r.avgMs / 1000).toFixed(1), 7)}${pad(r.cost, 6)}${pad(ago(r.lastUsed), 7)}${r.current ? '' : '  (removed)'}`)
}

/** The human-readable report: one block per source, then the totals. */
export function printTable(report: StatsReport, days: number): void {
  console.log(`deep-toolbox — last ${days} days, ${report.sessions} sessions\n`)
  console.log(`${'tool'.padEnd(44)}${pad('calls', 7)}${pad('err', 5)}${pad('avg s', 7)}${pad('cost', 6)}${pad('last', 7)}`)
  for (const [group, rows] of [...groupRows(report)].sort((a, b) => sumCalls(b[1]) - sumCalls(a[1]))) {
    console.log(`\n${group} — ${sumCalls(rows)} calls, ${rows.reduce((n, r) => n + r.cost, 0).toLocaleString()} tok/prompt`)
    rows.forEach(printRow)
  }
  const c = report.current
  console.log(`\nNow offered: ${c.tools} tools, ${c.cost.toLocaleString()} tok per prompt. Never used in ${days} days: ${c.unused} tools, ${c.unusedCost.toLocaleString()} tok.`)
}

/** Recent error messages of one tool. */
export function printErrors(report: StatsReport, tool: string): void {
  const row = report.rows.find(r => r.name === tool)
  if (!row) console.log(`unknown tool: ${tool}`)
  else console.log(row.recentErrors.map(e => `${new Date(e.time).toISOString().slice(0, 16)}  ${e.text}`).join('\n') || 'no errors')
}
