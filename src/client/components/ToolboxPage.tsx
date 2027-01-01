import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import { sourcesOf } from '../sources'
import { tipsOf } from '../tips'
import type { T } from '../types'
import { useReport } from '../use-report'
import { Startup } from './Startup'
import { SourcesPanel } from './SourcesPanel'
import { SummaryCards } from './SummaryCards'
import { TipsPanel } from './TipsPanel'
import { Toolbar } from './Toolbar'

/** The "Toolbox" tab: summary cards, tips, startup chart, per-source tables. */
export function ToolboxPage({ ctx }: { ctx: ClientContext }): ReactNode {
  const t = useMemo(() => ctx.locale.bind('toolbox') as T, [ctx])
  const [days, setDays] = useState<number>(30)
  const { report, error, loading, reload } = useReport(days)

  const sources = useMemo(() => (report ? sourcesOf(report, t) : []), [report, t])
  const tips = useMemo(() => (report ? tipsOf(report, sources, t) : []), [report, sources, t])
  const totals = useMemo(() => {
    const rows = report?.rows ?? []
    const calls = rows.reduce((n, r) => n + r.calls, 0)
    const errors = rows.reduce((n, r) => n + r.errors, 0)
    return { calls, errors, maxCalls: Math.max(1, ...rows.map(r => r.calls)) }
  }, [report])

  return (
    <div className="dtbx-root">
      <div className="dtbx-inner">
        <Toolbar t={t} days={days} onDays={setDays} onRefresh={reload} loading={loading} />
        {error && (
          <div className="dtbx-notice"><span>{t('error')}</span><button type="button" className="dtbx-btn" onClick={reload}>{t('retry')}</button></div>
        )}
        {!report && !error && <p className="dtbx-muted">{t('loading')}</p>}
        {report && (
          <>
            <SummaryCards t={t} report={report} calls={totals.calls} errors={totals.errors} />
            <TipsPanel t={t} tips={tips} />
            {report.startup.total > 0 && <Startup t={t} startup={report.startup} />}
            <SourcesPanel t={t} sources={sources} maxCalls={totals.maxCalls} />
            <p className="dtbx-note">{t('how')}</p>
          </>
        )}
      </div>
    </div>
  )
}
