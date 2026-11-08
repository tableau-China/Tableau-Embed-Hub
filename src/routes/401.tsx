import { createFileRoute } from '@tanstack/react-router'

import { UnauthorizedPage } from '@/features/errors/error-pages'

/**
 * 401 错误页（会话失效 → 回到登录）。
 *
 * `staticData.layout = 'bare'`：401 恰恰发生在「没有有效会话」时，套 App shell 会立即被
 * 权限门禁弹回登录，用户就永远看不到这一页。因此与登录页一样排除在会话门禁之外
 * （见 routes/__root.tsx 的 BARE_PRE_AUTH_PATHS 与 scripts/check-route-catalog.mjs 白名单）。
 */
export const Route = createFileRoute('/401')({
  staticData: { layout: 'bare' },
  component: UnauthorizedPage,
})
