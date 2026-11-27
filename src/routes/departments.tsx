import { useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import {
  ChevronDown,
  ChevronRight,
  Info,
  Pencil,
  Plus,
  Snowflake,
  Sun,
  Trash2,
} from 'lucide-react'

import { PageContainer } from '@/components/page-container'
import { UserFormDialog } from '@/components/org/user-dialogs'
import { Badge } from '@/components/ui/badge'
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

const MEMBER_COLS = 5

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

  const usersQuery = useQuery({
    queryKey: ['department-users', effectiveSelected],
    queryFn: () => fetchDepartmentUsers(effectiveSelected as number),
    enabled: effectiveSelected != null,
  })
  const members = usersQuery.data?.users ?? []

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
    mutationFn: (value: { parentId: number | null; code: string; name: string; description?: string }) =>
      createDepartment(value),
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
            onClick={() => setCreateParent(rootId)}
          >
            <Plus className="size-4" />
            {t('departments.new')}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
        <Card className="hidden lg:block">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-base">
              {t('departments.tree')}
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                {depts.length} 个
              </span>
            </CardTitle>
            {isSystemAdmin && (
              <Button size="sm" variant="outline" onClick={() => setCreateParent(rootId)}>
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
                          <span className="ml-1.5 font-mono text-[11px] text-muted-foreground">
                            {department.code}
                          </span>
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
                          <span className="hidden shrink-0 items-center gap-0.5 group-hover:flex">
                            <Button
                              size="icon"
                              variant="ghost"
                              className="size-6"
                              title={t('departments.newChild')}
                              onClick={() => setCreateParent(department.id)}
                            >
                              <Plus className="size-3.5" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="size-6"
                              title={t('departments.edit')}
                              onClick={() => setEditing(department)}
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                            {!department.isRoot && (
                              <Button
                                size="icon"
                                variant="ghost"
                                className="size-6 text-destructive"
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
                {t('departments.memberCount', { count: members.length })}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex items-start gap-2 rounded-md bg-muted/50 p-3 text-xs text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0" />
              <span>{t('departments.infoBody')}</span>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('users.username')}</TableHead>
                  <TableHead>{t('users.name')}</TableHead>
                  <TableHead>{t('users.status')}</TableHead>
                  <TableHead>{t('departments.assignUser')}</TableHead>
                  <TableHead className="w-28 text-right">{t('dataTable.actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {effectiveSelected == null ? (
                  <TableRow>
                    <TableCell
                      colSpan={MEMBER_COLS}
                      className="py-8 text-center text-sm text-muted-foreground"
                    >
                      {t('departments.empty')}
                    </TableCell>
                  </TableRow>
                ) : usersQuery.isPending ? (
                  <TableRow>
                    <TableCell colSpan={MEMBER_COLS} className="py-8">
                      <ListState status="pending" loadingClassName="py-4" />
                    </TableCell>
                  </TableRow>
                ) : usersQuery.isError ? (
                  <TableRow>
                    <TableCell colSpan={MEMBER_COLS} className="py-8">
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
                      colSpan={MEMBER_COLS}
                      className="py-8 text-center text-sm text-muted-foreground"
                    >
                      {t('departments.noMembers')}
                    </TableCell>
                  </TableRow>
                ) : (
                  members.map((member) => (
                    <TableRow key={member.id}>
                      <TableCell>
                        <span className="block max-w-[14rem] truncate font-mono text-sm text-muted-foreground">
                          {member.username}
                        </span>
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
                            currentDeptId={selected?.id ?? null}
                            depts={depts}
                            onAssigned={invalidateAll}
                          />
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      <TableCell>
                        {isSystemAdmin && (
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
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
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
        onClose={() => setCreateParent(undefined)}
        onSubmit={(value) => createMutation.mutate({ ...value, parentId: createParent ?? null })}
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

/** 部门表单弹窗（新建：编码+名称+描述；编辑：编码只读、名称+描述+上级+管理员） */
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
          {props.mode === 'edit' && (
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
          )}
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
      disabled={mutation.isPending}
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
