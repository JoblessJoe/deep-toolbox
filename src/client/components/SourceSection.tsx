import type { ReactNode } from 'react'
import { compact, fmt } from '../format'
import type { Source } from '../sources'
import type { T } from '../types'
import { SourceTable } from './SourceTable'

/** One collapsible source (built-in, MCP server or plugin) with its tool table. */
export function SourceSection({ s, t, open, onToggle, showRemoved, maxCalls, openTool, onToggleTool }: {
  s: Source; t: T; open: boolean; onToggle: () => void; showRemoved: boolean
  maxCalls: number; openTool: string | null; onToggleTool: (name: string) => void
}): ReactNode {
  return (
    <div className="dtbx-source">
      <button type="button" className="dtbx-source-head" aria-expanded={open} onClick={onToggle}>
        <span className={open ? 'dtbx-chev dtbx-chev-open' : 'dtbx-chev'}>›</span>
        <span className="dtbx-group-name">{s.label}</span>
        {s.kind !== 'built-in' && <span className="dtbx-badge">{s.kind === 'mcp' ? 'MCP' : t('badge.plugin')}</span>}
        <span className={`dtbx-badge dtbx-verdict-${s.verdict}`}>{t(`verdict.${s.verdict}`)}</span>
        <span className="dtbx-group-meta">
          <span>{t(s.tools === 1 ? 'source.tool' : 'source.tools').replace('{n}', fmt(s.tools))}</span>
          <span>{t(s.calls === 1 ? 'source.call' : 'source.calls').replace('{n}', fmt(s.calls))}</span>
          <span className="dtbx-strong">{t('source.cost').replace('{tok}', compact(s.cost))}</span>
        </span>
      </button>
      {open && <SourceTable rows={s.rows.filter(r => showRemoved || r.current)} t={t} maxCalls={maxCalls} openTool={openTool} onToggleTool={onToggleTool} />}
    </div>
  )
}
