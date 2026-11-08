import { useMemo } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  LayoutDashboard,
  Users,
  type LucideIcon,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { ROUTE_CATALOG, type RouteKey } from '@/config/permissions'
import { FEATURE_DASHBOARD_SECTIONS, FEATURE_NAV_ICONS } from '@/features/registry-ui'
import { useCurrentTeam, useTeamSlug } from '@/hooks/use-current-team'
import { useCan } from '@/hooks/use-permissions'
import {
  TEAM_ROLE_LABEL_KEYS,
  TEAM_ROLES,
  useOrgStore,
  userMemberRole,
} from '@/stores/org-store'
import { teamScopedPath } from '@/lib/team-context'

export const Route = createFileRoute('/t/$teamSlug/')({
  component: DashboardPage,
})

/** 路由权限键 → 图标（与侧边栏/命令面板同一套映射；缺的回落 LayoutDashboard） */
const ICONS: Partial<Record<RouteKey, LucideIcon>> = {
  'page.dashboard': LayoutDashboard,
  ...FEATURE_NAV_ICONS,
}

/** 团队工作区里可用作「快捷入口」的页面（排除团队首页自身） */
const QUICK_LINK_LIMIT = 8

/**
 * 工作台（团队首页）。
 *
 * 这个页面的定位是**可抄的首页样板**：所有数字都来自真实数据源（org-store / 权限目录 /
 * 可选功能区块），没有占位假数据 —— fork 之后只要替换数据源，版式不用重做。
 *
 * 四块内容：
 *   1. **快捷入口** —— 从 `ROUTE_CATALOG` 派生，按当前角色权限过滤（与侧边栏同源，所以不会出现
 *      「首页有入口、点进去被判无权」）；
 *   2. **待处理事项** —— 冻结账号 / 冻结团队等真正需要管理员动手的事，没有则显示「无待处理」；
 *   3. **团队概览** —— 当前团队的成员数与岗位分布（真实来自 org-store）；
 *   4. **可选功能区块** —— 由 `registry-ui.tsx` 提供（如 Tableau 的「最近访问」），
 *      删掉可选功能时数组变空，本页版式不变。
 */
