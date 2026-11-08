import { createFileRoute } from '@tanstack/react-router'

import { ThirdPartyConfigPage } from '@/features/config/login-config-page'

/**
 * 第三方联合登录配置（跨团队页面，无 slug）：GitHub / Google / 飞书 / 钉钉 / 企业微信 的公开参数。
 *
 * 准入由 __root.tsx 的 GlobalRouteGate 统一兜住 —— `ROUTE_CATALOG` 里 `page.config.thirdParty`
 * 的 defaultRoles 为空，即 fail-closed：默认**只有系统管理员**可见（与 SMTP 同为系统级配置）。
 */
export const Route = createFileRoute('/config/third-party')({
  component: ThirdPartyConfigPage,
})
