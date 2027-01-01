import type { en } from './locales'
import type { StatsReport, ToolRow } from '../stats/index.ts'

export type { ToolRow }
/** What /api/deep-toolbox/stats returns on success. */
export type Report = StatsReport & { ok: true }
/** Translate a key of the `toolbox` namespace. */
export type T = (k: keyof typeof en) => string
