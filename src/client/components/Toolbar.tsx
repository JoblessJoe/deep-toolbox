import type { ReactNode } from 'react'
import type { T } from '../types'

const RANGES = [7, 30, 90] as const

export function Toolbar({ t, days, onDays, onRefresh, loading }: {
  t: T; days: number; onDays: (n: number) => void; onRefresh: () => void; loading: boolean
}): ReactNode {
  return (
    <div className="dtbx-toolbar">
      <p className="dtbx-sub">{t('subtitle')}</p>
      <div className="dtbx-end">
        <div className="dtbx-tabs" role="tablist">
          {RANGES.map(n => (
            <button key={n} type="button" role="tab" aria-selected={days === n} className="dtbx-tab" onClick={() => onDays(n)}>
              {t('range.days').replace('{n}', String(n))}
            </button>
          ))}
        </div>
        <button type="button" className="dtbx-btn" onClick={onRefresh} disabled={loading}>{t('refresh')}</button>
      </div>
    </div>
  )
}
