import type { ReactNode } from 'react'
import type { Tip } from '../tips'
import type { T } from '../types'

export function TipsPanel({ t, tips }: { t: T; tips: Tip[] }): ReactNode {
  return (
    <section className="dtbx-panel">
      <h2 className="dtbx-h2">{t('tips.title')}</h2>
      <ul className="dtbx-tips">
        {tips.map((tip, i) => (
          <li key={i} className={`dtbx-tip dtbx-tip-${tip.level}`}><span className="dtbx-tip-dot" />{tip.text}</li>
        ))}
      </ul>
      {tips.some(x => x.level === 'warn') && <span className="dtbx-note">{t('tips.how')}</span>}
    </section>
  )
}
