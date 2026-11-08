import { DashboardRecentsCard } from './tableau/dashboard-recents-card'
import { TableauEnvCard } from './tableau/env-card'
import { TABLEAU_NAV_ICONS } from './tableau/nav-icons'

/**
 * 可选功能的界面接线点（图标、帮助页上的附加卡片）。
 * 去掉 Tableau 的步骤写在 `registry.ts`。
 * 图标对象不要标成 `Record<string, …>`，否则展开进侧边栏时具体的页面键会丢。
 */
export const FEATURE_NAV_ICONS = {
  ...TABLEAU_NAV_ICONS,
}

/** 帮助页在通用环境卡下面追加的功能卡片。没有可选功能时返回 null。 */
export function FeatureExtras() {
  return <TableauEnvCard />
}

/**
 * 工作台的可选功能区块（首页在「团队概览」之后渲染它们）。
 *
 * 与 `FeatureExtras`（帮助页）同一套思路：**壳的首页不认识任何可选功能**。
 * 去掉 Tableau 时把本数组改成 `[]`，首页版式保持不变。
 */
export const FEATURE_DASHBOARD_SECTIONS = [DashboardRecentsCard]
