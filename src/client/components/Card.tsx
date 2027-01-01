import type { ReactNode } from 'react'

export function Card({ label, value, hint, warn }: { label: string; value: string; hint: string; warn?: boolean }): ReactNode {
  return (
    <div className={warn ? 'dtbx-card dtbx-card-warn' : 'dtbx-card'}>
      <span className="dtbx-card-label">{label}</span>
      <span className="dtbx-card-value">{value}</span>
      <span className="dtbx-card-hint">{hint}</span>
    </div>
  )
}
