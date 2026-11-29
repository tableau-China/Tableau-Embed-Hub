import { useMemo } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  LayoutDashboard,
  LayoutGrid,
  UserCheck,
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
import {
  MetricBar,
  MetricCard,
  type MetricBarSegment,
  type MetricTone,
} from '@/features/dashboard/components/metric-card'
import { RoleDistribution } from '@/features/dashboard/components/role-distribution'
import { roleBarClass } from '@/features/dashboard/components/role-visuals'
import { VisualizationInfo } from '@/features/dashboard/components/visualization-info'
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
 * 团队作用域页面全集（不含首页）。
 *
 * 「可访问页面」指标的分母用它，分子是同一集合按 `can()` 过滤后的结果 ——
 * 两边同源，所以指标里的分母/分子与侧边栏的可见入口不会各算一套。
 */
const TEAM_PAGES = ROUTE_CATALOG.filter(
  (entry) => entry.scope === 'team' && entry.key !== 'page.dashboard',
)

/** 待处理占比条的分段色（同一语义色按不透明度分级，避免多类缺口混成一片） */
const PENDING_BAR_CLASSES = [
  'bg-amber-500',
  'bg-amber-500/65',
  'bg-amber-500/40',
] as const

interface DashboardMetric {
  id: string
  icon: LucideIcon
  label: string
  value: number
  unit: string
  hint: string
  tone: MetricTone
  barTotal: number
  bar: MetricBarSegment[]
}