function DashboardPage() {
  const { t } = useTranslation()
  const teamSlug = useTeamSlug()
  const team = useCurrentTeam()
  const can = useCan()

  const users = useOrgStore((s) => s.users)
  const teams = useOrgStore((s) => s.teams)
  const members = useOrgStore((s) => s.members)
  const currentUserId = useOrgStore((s) => s.currentUserId)

  const me = users.find((u) => u.id === currentUserId)
  const isAdmin = me?.isSystemAdmin === true

  /* ------------------------------ ① 快捷入口 ------------------------------ */
  const quickLinks = useMemo(() => {
    if (!teamSlug) return []
    return ROUTE_CATALOG.filter(
      (e) => e.scope === 'team' && e.key !== 'page.dashboard' && can(e.key),
    )
      .slice(0, QUICK_LINK_LIMIT)
      .map((e) => ({
        key: e.key,
        to: teamScopedPath(teamSlug, e.to.replace('/t/$teamSlug', '')),
        label: t(e.labelKey),
        Icon: ICONS[e.key] ?? LayoutDashboard,
      }))
  }, [teamSlug, can, t])

  /* ------------------------------ ② 待处理事项 ------------------------------ */
  const pending = useMemo(() => {
    const items: { id: string; label: string; count: number; to: string; hint: string }[] = []
    // 冻结账号：管理员才看得到「处理它」的入口，普通成员不展示这一块
    if (can('page.users')) {
      const frozenUsers = users.filter((u) => u.status === 'disabled').length
      if (frozenUsers > 0) {
        items.push({
          id: 'frozen-users',
          label: t('dashboard.pending.frozenUsers'),
          count: frozenUsers,
          to: '/users',
          hint: t('dashboard.pending.frozenUsersHint'),
        })
      }
    }
    if (can('page.teams')) {
      const suspendedTeams = teams.filter((tm) => tm.suspended).length
      if (suspendedTeams > 0) {
        items.push({
          id: 'suspended-teams',
          label: t('dashboard.pending.suspendedTeams'),
          count: suspendedTeams,
          to: '/teams',
          hint: t('dashboard.pending.suspendedTeamsHint'),
        })
      }
      // 没有任何成员的团队（新建后忘了拉人）也是需要处理的缺口
      const emptyTeams = teams.filter(
        (tm) => !members.some((m) => m.teamId === tm.id),
      ).length
      if (emptyTeams > 0) {
        items.push({
          id: 'empty-teams',
          label: t('dashboard.pending.emptyTeams'),
          count: emptyTeams,
          to: '/teams',
          hint: t('dashboard.pending.emptyTeamsHint'),
        })
      }
    }
    return items
  }, [can, users, teams, members, t])

  /* ------------------------------ ③ 团队概览 ------------------------------ */
  const overview = useMemo(() => {
    if (!team) return null
    const teamMembers = members.filter((m) => m.teamId === team.id)
    const roleCounts = TEAM_ROLES.map((role) => ({
      role,
      label: t(TEAM_ROLE_LABEL_KEYS[role]),
      count: teamMembers.filter((m) => m.role === role).length,
    }))
    const myRole =
      currentUserId !== null ? userMemberRole(members, currentUserId, team.id) : null
    return {
      memberCount: teamMembers.length,
      roleCounts,
      myRoleLabel: myRole ? t(TEAM_ROLE_LABEL_KEYS[myRole]) : null,
      team,
    }
  }, [team, members, currentUserId, t])

  return (
    <div className="flex flex-col gap-6" data-dashboard>
      {/* ① 快捷入口 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('dashboard.quickLinksTitle')}</CardTitle>
          <CardDescription>{t('dashboard.quickLinksSubtitle')}</CardDescription>
        </CardHeader>
        <CardContent>
          {quickLinks.length === 0 ? (
            <p className="text-muted-foreground text-sm">{t('dashboard.quickLinksEmpty')}</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {quickLinks.map(({ key, to, label, Icon }) => (
                <Button
                  key={key}
                  asChild
                  variant="outline"
                  className="h-auto justify-start gap-2 py-3"
                  data-dashboard-quick-link={key}
                >
                  <Link to={to}>
                    <Icon className="size-4 shrink-0" />
                    <span className="truncate">{label}</span>
                  </Link>
                </Button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* ② 待处理事项 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="size-4" />
              {t('dashboard.pendingTitle')}
            </CardTitle>
            <CardDescription>{t('dashboard.pendingSubtitle')}</CardDescription>
          </CardHeader>
          <CardContent>
            {pending.length === 0 ? (
              <div
                className="text-muted-foreground flex items-center gap-2 py-4 text-sm"
                data-dashboard-pending-empty
              >
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-500" />
                {t('dashboard.pendingEmpty')}
              </div>
            ) : (
              <ul className="flex flex-col gap-2">
                {pending.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={item.to}
                      data-dashboard-pending={item.id}
                      className="hover:bg-muted/60 flex items-center gap-3 rounded-md border px-3 py-2 transition-colors"
                    >
                      <Badge variant="secondary" className="shrink-0 tabular-nums">
                        {item.count}
                      </Badge>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{item.label}</span>
                        <span className="text-muted-foreground block truncate text-xs">
                          {item.hint}
                        </span>
                      </span>
                      <ArrowRight className="text-muted-foreground size-4 shrink-0" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* ③ 团队概览 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="size-4" />
              {t('dashboard.teamOverviewTitle')}
            </CardTitle>
            <CardDescription>
              {overview ? overview.team.name : t('dashboard.teamOverviewSubtitle')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!overview ? (
              <p className="text-muted-foreground text-sm">{t('nav.noTeamAvailable')}</p>
            ) : (
              <div className="flex flex-col gap-4" data-dashboard-overview>
                <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
                  <span className="flex flex-col">
                    <span className="text-2xl font-semibold tabular-nums">
                      {overview.memberCount}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      {t('dashboard.membersLabel')}
                    </span>
                  </span>
                  {overview.myRoleLabel && (
                    <span className="flex flex-col">
                      <Badge variant="outline" className="w-fit">
                        {overview.myRoleLabel}
                      </Badge>
                      <span className="text-muted-foreground mt-1 text-xs">
                        {t('dashboard.myRoleLabel')}
                      </span>
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {overview.roleCounts.map((r) => (
                    <Badge
                      key={r.role}
                      variant="secondary"
                      className="gap-1 font-normal"
                      data-dashboard-role={r.role}
                    >
                      {r.label}
                      <span className="tabular-nums">{r.count}</span>
                    </Badge>
                  ))}
                </div>
                {isAdmin && (
                  <Button asChild variant="outline" size="sm" className="w-fit">
                    <Link to="/teams">
                      {t('dashboard.manageTeams')}
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ④ 可选功能区块（如 Tableau 最近访问） */}
      {FEATURE_DASHBOARD_SECTIONS.map((Section, index) => (
        <Section key={index} />
      ))}
    </div>
  )
}
