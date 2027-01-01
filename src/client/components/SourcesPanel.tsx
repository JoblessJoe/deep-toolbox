import { useState } from 'react'
import type { ReactNode } from 'react'
import type { Source } from '../sources'
import type { T } from '../types'
import { SourceSection } from './SourceSection'

export function SourcesPanel({ t, sources, maxCalls }: { t: T; sources: Source[]; maxCalls: number }): ReactNode {
  const [openSource, setOpenSource] = useState<string | null>(null)
  const [openTool, setOpenTool] = useState<string | null>(null)
  const [showRemoved, setShowRemoved] = useState(false)
  return (
    <section className="dtbx-panel">
      <div className="dtbx-startup-head">
        <h2 className="dtbx-h2">{t('sources.title')}</h2>
        <label className="dtbx-check">
          <input type="checkbox" checked={showRemoved} onChange={e => setShowRemoved(e.target.checked)} />{t('filter.removed')}
        </label>
      </div>
      <div className="dtbx-sources">
        {sources.filter(s => showRemoved || s.tools > 0).map(s => (
          <SourceSection key={s.group} s={s} t={t} showRemoved={showRemoved} maxCalls={maxCalls}
            open={openSource === s.group} onToggle={() => setOpenSource(openSource === s.group ? null : s.group)}
            openTool={openTool} onToggleTool={name => setOpenTool(openTool === name ? null : name)} />
        ))}
      </div>
    </section>
  )
}
