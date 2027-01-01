import { groupOf } from './groups.ts'
import type { DayUse, SessionFacts, ToolRow } from './types.ts'

/** A ToolRow while sessions are still being added (running sums). */
export type RowAcc = ToolRow & { msSum: number; msN: number; resSum: number; resN: number; costAt: number }

export function newRow(name: string, owners: Record<string, string>): RowAcc {
  return {
    name, group: groupOf(name, owners), calls: 0, subCalls: 0, errors: 0, avgMs: null, avgResultTok: null, cost: 0,
    offeredIn: 0, offeredRequests: 0, sentTok: 0, lastUsed: 0, current: false, recentErrors: [],
    msSum: 0, msN: 0, resSum: 0, resN: 0, costAt: 0,
  }
}

/** Whether a tool was offered on any day >= sinceDay. */
export const offeredInRange = (byDay: DayUse, sinceDay: number): boolean => [...byDay.keys()].some(day => day >= sinceDay)

/** Add one session's offered days (>= sinceDay) to a row. */
export function addOffered(r: RowAcc, byDay: DayUse, sinceDay: number): void {
  for (const [day, d] of byDay) {
    if (day < sinceDay) continue
    r.offeredRequests += d.req; r.sentTok += d.sent
    if (d.at >= r.costAt) { r.cost = d.cost; r.costAt = d.at }
  }
  r.offeredIn++
}

export function addCall(r: RowAcc, c: SessionFacts['calls'][number], isSubagent: boolean): void {
  r.calls++
  if (isSubagent) r.subCalls++
  r.lastUsed = Math.max(r.lastUsed, c.time)
  if (c.ms !== null) { r.msSum += c.ms; r.msN++ }
  if (c.resultTok !== null) { r.resSum += c.resultTok; r.resN++ }
  if (c.error !== null) { r.errors++; r.recentErrors.push({ time: c.time, text: c.error }) }
}

/** Drop the running sums, compute means, and mark rows still offered by the newest config. */
export function finishRows(rows: Iterable<RowAcc>, currentNames: Set<string>): ToolRow[] {
  const out: ToolRow[] = [...rows].map(({ msSum, msN, resSum, resN, costAt, ...r }) => ({
    ...r,
    avgMs: msN ? Math.round(msSum / msN) : null,
    avgResultTok: resN ? Math.round(resSum / resN) : null,
    current: currentNames.has(r.name),
    recentErrors: r.recentErrors.sort((a, b) => b.time - a.time).slice(0, 20),
  }))
  return out.sort((a, b) => b.calls - a.calls || b.cost - a.cost || a.name.localeCompare(b.name))
}
