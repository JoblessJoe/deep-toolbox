import { clampDays, collect } from '../stats/index.ts'

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })

async function handleStats(request: Request): Promise<Response> {
  try {
    return json({ ok: true, ...collect(clampDays(new URL(request.url, 'http://x').searchParams.get('days') ?? 30)) })
  } catch (error) {
    return json({ ok: false, error: error instanceof Error ? error.message : String(error) }, 500)
  }
}

/** GET /api/deep-toolbox/stats?days=30 for the Toolbox page (web profiles only). */
export function registerStatsRoute(ctx: any): void {
  // `connection` only exists in web profiles, so wait for it in a sub-plugin;
  // the rest of the plugin loads in every profile.
  ctx.inject(['connection'], (ctx: any) => {
    ctx.effect(() => ctx.connection.fetch.register({
      path: '/api/deep-toolbox/stats',
      methods: ['GET'],
      requestBody: 'buffered', // required by dsh's route registry; GET has no body anyway
      fetch: handleStats,
    }), 'deep-toolbox.route/stats')
  })
}
