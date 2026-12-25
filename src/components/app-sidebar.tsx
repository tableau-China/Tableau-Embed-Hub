import { Link, useLocation } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import {
  Blocks,
  Building2,
  CandlestickChart,
  ChartColumn,
  ChartLine,
  ChevronRight,
  CircleHelp,
  Fingerprint,
  KeyRound,
  LayoutDashboard,
  Mail,
  Network,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react'

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from '@/components/ui/sidebar'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { TeamSwitcher } from '@/components/org/team-switcher'
import { UserMenu } from '@/components/org/user-menu'
import { APP_NAME, APP_VERSION } from '@/config/app'
import { ROUTE_CATALOG, ROUTE_ENTRIES, type NavGroup, type RouteKey } from '@/config/permissions'
import { FEATURE_NAV_ICONS } from '@/features/registry-ui'
import { useTeamSlug } from '@/hooks/use-current-team'
import { useCan } from '@/hooks/use-permissions'
import { teamScopedPath } from '@/lib/team-context'

/**
 * 侧边栏导航（v0.6.0 起由权限目录驱动）：
 *
 * 条目**不再硬编码在本文件**，而是从 `src/config/permissions.ts` 的 ROUTE_CATALOG 派生 ——
 * 新增页面只登记一行，侧边栏入口 / 路由守卫 / 权限页勾选行三处同时生效。
 *
 * 两层结构不变（v0.5.0 起团队身份进入 URL）：
 * - **团队作用域**（scope: 'team'）：URL 形如 `/t/{slug}/workbooks`，`to` 写路由模式，
 *   渲染时用当前团队 slug 填充 params；
 * - **跨团队页**（scope: 'global'）：URL 不带 slug（对齐 pg-explorer 的 /admin/*）。
 *
 * 权限：按 `useCan()` 过滤（当前角色无权访问的条目不渲染）；
 * 例外 —— 用户尚无任何团队时，团队条目**全部**渲染为禁用项（提示先加入团队），
 * 否则新用户会看到一个空侧边栏、不知道发生了什么。
 */

type CatalogEntry = (typeof ROUTE_CATALOG)[number]
type TeamEntry = Extract<CatalogEntry, { scope: 'team' }>
type GlobalEntry = Extract<CatalogEntry, { scope: 'global' }>

/** 分组渲染顺序：与权限页的分组顺序一致 */
const NAV_GROUPS: { group: NavGroup; scope: 'team' | 'global'; labelKey: string }[] = [
  { group: 'general', scope: 'team', labelKey: 'nav.general' },
  // AI 分组排在团队工作区之后、组织管理之前：它是能力展示，不是管理面
  { group: 'ai', scope: 'global', labelKey: 'nav.aiGroup' },
  { group: 'settings', scope: 'global', labelKey: 'nav.settings' },
  { group: 'config', scope: 'global', labelKey: 'nav.config' },
]

/**
 * `navHidden` 的条目（如 Profile：入口在左下角用户菜单）不进侧边栏，但仍在权限体系内。
 * 读可选字段要走 `ROUTE_ENTRIES`（接口视图）—— `as const` 的字面量联合里，
 * 未声明 `navHidden` 的条目没有该字段，直接读会 tsc 报错。
 */
const NAV_VISIBLE_KEYS = new Set(
  ROUTE_ENTRIES.filter((e) => !e.navHidden).map((e) => e.key),
)

/** 按作用域切分目录（类型谓词让 Link 的 to/params 保持字面量联合，params 仍受类型检查） */
const TEAM_NAV = ROUTE_CATALOG.filter(
  (e): e is TeamEntry => e.scope === 'team' && NAV_VISIBLE_KEYS.has(e.key),
)
const GLOBAL_NAV = ROUTE_CATALOG.filter(
  (e): e is GlobalEntry => e.scope === 'global' && NAV_VISIBLE_KEYS.has(e.key),
)

/** 「可视化 Demo」子菜单：股票行情 + K 线图 + 科创50收盘（不单独占用一个顶层分组）。 */
const VISUALIZATION_DEMO_KEYS = new Set<RouteKey>(['page.stock', 'page.candles', 'page.star50'])

/** 「Tableau」子菜单：工作簿 + 视图（默认展开）。 */
const TABLEAU_MENU_KEYS = new Set<RouteKey>([
  'page.workbooks',
  'page.views',
  'page.tableau.users',
  'page.tableau.schedules',
])

/**
 * 路由权限键 → 图标。`Record<RouteKey, …>` 让 TS 强制每个新页面在此表态：
 * 在 ROUTE_CATALOG 里加了页面却忘配图标，tsc 直接报错（好过运行时出现空白图标）。
 */
const ICONS: Record<RouteKey, LucideIcon> = {
  'page.dashboard': LayoutDashboard,
  ...FEATURE_NAV_ICONS,
  'page.stock': ChartLine,
  'page.candles': CandlestickChart,
  'page.star50': ChartColumn,
  'page.ai': Sparkles,
  'page.users': Users,
  'page.teams': Building2,
  'page.departments': Network,
  'page.profile': UserRound,
  'page.help': CircleHelp,
  'page.components': Blocks,
  'page.config.thirdParty': Fingerprint,
  'page.config.smtp': Mail,
  'page.config.login': KeyRound,
  'page.permissions': ShieldCheck,
}

/** 团队作用域路由模式前缀（导航条目据此推导站内相对路径） */
const TEAM_SCOPE_PATTERN = '/t/$teamSlug'

/** 把 `/t/$teamSlug/workbooks` 还原成站内相对路径 `/workbooks`（团队首页为 ''） */
function teamRelative(pattern: string): string {
  return pattern.slice(TEAM_SCOPE_PATTERN.length)
}

/**
 * 团队作用域导航：slug 缺失（用户尚无任何团队）时渲染为禁用项，
 * 避免拼出 `/t//workbooks` 这类无效链接。
 */
type TeamSubmenu = {
  key: string
  labelKey: string
  items: TeamEntry[]
  /** 子菜单插在哪个一级条目之后；不存在时追加到末尾 */
  afterKey?: RouteKey
  /** true = 默认展开（Tableau）；false/省略 = 当前路由命中时展开（可视化 Demo） */
  defaultOpen?: boolean
}

/**
 * 团队作用域导航。
 *
 * 一级条目直接渲染；工作簿/视图折叠在「Tableau」子菜单，股票/蜡烛图折叠在
 * 「可视化 Demo」子菜单。子菜单使用 Radix Collapsible，左侧 Chevron 表示开合状态。
 */
function TeamNavList({
  items,
  submenus = [],
  teamSlug,
}: {
  items: TeamEntry[]
  submenus?: TeamSubmenu[]
  teamSlug: string | null
}) {
  const { t } = useTranslation()
  const { pathname } = useLocation()

  const itemActive = (item: TeamEntry): boolean => {
    const relative = teamRelative(item.to)
    const resolved = teamSlug ? teamScopedPath(teamSlug, relative) : null
    return resolved !== null && (relative === '' ? pathname === resolved : pathname.startsWith(resolved))
  }

  const renderSubmenu = (submenu: TeamSubmenu) => {
    const active = teamSlug !== null && submenu.items.some(itemActive)
    const trigger = (
      <SidebarMenuButton
        isActive={active}
        tooltip={t(submenu.labelKey)}
        aria-label={t(submenu.labelKey)}
      >
        <ChevronRight className="transition-transform group-data-[state=open]/collapsible:rotate-90" />
        <span>{t(submenu.labelKey)}</span>
      </SidebarMenuButton>
    )

    if (!teamSlug) {
      return (
        <SidebarMenuItem key={submenu.key}>
          <SidebarMenuButton disabled tooltip={t('nav.noTeamAvailable')}>
            <ChevronRight />
            <span>{t(submenu.labelKey)}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      )
    }

    return (
      <Collapsible
        key={submenu.defaultOpen ? submenu.key : `${submenu.key}:${active ? 'open' : 'closed'}`}
        defaultOpen={submenu.defaultOpen ?? active}
        className="group/collapsible"
      >
        <SidebarMenuItem>
          <CollapsibleTrigger asChild>{trigger}</CollapsibleTrigger>
          <CollapsibleContent className="data-[state=closed]:hidden">
            <SidebarMenuSub>
              {submenu.items.map((item) => {
                const Icon = ICONS[item.key]
                return (
                  <SidebarMenuSubItem key={item.key}>
                    <SidebarMenuSubButton asChild isActive={itemActive(item)}>
                      <Link to={item.to} params={{ teamSlug }}>
                        <Icon />
                        <span>{t(item.labelKey)}</span>
                      </Link>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                )
              })}
            </SidebarMenuSub>
          </CollapsibleContent>
        </SidebarMenuItem>
      </Collapsible>
    )
  }

  const renderedSubmenus = new Set<string>()
  const rendered: React.ReactNode[] = []
  for (const item of items) {
    const Icon = ICONS[item.key]
    if (!teamSlug) {
      rendered.push(
        <SidebarMenuItem key={item.key}>
          <SidebarMenuButton disabled tooltip={t('nav.noTeamAvailable')}>
            <Icon />
            <span>{t(item.labelKey)}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>,
      )
    } else {
      rendered.push(
        <SidebarMenuItem key={item.key}>
          <SidebarMenuButton asChild isActive={itemActive(item)} tooltip={t(item.labelKey)}>
            <Link to={item.to} params={{ teamSlug }}>
              <Icon />
              <span>{t(item.labelKey)}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>,
      )
    }
    for (const submenu of submenus) {
      if (submenu.afterKey === item.key) {
        rendered.push(renderSubmenu(submenu))
        renderedSubmenus.add(submenu.key)
      }
    }
  }
  for (const submenu of submenus) {
    if (!renderedSubmenus.has(submenu.key)) rendered.push(renderSubmenu(submenu))
  }

  return <SidebarMenu>{rendered}</SidebarMenu>
}

/** 跨团队管理页导航（无 slug） */
function GlobalNavList({ items }: { items: GlobalEntry[] }) {
  const { t } = useTranslation()
  const { pathname } = useLocation()

  return (
    <SidebarMenu>
      {items.map((item) => {
        const Icon = ICONS[item.key]
        const isActive = pathname.startsWith(item.to)
        return (
          <SidebarMenuItem key={item.key}>
            <SidebarMenuButton asChild isActive={isActive} tooltip={t(item.labelKey)}>
              <Link to={item.to}>
                <Icon />
                <span>{t(item.labelKey)}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        )
      })}
    </SidebarMenu>
  )
}

export function AppSidebar() {
  const { t } = useTranslation()
  // 当前团队 slug 来自 URL（/t/{slug}/...）；管理页回退 activeTeamId
  const teamSlug = useTeamSlug()
  // 当前身份（全局身份 + 当前团队岗位）在各页面上的准入判定
  const can = useCan()

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        {/* 左上角：Team 切换器（点击弹出当前用户可用的团队；系统管理员可新建/管理） */}
        <TeamSwitcher />
        <div className="hidden truncate px-2 pb-1 text-[11px] text-muted-foreground/80 group-data-[collapsible=icon]:hidden">
          {APP_NAME} · v{APP_VERSION}
        </div>
      </SidebarHeader>
      <SidebarContent>
        {NAV_GROUPS.map((nav) => {
          if (nav.scope === 'team') {
            const groupItems = TEAM_NAV.filter((e) => e.group === nav.group)
            const items = groupItems.filter(
              (e) => !TABLEAU_MENU_KEYS.has(e.key) && !VISUALIZATION_DEMO_KEYS.has(e.key),
            )
            const tableauItems = groupItems.filter((e) => TABLEAU_MENU_KEYS.has(e.key))
            const demoItems = groupItems.filter((e) => VISUALIZATION_DEMO_KEYS.has(e.key))
            // 无当前团队时团队条目不做权限过滤（统一渲染为禁用项），避免新手看到空菜单
            const visible = teamSlug === null ? items : items.filter((e) => can(e.key))
            const visibleTableau =
              teamSlug === null ? tableauItems : tableauItems.filter((e) => can(e.key))
            const visibleDemo =
              teamSlug === null ? demoItems : demoItems.filter((e) => can(e.key))
            const submenus: TeamSubmenu[] = [
              {
                key: 'tableau',
                labelKey: 'nav.tableau',
                items: visibleTableau,
                afterKey: 'page.recents' as const,
                defaultOpen: true,
              },
              {
                key: 'visualizationDemo',
                labelKey: 'nav.visualizationDemo',
                items: visibleDemo,
                afterKey: 'page.tableau.schedules' as const,
              },
            ].filter((submenu) => submenu.items.length > 0)
            if (visible.length === 0 && submenus.length === 0) return null
            return (
              <SidebarGroup key={nav.group}>
                <SidebarGroupLabel>{t(nav.labelKey)}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <TeamNavList items={visible} submenus={submenus} teamSlug={teamSlug} />
                </SidebarGroupContent>
              </SidebarGroup>
            )
          }

          const visible = GLOBAL_NAV.filter((e) => e.group === nav.group && can(e.key))
          if (visible.length === 0) return null
          return (
            <SidebarGroup key={nav.group}>
              <SidebarGroupLabel>{t(nav.labelKey)}</SidebarGroupLabel>
              <SidebarGroupContent>
                <GlobalNavList items={visible} />
              </SidebarGroupContent>
            </SidebarGroup>
          )
        })}
      </SidebarContent>
      <SidebarFooter>
        {/* 底部：当前用户（用户位于 Team 之上，可切换身份） */}
        <UserMenu />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
