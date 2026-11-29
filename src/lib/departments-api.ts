import { api } from '@/lib/api-client'
import type { OrgUser } from '@/stores/org-store'

/** 部门（同步自 order-center 的 department 功能，接口默认由 src/lib/mock-api.ts 模拟，真实实现见 examples/server/src/routes/departments.ts） */
export interface DepartmentRow {
  id: number
  /** 直接父部门（由闭包表 depth=1 推导）；根为 null */
  parentId: number | null
  /** 部门编码（全局唯一、建后不可改） */
  code: string
  name: string
  description: string
  /** 树深度（根=0），后端按闭包表推导，供前端缩进 */
  depth: number
  sortOrder: number
  status: 'active' | 'disabled'
  isRoot: boolean
  /** 直属成员数 */
  memberCount: number
  /** 部门管理员（core.users.id）；null = 未指定 */
  adminUserId: number | null
  /** 部门管理员展示名 */
  adminName: string | null
}

export interface DepartmentListResult {
  departments: DepartmentRow[]
  /** 根部门（总部）id */
  rootId: number | null
  /** 默认归属部门 id（= 未分配 NA） */
  unassignedId: number | null
}

export interface DepartmentResult {
  department: DepartmentRow
}

export interface DepartmentUser extends OrgUser {
  /** 是否该部门的部门管理员（列表置顶并显示图标） */
  isAdmin?: boolean
}

export interface DepartmentUsersResult {
  users: DepartmentUser[]
  total: number
  page: number
  page_size: number
}

export function fetchDepartments(): Promise<DepartmentListResult> {
  return api.get<DepartmentListResult>('/api/departments')
}

export function createDepartment(payload: {
  parentId?: number | null
  code: string
  name: string
  description?: string
  adminUserId?: number | null
}): Promise<DepartmentResult> {
  return api.post<DepartmentResult>('/api/departments', payload)
}

export function updateDepartment(
  id: number,
  payload: {
    name?: string
    description?: string
    status?: 'active' | 'disabled'
    adminUserId?: number | null
  },
): Promise<DepartmentResult> {
  return api.patch<DepartmentResult>(`/api/departments/${id}`, payload)
}

export function moveDepartment(id: number, parentId: number): Promise<DepartmentResult> {
  return api.post<DepartmentResult>(`/api/departments/${id}/move`, { parentId })
}

export function deleteDepartment(id: number): Promise<void> {
  return api.delete<void>(`/api/departments/${id}`)
}

export function fetchDepartmentUsers(
  id: number,
  page = 1,
  pageSize = 10,
): Promise<DepartmentUsersResult> {
  return api.get<DepartmentUsersResult>(
    `/api/departments/${id}/users?page=${page}&pageSize=${pageSize}`,
  )
}

/** 批量操作用户：action = status（status=active/disabled）| freeze | department（departmentId） */
export function bulkUpdateDepartmentUsers(payload: {
  userIds: number[]
  action: 'status' | 'freeze' | 'department'
  status?: 'active' | 'disabled'
  departmentId?: number
}): Promise<{ ok: boolean; updated: number }> {
  return api.post<{ ok: boolean; updated: number }>('/api/departments/bulk-users', payload)
}

export function assignUserDepartment(
  userId: number,
  departmentId: number | null,
): Promise<{ ok: boolean }> {
  return api.post<{ ok: boolean }>('/api/departments/assign', { userId, departmentId })
}
