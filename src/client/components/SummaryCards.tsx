import type { ReactNode } from 'react'
import { compact, fmt } from '../format'
import type { Report, T } from '../types'
import { Card } from './Card'

export function SummaryCards({ t, report, calls, errors }: { t: T; report: Report; calls: number; errors: number }): ReactNode {
  return (
    <div className="dtbx-cards">
      <Card label={t('card.startup')} value={`${compact(report.startup.total || report.current.cost)} tok`}
        hint={t('card.startupHint').replace('{tok}', compact(report.startup.parts.filter(p => p.kind === 'tools').reduce((n, p) => n + p.tokens, 0)))} />
      <Card warn={report.current.unusedCost >= 2000} label={t('card.unused')} value={`${compact(report.current.unusedCost)} tok`}
        hint={t('card.unusedHint').replace('{n}', fmt(report.current.unused)).replace('{days}', String(report.days))} />
      <Card warn={calls > 0 && errors / calls >= 0.05} label={t('card.errors')}
        value={calls ? `${((errors / calls) * 100).toFixed(1)}%` : '–'}
        hint={t('card.callsHint').replace('{n}', fmt(calls)).replace('{s}', fmt(report.sessions))} />
    </div>
  )
}
