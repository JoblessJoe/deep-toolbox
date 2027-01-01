import type { ReactNode } from 'react'
import { ago, compact, failsOften, fmt, secs, shortName } from '../format'
import type { T, ToolRow } from '../types'

/** One tool in a source table; click to show its recent errors. */
export function ToolRowView({ r, t, max, open, onToggle }: { r: ToolRow; t: T; max: number; open: boolean; onToggle: () => void }): ReactNode {
  const width = r.calls ? Math.max(3, Math.sqrt(r.calls / max) * 100) : 0 // sqrt: small counts stay visible
  return (
    <>
      <tr className="dtbx-row" onClick={onToggle} aria-expanded={open}>
        <td>
          <span className="dtbx-name" title={r.name}>
            <span className="dtbx-name-text">{shortName(r)}</span>
            {!r.current && <span className="dtbx-badge">{t('badge.removed')}</span>}
            {r.current && r.calls === 0 && <span className="dtbx-badge dtbx-badge-unused">{t('badge.unused')}</span>}
            {failsOften(r) && <span className="dtbx-badge dtbx-badge-err">{t('badge.errors')}</span>}
          </span>
        </td>
        <td>
          <span className="dtbx-calls">
            <span className="dtbx-track"><span className="dtbx-fillbar" style={{ width: `${width}%`, display: 'block' }} /></span>
            <span>{fmt(r.calls)}</span>
          </span>
        </td>
        <td className={r.errors ? 'dtbx-err-num' : 'dtbx-dim'}>{r.errors ? fmt(r.errors) : '–'}</td>
        <td className="dtbx-hide-narrow dtbx-dim">{secs(r.avgMs)}</td>
        <td className="dtbx-hide-narrow dtbx-dim">{r.avgResultTok === null ? '–' : `${compact(r.avgResultTok)} tok`}</td>
        <td>{fmt(r.cost)} tok</td>
        <td className="dtbx-dim">{ago(r.lastUsed, t)}</td>
      </tr>
      {open && <ErrorsRow r={r} t={t} />}
    </>
  )
}

function ErrorsRow({ r, t }: { r: ToolRow; t: T }): ReactNode {
  return (
    <tr>
      <td colSpan={7} className="dtbx-errors">
        <div className="dtbx-errors-title">{t('errors.title')}</div>
        {r.recentErrors.length === 0 && <div className="dtbx-muted">{t('errors.none')}</div>}
        {r.recentErrors.slice(0, 8).map((e, i) => (
          <div key={i} className="dtbx-error">
            <time>{new Date(e.time).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</time>
            <span>{e.text}</span>
          </div>
        ))}
      </td>
    </tr>
  )
}