/**
 * 工作台（团队首页）。
 *
 * 这个页面的定位是**可抄的首页样板**：所有数字都来自真实数据源（org-store / 权限目录 /
 * 可选功能区块），没有占位假数据 —— fork 之后只要替换数据源，版式不用重做。
 *
 * 五块内容：
 *   0. **指标总览** —— 团队成员 / 可访问页面 / 待处理 / 可登录成员四张指标卡，配微型占比条；
 *      右上角的 info 弹层说明「这些可视化是用什么画的」（数据全部真实，图表零额外依赖）；
 *   1. **快捷入口** —— 从 `ROUTE_CATALOG` 派生，按当前角色权限过滤（与侧边栏同源，所以不会出现
 *      「首页有入口、点进去被判无权」）；
 *   2. **待处理事项** —— 冻结账号 / 冻结团队等真正需要管理员动手的事，没有则显示「无待处理」；
 *   3. **团队概览** —— 当前团队的成员数与岗位分布（真实来自 org-store），用 SVG 环图 + 图例呈现；
 *   4. **可选功能区块** —— 由 `registry-ui.tsx` 提供（如 Tableau 的「最近访问」），
 *      删掉可选功能时数组变空，本页版式不变。
 *
 * 可视化约定：不引图表库 —— 指标卡与占比条是 shadcn Card + Tailwind，环图是原生 SVG。
 * 只有三个岗位、十来个成员的数据量，引一个图表库会让首屏多背一个 chunk，不值。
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

  /* ------------------------------ ⓪ 指标数据 ------------------------------ */

  /** 当前岗位可访问的团队页面（指标分子 + 快捷入口的共同来源） */
  const accessibleTeamPages = useMemo(
    () => TEAM_PAGES.filter((entry) => can(entry.key)),
    [can],
  )

  /* ------------------------------ ① 快捷入口 ------------------------------ */
  const quickLinks = useMemo(() => {
    if (!teamSlug) return []
    return accessibleTeamPages
      .slice(0, QUICK_LINK_LIMIT)
      .map((e) => ({
        key: e.key,
        to: teamScopedPath(teamSlug, e.to.replace('/t/$teamSlug', '')),
        label: t(e.labelKey),
        Icon: ICONS[e.key] ?? LayoutDashboard,
      }))
  }, [teamSlug, accessibleTeamPages, t])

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
    const activeMembers = teamMembers.filter(
      (m) => users.find((u) => u.id === m.userId)?.status === 'active',
    ).length
    return {
      memberCount: teamMembers.length,
      roleCounts,
      activeMembers,
      frozenMembers: teamMembers.length - activeMembers,
      myRoleLabel: myRole ? t(TEAM_ROLE_LABEL_KEYS[myRole]) : null,
      team,
    }
  }, [team, members, currentUserId, users, t])

  /* ------------------------------ 指标卡 ------------------------------ */
  const metrics = useMemo<DashboardMetric[]>(() => {
    const memberCount = overview?.memberCount ?? 0
    const activeMembers = overview?.activeMembers ?? 0
    const frozenMembers = overview?.frozenMembers ?? 0
    const pendingTotal = pending.reduce((sum, item) => sum + item.count, 0)
    const pendingSummary = pending.map((item) => `${item.label} ${item.count}`).join(' · ')

    return [
      {
        id: 'members',
        icon: Users,
        label: t('dashboard.metric.members'),
        value: memberCount,
        unit: t('dashboard.metric.unitPeople'),
        hint: overview
          ? overview.roleCounts.map((r) => `${r.label} ${r.count}`).join(' · ')
          : t('nav.noTeamAvailable'),
        tone: 'neutral',
        barTotal: memberCount,
        bar: overview
          ? overview.roleCounts.map((r) => ({
              key: r.role,
              count: r.count,
              className: roleBarClass(r.role),
            }))
          : [],
      },
      {
        id: 'pages',
        icon: LayoutGrid,
        label: t('dashboard.metric.pages'),
        value: accessibleTeamPages.length,
        unit: t('dashboard.metric.unitPages'),
        hint: t('dashboard.metric.pagesHint', {
          granted: accessibleTeamPages.length,
          total: TEAM_PAGES.length,
        }),
        tone: 'neutral',
        barTotal: TEAM_PAGES.length,
        bar: [
          {
            key: 'granted',
            count: accessibleTeamPages.length,
            className: 'bg-emerald-600/80 dark:bg-emerald-500/80',
          },
        ],
      },
      {
        id: 'pending',
        icon: AlertTriangle,
        label: t('dashboard.metric.pending'),
        value: pendingTotal,
        unit: t('dashboard.metric.unitItems'),
        hint:
          pending.length === 0
            ? t('dashboard.metric.pendingClear')
            : t('dashboard.metric.pendingHint', { summary: pendingSummary }),
        tone: pendingTotal > 0 ? 'warning' : 'success',
        barTotal: pendingTotal,
        bar: pending.map((item, index) => ({
          key: item.id,
          count: item.count,
          className: PENDING_BAR_CLASSES[index % PENDING_BAR_CLASSES.length],
        })),
      },
      {
        id: 'active-members',
        icon: UserCheck,
        label: t('dashboard.metric.activeMembers'),
        value: activeMembers,
        unit: t('dashboard.metric.unitPeople'),
        hint:
          frozenMembers > 0
            ? t('dashboard.metric.activeMembersFrozenHint', {
                active: activeMembers,
                total: memberCount,
                frozen: frozenMembers,
              })
            : t('dashboard.metric.activeMembersHint', {
                active: activeMembers,
                total: memberCount,
              }),
        tone: frozenMembers > 0 ? 'warning' : 'success',
        barTotal: memberCount,
        bar: [
          {
            key: 'active',
            count: activeMembers,
            className: 'bg-emerald-600/80 dark:bg-emerald-500/80',
          },
        ],
      },
    ]
  }, [overview, pending, accessibleTeamPages, t])

  return (
    <div className="flex flex-col gap-6" data-dashboard>
      {/* ⓪ 指标总览（右上角 info：说明可视化用了哪些工具） */}
      <section aria-labelledby="dashboard-metrics-heading" className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2
              id="dashboard-metrics-heading"
              className="text-sm font-semibold tracking-tight"
            >
              {t('dashboard.metricsTitle')}
            </h2>
            <p className="text-muted-foreground text-xs">
              {t('dashboard.metricsSubtitle')}
            </p>
          </div>
          <VisualizationInfo />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" data-dashboard-metrics>
          {metrics.map((metric) => (
            <MetricCard
              key={metric.id}
              id={metric.id}
              icon={metric.icon}
              label={metric.label}
              value={metric.value}
              unit={metric.unit}
              hint={metric.hint}
              tone={metric.tone}
            >
              <MetricBar total={metric.barTotal} segments={metric.bar} />
            </MetricCard>
          ))}
        </div>
      </section>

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

      <div className="grid items-start gap-6 lg:grid-cols-2">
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

        {/* ③ 团队概览（环图 + 图例，替代原来的岗位徽章流） */}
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
              <div className="flex flex-col gap-5" data-dashboard-overview>
                <RoleDistribution
                  counts={overview.roleCounts}
                  total={overview.memberCount}
                  centerLabel={t('dashboard.membersLabel')}
                />

                <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground text-xs">
                      {t('dashboard.myRoleLabel')}
                    </span>
                    {overview.myRoleLabel ? (
                      <Badge variant="outline">{overview.myRoleLabel}</Badge>
                    ) : (
                      <span className="text-muted-foreground text-xs">—</span>
                    )}
                  </div>
                  {isAdmin && (
                    <Button asChild variant="outline" size="sm">
                      <Link to="/teams">
                        {t('dashboard.manageTeams')}
                        <ArrowRight className="size-3.5" />
                      </Link>
                    </Button>
                  )}
                </div>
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
