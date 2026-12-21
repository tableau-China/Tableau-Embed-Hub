import { useMemo } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import {
  Blocks,
  Building2,
  CandlestickChart,
  ChartColumn,
  ChartLine,
  Check,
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
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command'
import { FEATURE_NAV_ICONS } from '@/features/registry-ui'
import { useTeamSlug } from '@/hooks/use-current-team'
import { useCommandPaletteHotkey, useCommandPaletteStore } from '@/hooks/use-command-palette'
import { useCan } from '@/hooks/use-permissions'
import {
  ROUTE_ENTRIES,
  type RouteEntry,
  type RouteKey,
} from '@/config/permissions'
import { teamScopedPath } from '@/lib/team-context'
import { useOrgStore } from '@/stores/org-store'

/**
 * 全局命令面板（Ctrl/Cmd + K）。
 *
 * 数据源：`ROUTE_CATALOG`（唯一页面目录）+ org-store 的团队列表。**不接后端搜索** ——
 * 这是「本地页面目录 + 团队跳转」面板，与接后端语义搜索的 global-search 是两件事。
 *
 * 条目来源：
 *   1. 页面目录：遍历 `ROUTE_ENTRIES`，按 `labelKey` 生成可搜索项，权限过滤用 `useCan()`；
 *      团队作用域条目（`/t/$teamSlug/...`）跳转时用当前团队 slug 填 params，
 *      无当前团队时**禁用**该条目（拼不出 /t//workbooks 这种无效链接）。
 *   2. 当前团队切换：列出用户可进入的团队，选中后切活跃团队并跳到该团队首页。
 *
 * 自成一体的挂载方式：Header 里放触发按钮（调 `useCommandPaletteStore().setOpen(true)`），
 * RootComponent 里挂一次 `<CommandPalette/>`（它自己注册快捷键）。
 */

/** 路由权限键 → 图标（与 app-sidebar 的 ICONS 保持同一套映射） */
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

/** 分组展示顺序（与侧边栏一致）：团队工作区 → AI → 组织管理 → 系统配置 */
const GROUP_ORDER: { group: RouteEntry['group']; labelKey: string }[] = [
  { group: 'general', labelKey: 'nav.general' },
  { group: 'ai', labelKey: 'nav.aiGroup' },
  { group: 'settings', labelKey: 'nav.settings' },
  { group: 'config', labelKey: 'nav.config' },
]

export function CommandPalette() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const open = useCommandPaletteStore((s) => s.open)
  const setOpen = useCommandPaletteStore((s) => s.setOpen)
  // 注册全局快捷键（Ctrl/Cmd+K、Esc）
  useCommandPaletteHotkey()

  const teamSlug = useTeamSlug()
  const can = useCan()
  const teams = useOrgStore((s) => s.teams)
  const members = useOrgStore((s) => s.members)
  const users = useOrgStore((s) => s.users)
  const currentUserId = useOrgStore((s) => s.currentUserId)
  const activeTeamId = useOrgStore((s) => s.activeTeamId)
  const setActiveTeam = useOrgStore((s) => s.setActiveTeam)

  // 当前用户可进入的团队（沿用 store 里「冻结团队只有系统管理员能进」的判定）
  const enterableTeams = useMemo(() => {
    const me = users.find((u) => u.id === currentUserId)
    if (!me) return []
    return members
      .filter((m) => m.userId === me.id)
      .map((m) => teams.find((tm) => tm.id === m.teamId))
      .filter((tm): tm is NonNullable<typeof tm> => tm !== undefined)
      .filter((tm) => !tm.suspended || me.isSystemAdmin)
      .filter((tm, i, arr) => arr.findIndex((x) => x.id === tm.id) === i)
  }, [users, currentUserId, members, teams])

  const teamEntries = useMemo(
    () => ROUTE_ENTRIES.filter((e) => e.scope === 'team'),
    [],
  )
  const globalEntries = useMemo(
    () => ROUTE_ENTRIES.filter((e) => e.scope === 'global'),
    [],
  )

  /** 跳转到一条路由目录条目 */
  const goToEntry = (entry: RouteEntry) => {
    setOpen(false)
    if (entry.scope === 'team') {
      // 无当前团队时条目已禁用，这里再兜一层类型安全
      if (!teamSlug) return
      navigate({ to: entry.to, params: { teamSlug } })
    } else {
      navigate({ to: entry.to })
    }
  }

  /** 切到某团队并进入其首页 */
  const switchTeam = (teamId: number, slug: string) => {
    setOpen(false)
    const ok = setActiveTeam(teamId)
    if (ok) navigate({ to: '/t/$teamSlug', params: { teamSlug: slug } })
  }

  const renderEntry = (entry: RouteEntry) => {
    const Icon = ICONS[entry.key as RouteKey] ?? Sparkles
    const isTeam = entry.scope === 'team'
    // 团队条目在无当前团队时禁用（但保留展示，让用户知道「要先加入团队」）
    const disabled = isTeam && teamSlug === null
    return (
      <CommandItem
        key={entry.key}
        value={`${entry.key} ${t(entry.labelKey)}`}
        disabled={disabled}
        onSelect={() => goToEntry(entry)}
      >
        <Icon />
        <span>{t(entry.labelKey)}</span>
        {isTeam && teamSlug && (
          <span className="ml-auto text-xs text-muted-foreground">
            {teamScopedPath(teamSlug, entry.to.replace('/t/$teamSlug', ''))}
          </span>
        )}
      </CommandItem>
    )
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title={t('command.title')}
      description={t('command.description')}
    >
      {/* 本仓库的 CommandDialog 只负责 Dialog 外壳，**不内含 <Command>**（与旧版 shadcn 不同）；
          必须自己包一层 <Command>，否则 cmdk 的 store 为 undefined，CommandInput 会崩
          —— TypeError: Cannot read properties of undefined (reading 'subscribe')。 */}
      <Command>
        <CommandInput placeholder={t('command.placeholder')} />
        <CommandList>
          <CommandEmpty>{t('command.empty')}</CommandEmpty>

        {/* 团队作用域页面：有权限才显示；无团队时统一禁用（与侧边栏一致） */}
        {GROUP_ORDER.filter((g) => g.group === 'general' || g.group === 'ai').map((g) => {
          const items = teamEntries.filter(
            (e) => e.group === g.group && (teamSlug === null || can(e.key as RouteKey)),
          )
          if (items.length === 0) return null
          return (
            <CommandGroup key={g.group} heading={t(g.labelKey)}>
              {items.map(renderEntry)}
            </CommandGroup>
          )
        })}

        {/* 跨团队页面：按权限过滤 */}
        {GROUP_ORDER.filter((g) => g.group === 'settings' || g.group === 'config').map(
          (g) => {
            const items = globalEntries.filter(
              (e) => e.group === g.group && can(e.key as RouteKey),
            )
            if (items.length === 0) return null
            return (
              <CommandGroup key={g.group} heading={t(g.labelKey)}>
                {items.map(renderEntry)}
              </CommandGroup>
            )
          },
        )}

        {/* 切换团队 */}
        {enterableTeams.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading={t('command.switchTeam')}>
              {enterableTeams.map((team) => {
                const isActive = team.id === activeTeamId
                return (
                  <CommandItem
                    key={`team-${team.id}`}
                    value={`team ${team.name} ${team.slug}`}
                    onSelect={() => switchTeam(team.id, team.slug)}
                  >
                    <Building2 />
                    <span>{team.name}</span>
                    <span className="text-xs text-muted-foreground">@{team.slug}</span>
                    {isActive && <Check className="ml-auto size-4 text-primary" />}
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </>
        )}
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
