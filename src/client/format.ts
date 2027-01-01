import type { T, ToolRow } from './types'

export const fmt = (n: number): string => n.toLocaleString()
export const compact = (n: number): string => new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(n)
export const secs = (ms: number | null): string => (ms === null ? '–' : ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`)

/** A tool fails "often" when ≥ 20 % of at least 3 calls error. */
export const failsOften = (r: ToolRow): boolean => r.calls >= 3 && r.errors / r.calls >= 0.2

/** Tool name without the `mcp__<server>__` prefix. */
export function shortName(r: ToolRow): string { return r.group === 'built-in' ? r.name : r.name.split('__').slice(2).join('__') || r.name }

/** "never", a relative day count for the last week, else a short date. */
export function ago(ts: number, t: T): string {
  if (!ts) return t('never')
  const days = Math.floor((Date.now() - ts) / 86_400_000)
  if (days < 7) return new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' }).format(-days, 'day')
  return new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}
