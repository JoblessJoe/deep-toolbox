// deep-toolbox — host half.
//
// - GET /api/deep-toolbox/stats?days=30 for the Toolbox page.
// - `toolbox_report`, a read-only agent tool: the same numbers as short text,
//   so an agent can say "X costs 4k tok per request and was never used —
//   turn it off?" and then use dsh's own `plugin_manager` (which asks the user).
// Numbers come from dsh's session logs (see ./stats); parsed files are cached
// by mtime, so repeat calls only re-read sessions that changed.

import { registerReportTool } from './host/report-tool.ts'
import { registerStatsRoute } from './host/stats-route.ts'
import { trackOwners } from './owners/index.ts'
import { registerUpdateHost } from 'dsh-update-kit/host'

// `inject` always means *required* in dsh's cordis.
export const inject = ['agents']

export function apply(ctx: any): void {
  ctx.effect(() => registerUpdateHost(ctx), 'deep-toolbox: update restart route')
  // Remember which plugin registers which tool, so plugin tools don't count as built-in.
  ctx.effect(() => trackOwners(ctx), 'deep-toolbox.owners')
  registerStatsRoute(ctx)
  registerReportTool(ctx)
}
