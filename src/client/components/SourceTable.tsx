import type { ReactNode } from 'react'
import type { T, ToolRow } from '../types'
import { ToolRowView } from './ToolRowView'

export function SourceTable({ rows, t, maxCalls, openTool, onToggleTool }: {
  rows: ToolRow[]; t: T; maxCalls: number; openTool: string | null; onToggleTool: (name: string) => void
}): ReactNode {
  return (
    <div className="dtbx-table-wrap"><table className="dtbx-table">
      <thead>
        <tr>
          <th>{t('col.tool')}</th><th>{t('col.calls')}</th><th>{t('col.errors')}</th>
          <th className="dtbx-hide-narrow">{t('col.time')}</th><th className="dtbx-hide-narrow">{t('col.result')}</th>
          <th>{t('col.cost')}</th><th>{t('col.last')}</th>
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 && <tr><td colSpan={7} className="dtbx-muted">{t('empty')}</td></tr>}
        {rows.map(r => <ToolRowView key={r.name} r={r} t={t} max={maxCalls} open={openTool === r.name} onToggle={() => onToggleTool(r.name)} />)}
      </tbody>
    </table></div>
  )
}
