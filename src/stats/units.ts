export const DAY = 86_400_000

/** Rough token count: characters / 4. */
export const tokens = (value: unknown): number => Math.round((typeof value === 'string' ? value : JSON.stringify(value ?? '')).length / 4)

/** Look-back window in days, forced into 1-365 (default 30). */
export const clampDays = (raw: unknown): number => {
  const n = Number(raw)
  return Number.isFinite(n) ? Math.min(365, Math.max(1, Math.round(n))) : 30
}
