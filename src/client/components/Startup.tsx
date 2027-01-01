import type { ReactNode } from 'react'
import { compact, fmt } from '../format'
import type { Report, T } from '../types'

/** One distinct colour per startup part (in order); "Other" is always grey. */
const PART_COLORS = ['#4f8fd9', '#e07b39', '#3fa37a', '#a66bd6', '#d9a441', '#d1566f', '#2fb3b8', '#8a9a3b', '#7c6f64', '#5b6ee1']
const partColor = (label: string, i: number): string => (label === 'Other' ? 'var(--dtbx-c3)' : PART_COLORS[i % PART_COLORS.length])

export function Startup({ t, startup }: { t: T; startup: Report['startup'] }): ReactNode {
  return (
    <section className="dtbx-startup">
      <div className="dtbx-startup-head">
        <h2 className="dtbx-h2">{t('startup.title')}</h2>
        <span className="dtbx-muted">{t('startup.total').replace('{tok}', fmt(startup.total))}</span>
      </div>
      <div className="dtbx-stack" role="img" aria-label={t('startup.title')}>
        {startup.parts.map((p, i) => (
          <span key={i} title={`${p.label}: ${fmt(p.tokens)} tok`} style={{ width: `${(p.tokens / startup.total) * 100}%`, background: partColor(p.label, i) }} />
        ))}
      </div>
      <div className="dtbx-legend">
        {startup.parts.map((p, i) => (
          <div key={i} className="dtbx-legend-row">
            <span className="dtbx-dot" style={{ background: partColor(p.label, i) }} />
            <span className="dtbx-legend-label" title={p.label}>{p.label}</span>
            <span className="dtbx-legend-num">{compact(p.tokens)} · {Math.round((p.tokens / startup.total) * 100)}%</span>
          </div>
        ))}
      </div>
      <span className="dtbx-note">{t('startup.hint')}</span>
    </section>
  )
}
