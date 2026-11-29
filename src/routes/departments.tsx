import { useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import {
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Info,
  Pencil,
  Plus,
  ShieldCheck,
  Snowflake,
  Sun,
  Trash2,
} from 'lucide-react'

import { PageContainer } from '@/components/page-container'
import { UserFormDialog } from '@/components/org/user-dialogs'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/components/ui/sonner'
import { ListState } from '@/components/list-state'
import {
  assignUserDepartment,
  bulkUpdateDepartmentUsers,
  createDepartment,
  deleteDepartment,
  fetchDepartmentUsers,
  fetchDepartments,
  moveDepartment,
  updateDepartment,
  type DepartmentRow,
} from '@/lib/departments-api'
import {
  USER_STATUS_LABEL_KEYS,
  useOrgStore,
  type OrgUser,
} from '@/stores/org-store'

export const Route = createFileRoute('/departments')({
  component: DepartmentsPage,
})

export const DEPARTMENTS_QUERY_KEY = ['departments'] as const

/** 空选中集：作为派生 selection 的稳定哨兵，避免在 render 期间新建 Set。 */
const EMPTY_MEMBER_IDS: ReadonlySet<number> = new Set<number>()

/**
 * 部门管理页（同步自 order-center 的部门功能）。
 *
 * 左：部门树（后端按闭包表前序展平，按 depth 缩进）。右：选中部门的直属成员。
 * 写操作（建/改/移/删/分配）仅系统管理员 —— 服务端同样强制；
 * 部门管理员可只读进入，看到自己管理的部门子树，页面隐藏全部写操作。
 */
function DepartmentsPage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const users = useOrgStore((state) => state.users)
  const currentUserId = useOrgStore((state) => state.currentUserId)
  const freezeUser = useOrgStore((state) => state.freezeUser)
  const isSystemAdmin =
    users.find((user) => user.id === currentUserId)?.isSystemAdmin === true

  const deptsQuery = useQuery({ queryKey: DEPARTMENTS_QUERY_KEY, queryFn: fetchDepartments })
  const depts = useMemo(() => deptsQuery.data?.departments ?? [], [deptsQuery.data])
  const rootId = deptsQuery.data?.rootId ?? null

  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [collapsed, setCollapsed] = useState<Set<number>>(new Set())

  // 默认选中根部门；根节点被删除/过滤后回落到第一项
  const effectiveSelected = selectedId ?? rootId
  const selected = depts.find((department) => department.id === effectiveSelected) ?? null

  /**
   * 分页状态按「部门」打标：切换部门时页码自然回落到 1，不靠 effect 重置。
   * selection / bulk 状态按「部门 + 页码」打标：换页/换部门时自然失效，避免
   * `setState in effect` 的级联 render，也不会把上一页选中的人带到下一页。
   */
  const [pageState, setPageState] = useState<{ departmentId: number | null; page: number }>({
    departmentId: null,
    page: 1,
  })
  const memberPage = pageState.departmentId === effectiveSelected ? pageState.page : 1
  const setMemberPage = (updater: number | ((prev: number) => number)) => {
    const next = typeof updater === 'function' ? updater(memberPage) : updater
    setPageState({ departmentId: effectiveSelected, page: Math.max(1, next) })
  }
  const usersQuery = useQuery({
    queryKey: ['department-users', effectiveSelected, memberPage],
    queryFn: () => fetchDepartmentUsers(effectiveSelected as number, memberPage, 10),
    enabled: effectiveSelected != null,
  })
  const members = usersQuery.data?.users ?? []
  const memberTotal = usersQuery.data?.total ?? 0
  const memberCols = isSystemAdmin ? 6 : 4

  const memberViewKey = `${effectiveSelected ?? 'none'}:${memberPage}`
  const [selectionState, setSelectionState] = useState<{
    key: string
    ids: ReadonlySet<number>
  }>({ key: '', ids: EMPTY_MEMBER_IDS })
  const selectedMemberIds =
    selectionState.key === memberViewKey ? selectionState.ids : EMPTY_MEMBER_IDS
  const updateSelected = (
    updater:
      | ReadonlySet<number>
      | ((previous: ReadonlySet<number>) => ReadonlySet<number>),
  ) => {
    setSelectionState((previous) => {
      const base = previous.key === memberViewKey ? previous.ids : EMPTY_MEMBER_IDS
      return {
        key: memberViewKey,
        ids: typeof updater === 'function' ? updater(base) : updater,
      }
    })
  }
  const [bulkState, setBulkState] = useState<{ key: string; value: string }>({
    key: '',
    value: '',
  })
  const bulkStatus = bulkState.key === memberViewKey ? bulkState.value : ''
  const setBulkStatus = (value: string) => setBulkState({ key: memberViewKey, value })

  const [bulkDeptOpen, setBulkDeptOpen] = useState(false)
  const [addUsersOpen, setAddUsersOpen] = useState(false)

  const toggleMember = (id: number) => {
    updateSelected((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }
  const allPageSelected =
    members.length > 0 && members.every((member) => selectedMemberIds.has(member.id))

  const bulkMutation = useMutation({
    mutationFn: bulkUpdateDepartmentUsers,
    onSuccess: (res) => {
      invalidateAll()
      updateSelected(new Set())
      setBulkStatus('')
      toast.success(t('departments.bulkUpdated', { count: res.updated }))
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : t('listState.error')),
  })

  const runBulk = (payload: {
    action: 'status' | 'freeze' | 'department'
    status?: 'active' | 'disabled'
    departmentId?: number
  }) => {
    if (selectedMemberIds.size === 0) return
    bulkMutation.mutate({ userIds: [...selectedMemberIds], ...payload })
  }

  const [editingMember, setEditingMember] = useState<OrgUser | null>(null)

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: DEPARTMENTS_QUERY_KEY })
    void queryClient.invalidateQueries({ queryKey: ['department-users'] })
    // 用户页的部门列 / 用户表单的部门下拉也要刷新
    void useOrgStore.getState().load()
  }

  const toggleStatus = useMutation({
    mutationFn: async (member: OrgUser) => {
      const frozen = member.status === 'active'
      const ok = await freezeUser(member.id, frozen)
      if (!ok) throw new Error(frozen ? t('users.cannotFreezeLastAdmin') : t('listState.error'))
      return frozen
    },
    onSuccess: (frozen, member) => {
      invalidateAll()
      toast.success(
        frozen
          ? t('users.frozenToast', { name: member.name })
          : t('users.unfrozenToast', { name: member.name }),
      )
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : t('listState.error')),
  })

  // 隐藏被折叠父节点的所有后代（用 parentId 关系算后代，不依赖 path）
  const visibleDepts = useMemo(() => {
    const hidden = new Set<number>()
    for (const id of collapsed) {
      for (const childId of descendantIdsOf(id, depts)) hidden.add(childId)
    }
    return depts.filter((department) => !hidden.has(department.id))
  }, [depts, collapsed])

  // ---- 弹窗状态 ----
  const [createParent, setCreateParent] = useState<number | null | undefined>(undefined)
  const [editing, setEditing] = useState<DepartmentRow | null>(null)
  const [deleting, setDeleting] = useState<DepartmentRow | null>(null)

  const createMutation = useMutation({
    mutationFn: (value: {
      parentId: number | null
      code: string
      name: string
      description?: string
      adminUserId?: number | null
    }) => createDepartment(value),
    onSuccess: () => {
      invalidateAll()
      toast.success(t('departments.created'))
      setCreateParent(undefined)
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : t('departments.nameRequired')),
  })

  const renameMutation = useMutation({
    mutationFn: async (value: {
      id: number
      name: string
      description?: string
      parentId?: number | null
      originalParentId?: number | null
      adminUserId?: number | null
    }) => {
      // 编辑弹窗里改了「上级部门」→ 先移动（闭包表重写），再保存名称/描述/部门管理员
      if (value.parentId != null && value.parentId !== value.originalParentId) {
        await moveDepartment(value.id, value.parentId)
      }
      return updateDepartment(value.id, {
        name: value.name,
        description: value.description,
        adminUserId: value.adminUserId,
      })
    },
    onSuccess: () => {
      invalidateAll()
      toast.success(t('departments.updated'))
      setEditing(null)
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : t('departments.updated')),
  })

  const statusMutation = useMutation({
    mutationFn: (value: { id: number; status: 'active' | 'disabled' }) =>
      updateDepartment(value.id, { status: value.status }),
    onSuccess: () => {
      invalidateAll()
      toast.success(t('departments.updated'))
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : t('departments.updated')),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteDepartment(id),
    onSuccess: () => {
      invalidateAll()
      toast.success(t('departments.deleted'))
      setDeleting(null)
      setSelectedId(null)
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : t('departments.deleteBlocked')),
  })

  const toggleCollapse = (id: number) => {
    setCollapsed((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <PageContainer>
      {!isSystemAdmin && (
        <div className="flex items-start gap-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-800 dark:border-blue-500/40 dark:bg-blue-500/10 dark:text-blue-300">
          <Info className="mt-0.5 size-4 shrink-0" />
          <span>{t('departments.readOnlyHint')}</span>
        </div>
      )}

      {/* 移动端：部门树收起为下拉筛选器（桌面端仍显示左侧完整树） */}
      <div className="flex items-center gap-2 lg:hidden">
        <Select
          value={effectiveSelected != null ? String(effectiveSelected) : ''}
          onValueChange={(value) => setSelectedId(Number(value))}
        >
          <SelectTrigger className="w-full" aria-label={t('departments.selectDepartment')}>
            <SelectValue placeholder={t('departments.selectDepartment')}>
              {selected
                ? `${selected.name}（${selected.code}）${t('departments.memberCount', { count: selected.memberCount })}`
                : undefined}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {depts.map((department) => (
              <SelectItem key={department.id} value={String(department.id)}>
                {`${'　'.repeat(department.depth)}${department.name}（${department.code}）${t('departments.memberCount', { count: department.memberCount })}`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {isSystemAdmin && (
          <Button
            size="sm"
            variant="outline"
            className="shrink-0"
            onClick={() => setCreateParent(effectiveSelected ?? rootId)}
          >
            <Plus className="size-4" />
            {t('departments.new')}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_1fr]">
        <Card className="hidden lg:block">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-[5px]">
            <CardTitle className="text-base">
              {t('departments.tree')}
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                {depts.length} 个
              </span>
            </CardTitle>
            {isSystemAdmin && (
              <Button size="sm" variant="outline" onClick={() => setCreateParent(effectiveSelected ?? rootId)}>
                <Plus className="size-4" />
                {t('departments.new')}
              </Button>
            )}
          </CardHeader>
          <CardContent>
            <ListState
              status={deptsQuery.status}
              isEmpty={depts.length === 0}
              emptyMessage={t('departments.empty')}
              errorTitle={t('departments.loadFailed')}
              errorHint={deptsQuery.error instanceof Error ? deptsQuery.error.message : undefined}
              onRetry={() => void deptsQuery.refetch()}
            >
              <ul className="space-y-0.5">
                {visibleDepts.map((department) => {
                  const hasChildren = depts.some((item) => item.parentId === department.id)
                  const isCollapsed = collapsed.has(department.id)
                  const isSelected = department.id === effectiveSelected
                  return (
                    <li key={department.id}>
                      <div
                        className={`group flex items-center gap-1 rounded-md px-1 py-1 text-sm ${
                          isSelected ? 'bg-muted font-medium' : 'hover:bg-muted/60'
                        }`}
                        style={{ paddingLeft: `${department.depth * 14 + 4}px` }}
                      >
                        {department.isRoot ? (
                          /* 根部门（总部）左侧不显示折叠箭头；留同宽占位保持缩进对齐 */
                          <span className="size-5 shrink-0" />
                        ) : (
                          <button
                            type="button"
                            className="flex size-5 items-center justify-center rounded hover:bg-accent"
                            onClick={() =>
                              hasChildren ? toggleCollapse(department.id) : setSelectedId(department.id)
                            }
                            aria-label={hasChildren ? '展开/折叠' : '选择'}
                          >
                            {hasChildren ? (
                              isCollapsed ? (
                                <ChevronRight className="size-4" />
                              ) : (
                                <ChevronDown className="size-4" />
                              )
                            ) : (
                              <span className="size-1.5 rounded-full bg-muted-foreground/40" />
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          className={`min-w-0 flex-1 truncate text-left ${
                            department.adminUserId != null ? 'text-blue-700 dark:text-blue-400' : ''
                          }`}
                          onClick={() => setSelectedId(department.id)}
                          title={department.name}
                        >
                          {department.name}
                          {department.adminUserId != null && (
                            <span
                              className="ml-1 inline-flex shrink-0 text-blue-600 dark:text-blue-400"
                              title={t('departments.adminLabel')}
                              role="img"
                              aria-label={t('departments.adminLabel')}
                            >
                              <ShieldCheck className="size-3.5" />
                            </span>
                          )}
                        </button>
                        {department.status === 'disabled' && (
                          <Badge variant="outline" className="shrink-0">
                            {t('departments.disabled')}
                          </Badge>
                        )}
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {t('departments.memberCount', { count: department.memberCount })}
                        </span>
                        {isSystemAdmin && (
                          <span className="hidden h-5 shrink-0 items-center gap-0.5 group-hover:flex">
                            <Button
                              size="icon"
                              variant="ghost"
                              className="size-5"
                              title={t('departments.newChild')}
                              onClick={() => setCreateParent(department.id)}
                            >
                              <Plus className="size-3.5" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="size-5"
                              title={t('departments.edit')}
                              onClick={() => setEditing(department)}
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                            {!department.isRoot && (
                              <Button
                                size="icon"
                                variant="ghost"
                                className="size-5 text-destructive"
                                title={t('departments.delete')}
                                onClick={() => setDeleting(department)}
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            )}
                          </span>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </ListState>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-base">
              {selected ? selected.name : t('departments.members')}
              {selected && (
                <span className="ml-2 font-mono text-xs font-normal text-muted-foreground">
                  {selected.code}
                </span>
              )}
              {selected?.adminName && (
                <span className="ml-2 text-xs font-normal text-muted-foreground">
                  {t('departments.adminLabel')}：{selected.adminName}
                </span>
              )}
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                {t('departments.memberCount', { count: memberTotal })}
              </span>
            </CardTitle>
            {isSystemAdmin && selected && (
              <Button size="sm" variant="outline" onClick={() => setAddUsersOpen(true)}>
                <Plus className="size-4" /> {t('departments.addUser')}
              </Button>
            )}
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex items-start gap-2 rounded-md bg-muted/50 p-3 text-xs text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0" />
              <span>{t('departments.infoBody')}</span>
            </div>
            {isSystemAdmin && selectedMemberIds.size > 0 && (
              <div className="mb-3 flex flex-wrap items-center gap-2 rounded-md border bg-muted/40 px-2 py-1.5 text-sm">
                <span className="font-medium">{t('departments.selectedCount', { count: selectedMemberIds.size })}</span>
                <Select value={bulkStatus} onValueChange={setBulkStatus}>
                  <SelectTrigger className="w-[10rem]"><SelectValue placeholder={t('departments.bulkStatus')} /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="freeze">{t('departments.bulkFreeze')}</SelectItem>
                    <SelectItem value="unfreeze">{t('departments.bulkUnfreeze')}</SelectItem>
                  </SelectContent>
                </Select>
                <Button size="sm" disabled={!bulkStatus} onClick={() => {
                  if (bulkStatus === 'freeze') runBulk({ action: 'freeze' })
                  else if (bulkStatus === 'unfreeze') runBulk({ action: 'status', status: 'active' })
                }}>{t('departments.bulkApply')}</Button>
                <Button size="sm" variant="outline" onClick={() => setBulkDeptOpen(true)}>{t('departments.bulkMoveButton')}</Button>
                <Button size="sm" variant="ghost" onClick={() => { updateSelected(new Set()); setBulkStatus('') }}>{t('departments.clearSelection')}</Button>
              </div>
            )}
            <Table>
              <TableHeader>
                <TableRow>
                  {isSystemAdmin && <TableHead className="w-10"><Checkbox checked={allPageSelected} onCheckedChange={() => {
                    if (allPageSelected) updateSelected(new Set())
                    else updateSelected(new Set(members.map((member) => member.id)))
                  }} /></TableHead>}
                  <TableHead>{t('users.username')}</TableHead>
                  <TableHead>{t('users.name')}</TableHead>
                  <TableHead>{t('users.status')}</TableHead>
                  <TableHead>{t('departments.assignUser')}</TableHead>
                  {isSystemAdmin && <TableHead className="w-28 text-right">{t('dataTable.actions')}</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {effectiveSelected == null ? (
                  <TableRow>
                    <TableCell
                      colSpan={memberCols}
                      className="py-8 text-center text-sm text-muted-foreground"
                    >
                      {t('departments.empty')}
                    </TableCell>
                  </TableRow>
                ) : usersQuery.isPending ? (
                  <TableRow>
                    <TableCell colSpan={memberCols} className="py-8">
                      <ListState status="pending" loadingClassName="py-4" />
                    </TableCell>
                  </TableRow>
                ) : usersQuery.isError ? (
                  <TableRow>
                    <TableCell colSpan={memberCols} className="py-8">
                      <ListState
                        status="error"
                        errorTitle={t('departments.loadFailed')}
                        errorHint={
                          usersQuery.error instanceof Error ? usersQuery.error.message : undefined
                        }
                        onRetry={() => void usersQuery.refetch()}
                        loadingClassName="py-4"
                      />
                    </TableCell>
                  </TableRow>
                ) : members.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={memberCols}
                      className="py-8 text-center text-sm text-muted-foreground"
                    >
                      {t('departments.noMembers')}
                    </TableCell>
                  </TableRow>
                ) : (
                  members.map((member) => (
                    <TableRow key={member.id}>
                      {isSystemAdmin && <TableCell><Checkbox checked={selectedMemberIds.has(member.id)} onCheckedChange={() => toggleMember(member.id)} /></TableCell>}
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          {selected?.adminUserId === member.id && (
                            <span className="shrink-0 text-blue-600 dark:text-blue-400" title={t('departments.adminLabel')} role="img" aria-label={t('departments.adminLabel')}>
                              <ShieldCheck className="size-4" />
                            </span>
                          )}
                          <span className="block max-w-[14rem] truncate font-mono text-sm text-muted-foreground">
                            {member.username}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="block max-w-[14rem] truncate">{member.name}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={member.status === 'active' ? 'default' : 'outline'}>
                          {t(USER_STATUS_LABEL_KEYS[member.status])}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {isSystemAdmin ? (
                          <AssignDeptSelect
                            userId={member.id}
                            currentDeptId={member.departmentId ?? selected?.id ?? null}
                            depts={depts}
                            disabled={selected?.adminUserId === member.id}
                            onAssigned={invalidateAll}
                          />
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      {isSystemAdmin && (
                      <TableCell>
                        <div className="flex items-center justify-end gap-0.5">
                            <Button
                              size="icon"
                              variant="ghost"
                              className="size-7"
                              title={member.status === 'active' ? t('users.freeze') : t('users.unfreeze')}
                              aria-label={
                                member.status === 'active' ? t('users.freeze') : t('users.unfreeze')
                              }
                              disabled={toggleStatus.isPending}
                              onClick={() => toggleStatus.mutate(member)}
                            >
                              {member.status === 'active' ? (
                                <Snowflake className="size-4" />
                              ) : (
                                <Sun className="size-4" />
                              )}
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="size-7"
                              title={t('users.edit')}
                              aria-label={t('users.edit')}
                              onClick={() => setEditingMember(member)}
                            >
                              <Pencil className="size-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="size-7"
                              title={t('users.viewInUsers')}
                              aria-label={t('users.viewInUsers')}
                              onClick={() => window.location.assign(`/users?user=${member.id}`)}
                            >
                              <ExternalLink className="size-4" />
                            </Button>
                        </div>
                      </TableCell>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
              <span>{t('departments.totalMembers', { count: memberTotal })}</span>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" disabled={memberPage <= 1} onClick={() => setMemberPage((p) => p - 1)}>{t('common.previous', '上一页')}</Button>
                <span>{memberPage} / {Math.max(1, Math.ceil(memberTotal / 10))}</span>
                <Button size="sm" variant="outline" disabled={memberPage >= Math.ceil(memberTotal / 10)} onClick={() => setMemberPage((p) => p + 1)}>{t('common.next', '下一页')}</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 新建部门 */}
      <DepartmentFormDialog
        open={createParent !== undefined}
        title={t('departments.new')}
        mode="create"
        initialCode=""
        initialName=""
        parentId={createParent ?? null}
        parentOptions={depts}
        adminUserId={null}
        adminOptions={users}
        onClose={() => setCreateParent(undefined)}
        onSubmit={(value) => createMutation.mutate({ ...value, parentId: value.parentId ?? createParent ?? null })}
        submitting={createMutation.isPending}
        submitLabel={t('common.create')}
      />

      {/* 编辑部门 */}
      <DepartmentFormDialog
        open={editing != null}
        title={t('departments.editTitle')}
        mode="edit"
        initialCode={editing?.code ?? ''}
        initialName={editing?.name ?? ''}
        initialDescription={editing?.description ?? ''}
        parentId={editing?.parentId ?? null}
        parentOptions={
          editing
            ? depts.filter(
                (department) =>
                  department.id !== editing.id && !descendantIdsOf(editing.id, depts).has(department.id),
              )
            : []
        }
        adminUserId={editing?.adminUserId ?? null}
        adminOptions={users}
        onClose={() => setEditing(null)}
        onSubmit={(value) =>
          editing &&
          renameMutation.mutate({
            id: editing.id,
            name: value.name,
            description: value.description,
            parentId: value.parentId,
            originalParentId: editing.parentId,
            adminUserId: value.adminUserId,
          })
        }
        submitting={renameMutation.isPending}
        submitLabel={t('common.save')}
        extra={
          editing && !editing.isRoot ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                statusMutation.mutate({
                  id: editing.id,
                  status: editing.status === 'active' ? 'disabled' : 'active',
                })
                setEditing(null)
              }}
            >
              {editing.status === 'active' ? t('departments.disable') : t('departments.enable')}
            </Button>
          ) : null
        }
      />

      {/* 删除 */}
      <Dialog open={deleting != null} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('departments.deleteTitle')}</DialogTitle>
            <DialogDescription>
              {t('departments.deleteConfirm', { name: deleting?.name ?? '' })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>
              {t('common.cancel')}
            </Button>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => deleting && deleteMutation.mutate(deleting.id)}
            >
              {t('departments.delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 部门成员行内「编辑」：复用用户页的同一表单 */}
      {bulkDeptOpen && (
        <BulkMoveDialog
          open
          depts={depts}
          count={selectedMemberIds.size}
          onClose={() => setBulkDeptOpen(false)}
          onConfirm={(departmentId) => {
            runBulk({ action: 'department', departmentId })
            setBulkDeptOpen(false)
          }}
        />
      )}

      {addUsersOpen && selected && (
        <AddUsersDialog
          open
          users={users}
          existingIds={
            new Set(
              users
                .filter((user) => user.departmentId === selected.id)
                .map((user) => user.id)
                .concat(selected.adminUserId != null ? [selected.adminUserId] : []),
            )
          }
          departmentId={selected.id}
          onClose={() => setAddUsersOpen(false)}
          onAdded={() => {
            invalidateAll()
            setAddUsersOpen(false)
          }}
        />
      )}

      <UserFormDialog
        user={editingMember ?? undefined}
        open={editingMember != null}
        onOpenChange={(open) => {
          if (!open) {
            setEditingMember(null)
            invalidateAll()
          }
        }}
      />
    </PageContainer>
  )
}

/** 批量更换部门弹窗。 */
function BulkMoveDialog(props: {
  open: boolean
  depts: DepartmentRow[]
  count: number
  onClose: () => void
  onConfirm: (departmentId: number) => void
}) {
  const { t } = useTranslation()
  const [deptId, setDeptId] = useState('')
  return (
    <Dialog open={props.open} onOpenChange={(o) => !o && props.onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('departments.bulkMove')}</DialogTitle>
          <DialogDescription>{t('departments.bulkMoveHint', { count: props.count })}</DialogDescription>
        </DialogHeader>
        <Select value={deptId} onValueChange={setDeptId}>
          <SelectTrigger className="w-full"><SelectValue placeholder={t('departments.selectDepartment')} /></SelectTrigger>
          <SelectContent>
            {props.depts.map((d) => (
              <SelectItem key={d.id} value={String(d.id)}>
                {`${'　'.repeat(d.depth)}${d.name}（${d.code}）`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <DialogFooter>
          <Button variant="outline" onClick={props.onClose}>{t('common.cancel')}</Button>
          <Button disabled={!deptId} onClick={() => props.onConfirm(Number(deptId))}>{t('departments.bulkMoveConfirm')}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function AddUsersDialog(props: {
  open: boolean
  users: OrgUser[]
  existingIds: Set<number>
  departmentId: number | null
  onClose: () => void
  onAdded: () => void
}) {
  const { t } = useTranslation()
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [submitting, setSubmitting] = useState(false)
  const candidates = props.users.filter(
    (u) => !props.existingIds.has(u.id) && (q.trim() === '' || u.name.includes(q.trim()) || u.username.includes(q.trim())),
  )
  const submit = async () => {
    if (!props.departmentId) return
    setSubmitting(true)
    try {
      for (const id of selected) await assignUserDepartment(id, props.departmentId)
      toast.success(t('departments.usersAdded', { count: selected.size }))
      props.onAdded()
      props.onClose()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('listState.error'))
    } finally {
      setSubmitting(false)
    }
  }
  return (
    <Dialog open={props.open} onOpenChange={(o) => !o && props.onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('departments.addUserTitle')}</DialogTitle>
          <DialogDescription>{t('departments.addUserHint')}</DialogDescription>
        </DialogHeader>
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('departments.addUserSearch')} />
        <div className="max-h-64 space-y-1 overflow-y-auto rounded-md border p-2">
          {candidates.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">{t('departments.addUserEmpty')}</p>
          ) : candidates.map((u) => (
            <label key={u.id} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-muted/60">
              <Checkbox checked={selected.has(u.id)} onCheckedChange={() => setSelected((prev) => {
                const next = new Set(prev)
                if (next.has(u.id)) next.delete(u.id)
                else next.add(u.id)
                return next
              })} />
              <span className="flex-1 truncate">{u.name}<span className="ml-1 font-mono text-xs text-muted-foreground">{u.username}</span></span>
            </label>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={props.onClose}>{t('common.cancel')}</Button>
          <Button disabled={submitting || selected.size === 0 || props.departmentId == null} onClick={() => void submit()}>
            {t('departments.addUserConfirm', { count: selected.size })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** 部门表单弹窗：新建支持上级部门/管理员，编辑时编码只读。 */
function DepartmentFormDialog(props: {
  open: boolean
  title: string
  mode: 'create' | 'edit'
  initialCode: string
  initialName: string
  initialDescription?: string
  /** 编辑时的当前上级（根为 null） */
  parentId?: number | null
  /** 可选的上级部门（已排除自己与自己的子孙） */
  parentOptions?: DepartmentRow[]
  /** 编辑时的当前部门管理员（core.users.id） */
  adminUserId?: number | null
  /** 可选的部门管理员账号 */
  adminOptions?: OrgUser[]
  onClose: () => void
  onSubmit: (value: {
    code: string
    name: string
    description?: string
    parentId?: number | null
    adminUserId?: number | null
  }) => void
  submitting: boolean
  submitLabel: string
  extra?: React.ReactNode
}) {
  const { t } = useTranslation()
  const [code, setCode] = useState(props.initialCode)
  const [name, setName] = useState(props.initialName)
  const [description, setDescription] = useState(props.initialDescription ?? '')
  const [parentId, setParentId] = useState<string>(
    props.parentId != null ? String(props.parentId) : '',
  )
  const [adminUserId, setAdminUserId] = useState<string>(
    props.adminUserId != null ? String(props.adminUserId) : '',
  )

  // 打开时同步初始值（编辑会换对象）
  const [syncedFrom, setSyncedFrom] = useState<string | null>(null)
  const syncKey = props.open ? `${props.mode}:${props.initialCode}:${props.initialName}:${props.initialDescription ?? ''}:${props.parentId ?? ''}:${props.adminUserId ?? ''}` : null
  if (syncedFrom !== syncKey) {
    setSyncedFrom(syncKey)
    if (props.open) {
      setCode(props.initialCode)
      setName(props.initialName)
      setDescription(props.initialDescription ?? '')
      setParentId(props.parentId != null ? String(props.parentId) : '')
      setAdminUserId(props.adminUserId != null ? String(props.adminUserId) : '')
    }
  }

  const submit = () => {
    if (!code.trim() || !name.trim()) return
    props.onSubmit({
      code: code.trim(),
      name: name.trim(),
      description: description.trim() || undefined,
      parentId: parentId ? Number(parentId) : undefined,
      adminUserId: adminUserId ? Number(adminUserId) : null,
    })
  }

  return (
    <Dialog open={props.open} onOpenChange={(open) => !open && props.onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{props.title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="text-xs font-semibold tracking-wide text-muted-foreground">
            {t('departments.sectionBasic')}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="department-code">{t('departments.codeLabel')}</Label>
            <Input
              id="department-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder={t('departments.codePlaceholder')}
              disabled={props.mode === 'edit'}
              autoFocus={props.mode === 'create'}
              className="font-mono"
              onKeyDown={(event) => {
                if (event.key === 'Enter') submit()
              }}
            />
            {props.mode === 'edit' && (
              <p className="text-xs text-muted-foreground">{t('departments.codeLocked')}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="department-name">{t('departments.nameLabel')}</Label>
            <Input
              id="department-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={t('departments.namePlaceholder')}
              autoFocus={props.mode === 'edit'}
              onKeyDown={(event) => {
                if (event.key === 'Enter') submit()
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="department-description">{t('departments.descriptionLabel')}</Label>
            <Textarea
              id="department-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder={t('departments.descriptionPlaceholder')}
              rows={2}
            />
          </div>
          <>
              <div className="border-t pt-3 text-xs font-semibold tracking-wide text-muted-foreground">
                {t('departments.sectionHierarchy')}
              </div>
              <div className="space-y-1.5">
                <Label>{t('departments.parentLabel')}</Label>
                {props.parentId == null ? (
                  <p className="text-xs text-muted-foreground">{t('departments.parentRootHint')}</p>
                ) : (
                  <Select value={parentId} onValueChange={setParentId}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t('departments.parentPlaceholder')} />
                    </SelectTrigger>
                    <SelectContent>
                      {(props.parentOptions ?? []).map((department) => (
                        <SelectItem key={department.id} value={String(department.id)}>
                          {`${'　'.repeat(department.depth)}${department.name}（${department.code}）`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                {props.parentId != null && (
                  <p className="text-xs text-muted-foreground">{t('departments.parentHint')}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label>{t('departments.adminLabel')}</Label>
                <Select
                  value={adminUserId || '__none__'}
                  onValueChange={(value) => setAdminUserId(value === '__none__' ? '' : value)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={t('departments.adminPlaceholder')}>
                      {(() => {
                        if (!adminUserId) return t('departments.adminNone')
                        const user = (props.adminOptions ?? []).find(
                          (item) => String(item.id) === adminUserId,
                        )
                        return user ? `${user.name}（${user.username}）` : undefined
                      })()}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">{t('departments.adminNone')}</SelectItem>
                    {(props.adminOptions ?? []).map((user) => (
                      <SelectItem key={user.id} value={String(user.id)}>
                        {user.name}（{user.username}）
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">{t('departments.adminHint')}</p>
              </div>
          </>
        </div>
        <DialogFooter>
          {props.extra}
          <Button variant="outline" onClick={props.onClose}>
            {t('common.cancel')}
          </Button>
          <Button
            disabled={props.submitting || !code.trim() || !name.trim()}
            onClick={submit}
          >
            {props.submitLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** 成员行的「所属部门」下拉：直接分配 */
function AssignDeptSelect(props: {
  userId: number
  currentDeptId: number | null
  depts: DepartmentRow[]
  disabled?: boolean
  onAssigned: () => void
}) {
  const { t } = useTranslation()
  const mutation = useMutation({
    mutationFn: (departmentId: number) => assignUserDepartment(props.userId, departmentId),
    onSuccess: () => props.onAssigned(),
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : t('listState.error')),
  })
  const current = props.depts.find((department) => department.id === props.currentDeptId)
  return (
    <Select
      value={String(props.currentDeptId ?? '')}
      onValueChange={(value) => mutation.mutate(Number(value))}
      disabled={props.disabled || mutation.isPending}
    >
      <SelectTrigger className="w-[5.5rem]" aria-label={t('departments.assignUser')}>
        <SelectValue placeholder={t('departments.selectDepartment')}>
          {current?.name ?? undefined}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {props.depts
          .filter(
            (department) =>
              department.status === 'active' || department.id === props.currentDeptId,
          )
          .map((department) => (
            <SelectItem key={department.id} value={String(department.id)}>
              {`${'　'.repeat(department.depth)}${department.name}`}
            </SelectItem>
          ))}
      </SelectContent>
    </Select>
  )
}

/** 某部门的全部后代 id（用 parentId 关系遍历，不依赖 path；防环用 visited） */
function descendantIdsOf(rootId: number, depts: DepartmentRow[]): Set<number> {
  const children = new Map<number, DepartmentRow[]>()
  for (const department of depts) {
    if (department.parentId != null) {
      const list = children.get(department.parentId) ?? []
      list.push(department)
      children.set(department.parentId, list)
    }
  }
  const out = new Set<number>()
  const stack = [rootId]
  while (stack.length > 0) {
    const id = stack.pop() as number
    for (const child of children.get(id) ?? []) {
      if (!out.has(child.id)) {
        out.add(child.id)
        stack.push(child.id)
      }
    }
  }
  return out
}
