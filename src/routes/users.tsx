import { useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { toast } from '@/components/ui/sonner'
import {
  Ban,
  CircleCheck,
  Info,
  KeyRound,
  Link2,
  Pencil,
  Plus,
  SearchX,
  ShieldCheck,
  Star,
  Trash2,
  Users,
} from 'lucide-react'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ActionButtons } from '@/components/action-bar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { FilterBar, FilterSearch, FilterSelect } from '@/components/filter-bar'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DataTable,
  DataTableColumnHeader,
  type AppColumnDef,
  type DataTableProps,
} from '@/components/data-table'
import type { SortingState } from '@tanstack/react-table'
import { TeamLogo } from '@/components/org/team-logo'
import { TableauBindingDialog } from '@/components/org/tableau-binding-dialog'
import { ResetPasswordDialog } from '@/components/org/reset-password-dialog'
import { UserFormDialog, UserTeamsDialog } from '@/components/org/user-dialogs'
import { useCan } from '@/hooks/use-permissions'
import { looseTableSearch, useTableUrlState } from '@/hooks/use-table-url-state'
import {
  TEAM_ROLE_LABEL_KEYS,
  USER_STATUSES,
  USER_STATUS_LABEL_KEYS,
  sortTeamsById,
  useOrgStore,
  type OrgUser,
  type UserStatus,
} from '@/stores/org-store'

export const Route = createFileRoute('/users')({
  // 宽松解析：把 URL 里所有字符串原样收进 search，useTableUrlState 才能读到任意筛选键
  validateSearch: looseTableSearch,
  component: UsersPage,
})

function statusBadgeVariant(status: UserStatus) {
  return status === 'active' ? ('default' as const) : ('outline' as const)
}

/** 状态筛选：'all' = 不筛；其余取值与 `OrgUser.status` 同源（加了新状态这里自动多一项） */
type StatusFilter = 'all' | UserStatus

/** 参与 URL 同步的业务筛选键（useTableUrlState 只认这些，避免误动其它 URL 参数） */
const USER_FILTER_KEYS = ['q', 'status', 'team'] as const

/** 筛选默认值：三条筛选的初始态与「未筛选」的定义（与 URL 缺省对齐：缺省即为空） */
const USER_FILTER_DEFAULTS = { q: '', status: 'all' as StatusFilter, team: 'all' } as const

/**
 * 全局用户管理页：用户位于 Team 之上 ——
 * 每个用户可属于多个团队（各自持有团队岗位），可被提升为系统管理员。
 * 系统管理员可增删改；其它用户只读浏览。
 *
 * 本页演示态的账号来自 `stores/org-store.ts`（localStorage）。接后端时把该 store 的
 * `users` / `addUser` / `updateUser` / `deleteUser` / `setUserPassword` 换成接口调用即可，
 * **本文件一行都不用改**（数据形状保持不变）—— 列与动作就是按真实账号表的字段定的：
 *   `username`（登录名，唯一且不可改）/ `name`（展示名）/ `email` / `status` / `isSystemAdmin`。
 *
 * 分页 / 排序 / 关键词 / 状态下拉 / 团队下拉**全部挂到 URL search params**
 * （经 useTableUrlState）—— 列表状态可分享、可刷新恢复、可前进后退。
 */
