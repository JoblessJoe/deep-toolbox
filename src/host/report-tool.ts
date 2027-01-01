import { agentSummary, clampDays, collect } from '../stats/index.ts'

/** Kept short on purpose: this description is sent with every request too. */
export const reportTool = {
  name: 'toolbox_report',
  description: 'Tool usage report from this dsh install\'s session logs: calls, errors, and the tokens each tool definition and startup-context part adds to every request. Use when the user asks about tool/context cost, or to suggest disabling unused tool sources (then ask the user before using plugin_manager).',
  parameters: {
    type: 'object',
    properties: { days: { type: 'number', description: 'Look-back window in days (1-365, default 30).' } },
  },
  output: {
    schema: { type: 'object', properties: { report: { type: 'string' } }, required: ['report'] },
    render: (_args: unknown, value: any) => [{ type: 'text', text: value?.report ?? '' }],
  },
  execute: async (args: { days?: number }) => ({ report: agentSummary(collect(clampDays(args?.days ?? 30))) }),
}

/** Register the tool on each new agent, and on those already alive (tools are per agent). */
export function registerReportTool(ctx: any): void {
  const add = (agent: any) => ctx.effect(() => agent.ctx.tools.register(reportTool), 'deep-toolbox.tool.toolbox_report')
  ctx.on('agent/created', ({ agent }: { agent: any }) => add(agent))
  try { for (const agent of ctx.agents.roots?.() ?? []) add(agent) } catch { /* agent/created covers the rest */ }
}
