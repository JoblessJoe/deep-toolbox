import { compact, failsOften } from './format'
import type { en } from './locales'
import type { Source } from './sources'
import type { Report, T } from './types'

export interface Tip { level: 'warn' | 'err' | 'ok'; text: string }

/** Plain-language findings, most useful first. */
export function tipsOf(report: Report, sources: Source[], t: T): Tip[] {
  const tips: Tip[] = []
  const fill = (k: keyof typeof en, v: Record<string, string>) => Object.entries(v).reduce((s, [a, b]) => s.replace(`{${a}}`, () => b), t(k)) // fn: no $-patterns from error text
  const days = String(report.days)
  for (const r of report.rows.filter(x => x.current && failsOften(x)).sort((a, b) => b.errors - a.errors)) {
    tips.push({ level: 'err', text: fill('tip.fails', { tool: r.name, n: String(r.errors), of: String(r.calls), why: r.recentErrors[0]?.text.slice(0, 110) ?? '' }) })
  }
  for (const s of sources.filter(x => x.kind !== 'built-in' && x.tools > 0 && x.verdict === 'never')) {
    tips.push({ level: 'warn', text: fill('tip.never', { src: s.label, tok: compact(s.cost), days }) })
  }
  for (const s of sources.filter(x => x.kind !== 'built-in' && x.tools > 0 && x.verdict === 'rare' && x.cost >= 1000)) {
    tips.push({ level: 'warn', text: fill('tip.rare', { src: s.label, n: String(s.calls), tok: compact(s.cost), days }) })
  }
  const builtinUnused = report.rows.filter(r => r.current && r.group === 'built-in' && r.calls === 0)
  if (builtinUnused.length >= 5) {
    tips.push({ level: 'warn', text: fill('tip.builtin', { n: String(builtinUnused.length), tok: compact(builtinUnused.reduce((n, r) => n + r.cost, 0)), days }) })
  }
  if (tips.length === 0) tips.push({ level: 'ok', text: t('tip.ok') })
  return tips
}
