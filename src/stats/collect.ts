import { readOwners } from '../owners/index.ts'
import { factsFor, pruneCache } from './facts-cache.ts'
import { addCall, addOffered, finishRows, newRow, offeredInRange } from './rows.ts'
import type { RowAcc } from './rows.ts'
import { sessionFiles, sessionsRoot } from './session-files.ts'
import { mergeParts, regroupTools } from './startup-parts.ts'
import { DAY } from './units.ts'
import type { LatestRequest, StartupContext, StatsReport, ToolRow } from './types.ts'

function summarizeCurrent(rows: ToolRow[]): StatsReport['current'] {
  const cur = rows.filter(r => r.current)
  const unused = cur.filter(r => r.calls === 0)
  const sum = (rs: ToolRow[]) => rs.reduce((n, r) => n + r.cost, 0)
  return { tools: cur.length, cost: sum(cur), unused: unused.length, unusedCost: sum(unused) }
}

/** Aggregate all sessions touched in the last `days` days. */
export function collect(days = 30, root = sessionsRoot(), now = Date.now(), owners = readOwners()): StatsReport {
  const since = now - days * DAY
  const sinceDay = Math.floor(since / DAY)
  const rows = new Map<string, RowAcc>()
  const row = (name: string): RowAcc => {
    let r = rows.get(name)
    if (!r) rows.set(name, (r = newRow(name, owners)))
    return r
  }
  let sessions = 0
  let latest: LatestRequest | null = null
  let startup: StartupContext | null = null
  const seen = new Set<string>()

  for (const file of sessionFiles(root)) {
    seen.add(file.path)
    if (file.mtimeMs < since) continue
    const facts = factsFor(file)
    if (!facts) continue
    sessions++
    for (const [name, byDay] of facts.offered) {
      if (offeredInRange(byDay, sinceDay)) addOffered(row(name), byDay, sinceDay)
    }
    if (facts.depth === 0 && facts.latest && (!latest || facts.latest.time > latest.time)) latest = facts.latest
    if (facts.startup && (!startup || facts.startup.time > startup.time)) startup = facts.startup
    for (const c of facts.calls) if (c.time >= since) addCall(row(c.name), c, facts.depth > 0)
  }
  pruneCache(seen) // deleted sessions

  const out = finishRows(rows.values(), new Set(latest?.names ?? []))
  const parts = mergeParts(startup ? regroupTools(startup, owners) : [])
  return {
    days, generatedAt: now, sessions, rows: out,
    current: summarizeCurrent(out),
    startup: { total: parts.reduce((n, p) => n + p.tokens, 0), parts },
  }
}
