import { useCallback, useEffect, useState } from 'react'
import type { Report } from './types'

/** Fetches the stats for `days`; `reload` refetches. A slow older request never overwrites a newer one. */
export function useReport(days: number) {
  const [report, setReport] = useState<Report | null>(null)
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(false)
  const [tick, setTick] = useState(0)
  const reload = useCallback(() => setTick(n => n + 1), [])
  useEffect(() => {
    const ac = new AbortController()
    setLoading(true); setError(false)
    fetch(`/api/deep-toolbox/stats?days=${days}`, { headers: { accept: 'application/json' }, signal: ac.signal })
      .then(r => r.json())
      .then((d) => { if (d?.ok) setReport(d); else setError(true) })
      .catch(() => { if (!ac.signal.aborted) setError(true) })
      .finally(() => { if (!ac.signal.aborted) setLoading(false) })
    return () => ac.abort()
  }, [days, tick])
  return { report, error, loading, reload }
}
