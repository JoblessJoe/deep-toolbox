// deep-toolbox — browser half: a "Toolbox" tab on dsh's Plugins page (next to
// Installed / Discover): which tools agents call, how often they fail, and what each
// one's definition costs in every request.

import type { ReactNode } from 'react'
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import { ToolboxPage } from './components/ToolboxPage'
import { en, zh } from './locales'
import { ensureStyles } from './styles'
import { registerUpdateNotice } from 'dsh-update-kit'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    toolbox: keyof typeof en
  }
}

const TAB_ID = 'deep-toolbox'
export const inject = ['slots', 'locale', 'remote', 'remote:pluginManager']

export function apply(ctx: ClientContext): void {
  ctx.effect(() => registerUpdateNotice(ctx, 'deep-toolbox'), 'deep-toolbox: update notice')
  ensureStyles()
  const Page = (): ReactNode => <ToolboxPage ctx={ctx} />
  const t = ctx.locale.bind('toolbox')
  ctx.effect(() => ctx.locale.register('toolbox', { zh, en }), 'deep-toolbox: dictionaries')
  ctx.effect(() => ctx.slots.inject('plugins.tab', () =>
    ctx.slots.register({ name: 'plugins.tab', id: TAB_ID, order: 50, label: () => t('nav'), locale: 'toolbox' } as any, Page as any)),
  'deep-toolbox: plugins tab')
}