function UsersPage() {
  const { t } = useTranslation()
  const users = useOrgStore((s) => s.users)
  const teams = useOrgStore((s) => s.teams)
  const members = useOrgStore((s) => s.members)
  const currentUserId = useOrgStore((s) => s.currentUserId)
  const deleteUser = useOrgStore((s) => s.deleteUser)
  const freezeUser = useOrgStore((s) => s.freezeUser)
  const currentUser = users.find((u) => u.id === currentUserId)
  const search = Route.useSearch()
  const isSuperAdmin = currentUser?.isSystemAdmin === true
  // 按钮级权限：页面可见（page.users）≠ 允许操作。两条动作在 ACTION_CATALOG 登记，
  // 默认只授给系统管理员；其它角色若要操作，需在 /permissions 单独勾选。
  const can = useCan()
  const canCreateUser = isSuperAdmin && can('action.users.create')
  const canResetPassword = isSuperAdmin && can('action.users.resetPassword')

  const [formOpen, setFormOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<OrgUser | null>(null)
  const [bindingUser, setBindingUser] = useState<OrgUser | null>(null)
  const [teamsUser, setTeamsUser] = useState<OrgUser | null>(null)
  const [passwordUser, setPasswordUser] = useState<OrgUser | null>(null)
  const [deletingUser, setDeletingUser] = useState<OrgUser | null>(null)
  const [openedQueryUserId, setOpenedQueryUserId] = useState<number | null>(null)

  // 分页 / 排序 / 筛选 —— 状态源是 URL（可分享、刷新恢复）
  const tableState = useTableUrlState({ filterKeys: USER_FILTER_KEYS })
  const q = tableState.extraFilters.q ?? USER_FILTER_DEFAULTS.q
  const statusFilter = (tableState.extraFilters.status ?? USER_FILTER_DEFAULTS.status) as StatusFilter
  const teamFilter = tableState.extraFilters.team ?? USER_FILTER_DEFAULTS.team

  // 从部门页「在用户页查看」跳转过来时带 ?user=<id>：数据加载后直接打开该用户的编辑弹窗。
  // 用渲染期派生而不是 effect，避免 setState-in-effect 的级联渲染；关闭后 openedQueryUserId
  // 仍等于该 id，因此不会反复自动打开。
  const queryUserId = Number(search.user)
  const queryUser =
    Number.isInteger(queryUserId) && queryUserId > 0
      ? users.find((user) => user.id === queryUserId)
      : undefined
  if (isSuperAdmin && queryUser && openedQueryUserId !== queryUser.id) {
    setOpenedQueryUserId(queryUser.id)
    setEditingUser(queryUser)
    setFormOpen(true)
  }

  const membershipsOf = (userId: number) =>
    members
      .filter((m) => m.userId === userId)
      .map((m) => ({ ...m, team: teams.find((team) => team.id === m.teamId) }))
      .filter((m) => m.team !== undefined)

  /* ------------------------------ 筛选 ------------------------------ */

  /**
   * 筛选口径（**唯一的一处**，别在渲染里再判一次）：
   *   - 关键词：登录名包含匹配，大小写不敏感、去首尾空格。
   *   - 状态：精确匹配 `active` / `disabled`。
   *   - 团队：**成员关系命中**（该用户属于这个团队，不区分岗位）。
   */
  const visibleUsers = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const teamId = teamFilter === 'all' ? null : Number(teamFilter)

    return users.filter((user) => {
      if (needle !== '' && !user.username.toLowerCase().includes(needle)) return false
      if (statusFilter !== 'all' && user.status !== statusFilter) return false
      if (teamId !== null && !members.some((m) => m.userId === user.id && m.teamId === teamId)) {
        return false
      }
      return true
    })
  }, [users, members, q, statusFilter, teamFilter])

  /* ------------------------------ 排序 + 分页（客户端计算，URL 驱动） ------------------------------ */

  const sorting: SortingState = tableState.sorting

  /** 按当前排序列/方向排序（多列时逐列比较，与表头点击顺序一致） */
  const sortedUsers = useMemo(() => {
    if (sorting.length === 0) return visibleUsers
    const sorted = [...visibleUsers]
    sorted.sort((a, b) => {
      for (const { id, desc } of sorting) {
        let cmp = 0
        if (id === 'name') cmp = a.name.localeCompare(b.name)
        else if (id === 'username') cmp = a.username.localeCompare(b.username)
        else if (id === 'email') cmp = a.email.localeCompare(b.email)
        else if (id === 'tableau') cmp = (a.tableauUsername ?? '').localeCompare(b.tableauUsername ?? '')
        else if (id === 'status') cmp = a.status.localeCompare(b.status)
        else if (id === 'role') cmp = Number(a.isSystemAdmin) - Number(b.isSystemAdmin)
        if (cmp !== 0) return desc ? -cmp : cmp
      }
      return 0
    })
    return sorted
  }, [visibleUsers, sorting])

  const pageCount = Math.max(1, Math.ceil(sortedUsers.length / tableState.pagination.pageSize))
  // URL 里的 page 可能越界（改筛选后）：钳到有效范围
  const pageIndex = Math.min(tableState.pagination.pageIndex, pageCount - 1)
  const pagedUsers = useMemo(() => {
    const start = pageIndex * tableState.pagination.pageSize
    return sortedUsers.slice(start, start + tableState.pagination.pageSize)
  }, [sortedUsers, pageIndex, tableState.pagination.pageSize])

  /** 状态选项与徽章同源（`USER_STATUS_LABEL_KEYS`）—— 加了新状态这里自动出现 */
  const statusOptions = USER_STATUSES.map((value) => ({
    value,
    label: t(USER_STATUS_LABEL_KEYS[value]),
  }))

  /** 团队选项按创建次序（与 /teams 一致），带团队 Logo */
  const teamOptions = sortTeamsById(teams).map((team) => ({
    value: String(team.id),
    label: team.name,
    icon: <TeamLogo logo={team.logo} className="size-3.5 text-muted-foreground" />,
  }))

  /** 冻结 / 解冻用户：冻结后无法登录（store 里也拦一道） */
  const handleToggleFreeze = async (user: OrgUser) => {
    const frozen = user.status === 'active'
    if (!(await freezeUser(user.id, frozen))) {
      toast.error(
        user.id === currentUserId
          ? t('users.cannotFreezeSelf')
          : t('users.cannotFreezeLastAdmin'),
      )
      return
    }
    toast.success(
      frozen
        ? t('users.frozenToast', { name: user.name })
        : t('users.unfrozenToast', { name: user.name }),
    )
  }

  const handleDelete = async () => {
    if (!deletingUser) return
    if (deletingUser.id === currentUserId) {
      toast.error(t('users.cannotDeleteSelf'))
      setDeletingUser(null)
      return
    }
    if (deletingUser.isSystemAdmin) {
      const superAdmins = users.filter((u) => u.isSystemAdmin)
      if (superAdmins.length <= 1) {
        toast.error(t('users.cannotDeleteLastAdmin'))
        setDeletingUser(null)
        return
      }
    }
    try {
      await deleteUser(deletingUser.id)
      toast.success(t('users.deleted', { name: deletingUser.name }))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('listState.error'))
    } finally {
      setDeletingUser(null)
    }
  }

  /* ------------------------------ 列定义 ------------------------------ */

  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- TanStack Table 官方签名惯例
  const columns = useMemo<AppColumnDef<OrgUser, any>[]>(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- TanStack Table 官方签名惯例
    const cols: AppColumnDef<OrgUser, any>[] = [
      {
        id: 'name',
        accessorKey: 'name',
        enableSorting: true,
        meta: { displayName: t('users.name') },
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('users.name')} />
        ),
        cell: ({ row }) => {
          const user = row.original
          return (
            <div className="flex items-center gap-3">
              <Avatar className="size-8">
                <AvatarFallback>{user.initials}</AvatarFallback>
              </Avatar>
              <span className="font-medium">{user.name}</span>
              {user.id === currentUserId && <Badge variant="outline">{t('users.you')}</Badge>}
            </div>
          )
        },
      },
      {
        id: 'username',
        accessorKey: 'username',
        enableSorting: true,
        meta: { displayName: t('users.username') },
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('users.username')} />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-sm text-muted-foreground">{row.original.username}</span>
        ),
      },
      {
        id: 'email',
        accessorKey: 'email',
        enableSorting: true,
        meta: { displayName: t('users.email') },
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('users.email')} />
        ),
        cell: ({ row }) => <span className="text-muted-foreground">{row.original.email}</span>,
      },
      {
        id: 'department',
        accessorFn: (user) => user.departmentName ?? '',
        enableSorting: true,
        meta: { displayName: t('departments.title') },
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('departments.title')} />
        ),
        cell: ({ row }) =>
          row.original.departmentName ? (
            <Badge variant="secondary" className="max-w-full font-normal">
              <span className="truncate">{row.original.departmentName}</span>
            </Badge>
          ) : (
            <span className="text-sm text-muted-foreground">-</span>
          ),
      },
      {
        id: 'tableau',
        accessorFn: (user) => user.tableauUsername ?? '',
        enableSorting: true,
        meta: { displayName: t('users.tableau') },
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('users.tableau')} />
        ),
        cell: ({ row }) =>
          row.original.tableauUsername ? (
            <Badge variant="secondary" className="max-w-full font-mono font-normal">
              <Link2 className="mr-1 size-3 shrink-0" />
              <span className="truncate">{row.original.tableauUsername}</span>
            </Badge>
          ) : (
            <span className="text-sm text-muted-foreground">{t('users.unbound')}</span>
          ),
      },
      {
        id: 'status',
        accessorKey: 'status',
        enableSorting: true,
        meta: { displayName: t('users.status') },
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('users.status')} />
        ),
        cell: ({ row }) => {
          const user = row.original
          return (
            <Badge
              variant={statusBadgeVariant(user.status)}
              title={user.status === 'disabled' ? t('users.frozenHint') : undefined}
            >
              {t(USER_STATUS_LABEL_KEYS[user.status])}
            </Badge>
          )
        },
      },
      {
        id: 'role',
        accessorFn: (u) => (u.isSystemAdmin ? 1 : 0),
        enableSorting: true,
        meta: { displayName: t('users.role') },
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('users.role')} />
        ),
        cell: ({ row }) =>
          row.original.isSystemAdmin ? (
            <Badge variant="default" className="gap-1">
              <ShieldCheck className="size-3" />
              {t('users.roleSuperAdmin')}
            </Badge>
          ) : (
            <span className="text-sm text-muted-foreground">{t('users.roleMember')}</span>
          ),
      },
      {
        id: 'teams',
        enableSorting: false,
        meta: { displayName: t('users.teams') },
        header: () => <span>{t('users.teams')}</span>,
        cell: ({ row }) => {
          const userTeams = membershipsOf(row.original.id)
          return (
            <div className="flex max-w-md flex-wrap gap-1">
              {userTeams.length === 0 && (
                <span className="text-sm text-muted-foreground">{t('users.noTeamsAssigned')}</span>
              )}
              {userTeams.map((row2) => (
                <Badge
                  key={row2.id}
                  variant="secondary"
                  className="max-w-full gap-1 font-normal"
                >
                  <TeamLogo logo={row2.team!.logo} className="size-3 shrink-0" />
                  <span className="truncate">
                    {t(TEAM_ROLE_LABEL_KEYS[row2.role])} · {row2.team!.name}
                  </span>
                  {row2.isDefault && (
                    <Star className="size-3 shrink-0 fill-amber-400 text-amber-400" />
                  )}
                </Badge>
              ))}
            </div>
          )
        },
      },
    ]

    if (isSuperAdmin) {
      cols.push({
        id: 'actions',
        enableSorting: false,
        enableHiding: false,
        meta: { displayName: t('dataTable.actions'), tdClassName: 'w-40' },
        header: () => <span className="sr-only">{t('dataTable.actions')}</span>,
        cell: ({ row }) => {
          const user = row.original
          return (
            <div className="flex items-center justify-end gap-0.5">
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label={t('users.edit')}
                title={t('users.edit')}
                onClick={() => {
                  setEditingUser(user)
                  setFormOpen(true)
                }}
              >
                <Pencil className="size-4" />
              </Button>
              {canResetPassword && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  aria-label={t('users.resetPassword')}
                  title={t('users.resetPassword')}
                  onClick={() => setPasswordUser(user)}
                >
                  <KeyRound className="size-4" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                className={
                  user.status === 'disabled'
                    ? 'size-8 text-rose-600 hover:text-rose-700 dark:text-rose-400'
                    : 'size-8 text-muted-foreground'
                }
                aria-label={user.status === 'disabled' ? t('users.unfreeze') : t('users.freeze')}
                title={user.status === 'disabled' ? t('users.unfreeze') : t('users.freeze')}
                onClick={() => handleToggleFreeze(user)}
              >
                {user.status === 'disabled' ? (
                  <CircleCheck className="size-4" />
                ) : (
                  <Ban className="size-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label={t('users.manageTeams')}
                title={t('users.manageTeams')}
                onClick={() => setTeamsUser(user)}
              >
                <Users className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label={t('users.bindTableau')}
                title={t('users.bindTableau')}
                data-user-bind-tableau={user.username}
                onClick={() => setBindingUser(user)}
              >
                <Link2 className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 text-muted-foreground hover:text-destructive"
                aria-label={t('users.delete')}
                title={t('users.delete')}
                onClick={() => setDeletingUser(user)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          )
        },
      })
    }

    return cols
    // membershipsOf 依赖 members/teams；currentUserId/isSuperAdmin 影响单元格与合作
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t, currentUserId, isSuperAdmin, members, teams])

  /* ------------------------------ 空态 ------------------------------ */

  /**
   * 三种空态含义不同：
   *   1. 一个用户都没有 —— 管理员说「还没有用户」，非管理员说「无权限」（真实系统 403）；
   *   2. 有用户但被筛掉 —— 给出「重置筛选」的直接出口；
   *   3. 其它情况交给 DataTable 的默认空态（理论上不会走到）。
   */
  const emptyMessage =
    users.length === 0 ? (
      <span className="text-muted-foreground">
        {isSuperAdmin ? t('users.empty') : t('users.noPermission')}
      </span>
    ) : visibleUsers.length === 0 ? (
      <div className="flex flex-col items-center gap-3 py-4 text-center">
        <SearchX className="size-6 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">{t('users.noMatch')}</span>
        <Button variant="outline" size="sm" onClick={tableState.reset} data-user-empty-reset="">
          {t('filters.clearAll')}
        </Button>
      </div>
    ) : undefined

  const dataTableProps: DataTableProps<OrgUser> = {
    columns,
    data: pagedUsers,
    // 服务端模式：分页/排序由页面（URL）控制
    pageCount,
    pagination: { pageIndex, pageSize: tableState.pagination.pageSize },
    onPaginationChange: tableState.setPagination,
    sorting,
    onSortingChange: tableState.setSorting,
    emptyMessage,
    emptyRowAttributes: {
      'data-user-empty': users.length === 0 ? 'none' : 'filtered',
    },
    getRowAttributes: (user) => ({ 'data-user-row': user.username }),
    viewOptions: { storageKey: 'users-table' },
    className: 'mt-1',
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <CardTitle>{t('users.title')}</CardTitle>
              <CardDescription>{t('users.subtitle')}</CardDescription>
            </div>
            {canCreateUser && (
              <Button
                className="shrink-0"
                onClick={() => {
                  setEditingUser(null)
                  setFormOpen(true)
                }}
              >
                <Plus />
                {t('users.newUser')}
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {!isSuperAdmin && (
            <div className="mb-4 flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300">
              <Info className="mt-0.5 size-4 shrink-0" />
              <span>{t('users.readOnlyHint')}</span>
            </div>
          )}
          <DataTable
            {...dataTableProps}
            toolbar={
              // 「一个用户都没有」时不渲染筛选 —— 没有数据可筛
              users.length > 0 ? (
                <FilterBar
                  className="w-full"
                  activeCount={tableState.activeFilterCount}
                  onReset={tableState.reset}
                  shown={visibleUsers.length}
                  total={users.length}
                >
                  <FilterSearch
                    id="user-filter-search"
                    value={q}
                    onChange={(value) => tableState.setExtraFilter('q', value)}
                    placeholder={t('users.searchPlaceholder')}
                  />
                  <FilterSelect
                    id="user-filter-status"
                    label={t('users.status')}
                    value={statusFilter}
                    onChange={(value) => tableState.setExtraFilter('status', value)}
                    options={statusOptions}
                  />
                  <FilterSelect
                    id="user-filter-team"
                    label={t('users.filterTeam')}
                    value={teamFilter}
                    onChange={(value) => tableState.setExtraFilter('team', value)}
                    options={teamOptions}
                  />
                </FilterBar>
              ) : undefined
            }
          />
        </CardContent>
      </Card>

      {/* 新建 / 编辑用户 */}
      <UserFormDialog user={editingUser ?? undefined} open={formOpen} onOpenChange={setFormOpen} />
      {/* 重置口令（管理员操作，不需要旧口令） */}
      {passwordUser && (
        <ResetPasswordDialog
          user={passwordUser}
          open
          onOpenChange={(open) => {
            if (!open) setPasswordUser(null)
          }}
        />
      )}
      {/* 用户 ↔ 团队分配 */}
      {teamsUser && (
        <UserTeamsDialog
          user={teamsUser}
          canEdit={isSuperAdmin}
          open
          onOpenChange={(open) => {
            if (!open) setTeamsUser(null)
          }}
        />
      )}
      {/* 用户 ↔ Tableau 站点用户绑定 */}
      {bindingUser && (
        <TableauBindingDialog
          key={bindingUser.id}
          user={bindingUser}
          open
          onOpenChange={(open) => {
            if (!open) setBindingUser(null)
          }}
        />
      )}
      {/* 删除确认 */}
      <Dialog
        open={deletingUser !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingUser(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('users.deleteTitle')}</DialogTitle>
            <DialogDescription>
              {t('users.deleteConfirm', { name: deletingUser?.name ?? '' })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <ActionButtons
              cancelLabel={t('common.cancel')}
              onCancel={() => setDeletingUser(null)}
              confirmLabel={t('users.delete')}
              confirmVariant="destructive"
              onConfirm={handleDelete}
            />
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
