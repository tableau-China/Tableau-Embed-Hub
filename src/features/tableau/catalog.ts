import type { RouteEntry } from '@/config/permissions'

/**
 * Tableau 功能的页面目录。
 *
 * 壳（`src/config/permissions.ts`）只做一件事：把 `FEATURE_ROUTES` 拼进总目录。
 * 删掉本功能时，按 `src/features/registry.ts` 顶部的步骤把这组路由一起去掉。
 */
export const TABLEAU_ROUTES = [
  {
    key: 'page.favorites',
    to: '/t/$teamSlug/favorites',
    scope: 'team',
    group: 'general',
    labelKey: 'nav.favorites',
    defaultRoles: ['team-admin', 'analyst', 'viewer'],
  },
  {
    key: 'page.recents',
    to: '/t/$teamSlug/recents',
    scope: 'team',
    group: 'general',
    labelKey: 'nav.recents',
    defaultRoles: ['team-admin', 'analyst', 'viewer'],
  },
  {
    key: 'page.workbooks',
    to: '/t/$teamSlug/workbooks',
    scope: 'team',
    group: 'general',
    labelKey: 'nav.workbooks',
    defaultRoles: ['team-admin', 'analyst', 'viewer'],
  },
  {
    key: 'page.views',
    to: '/t/$teamSlug/views',
    scope: 'team',
    group: 'general',
    labelKey: 'nav.views',
    defaultRoles: ['team-admin', 'analyst', 'viewer'],
  },
  {
    // 站点用户与角色：唯一会改 Tableau 的页面。数据是站点级的，不随团队切换而变。
    // 默认 fail-closed（只有系统管理员）：团队岗位不该顺带拿到整个站点的用户管理权。
    key: 'page.tableau.users',
    to: '/t/$teamSlug/tableau/users',
    scope: 'team',
    group: 'general',
    labelKey: 'nav.tableauUsers',
    defaultRoles: [],
  },
  {
    // 定时计划：只读。看提取有没有跑失败是日常工作，所以默认对三个团队岗位开放。
    key: 'page.tableau.schedules',
    to: '/t/$teamSlug/tableau/schedules',
    scope: 'team',
    group: 'general',
    labelKey: 'nav.tableauSchedules',
    defaultRoles: ['team-admin', 'analyst', 'viewer'],
  },
] as const satisfies readonly RouteEntry[]
