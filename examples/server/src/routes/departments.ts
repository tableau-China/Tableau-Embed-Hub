import type { FastifyInstance } from 'fastify'
import { z } from 'zod'

import { assertSystemAdmin, requireAuth } from '../auth-guard.js'
import {
  assignUserDepartment,
  bulkUpdateDepartmentUsers,
  createDepartment,
  deleteDepartment,
  findDepartmentById,
  listDepartmentUsers,
  listDepartments,
  moveDepartment,
  normalizeVisibleTree,
  rootDepartmentId,
  unassignedDepartmentId,
  updateDepartment,
  visibleDepartmentIdsForUser,
} from '../departments.js'
import { forbidden, notFound } from '../errors.js'
import { parseBody, parseId } from '../http.js'

const departmentCodeSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9_.-]{1,64}$/, '部门编码只能是 1-64 位字母、数字或 _ . -')
const departmentStatusSchema = z.enum(['active', 'disabled'])

const createDepartmentSchema = z.object({
  parentId: z.number().int().positive().nullable().optional(),
  code: departmentCodeSchema,
  name: z.string().trim().min(1, '部门名称不能为空').max(100, '部门名称过长'),
  description: z.string().trim().max(500, '描述过长').optional(),
  sortOrder: z.number().int().optional(),
  adminUserId: z.number().int().positive().nullable().optional(),
})

const updateDepartmentSchema = z
  .object({
    name: z.string().trim().min(1, '部门名称不能为空').max(100, '部门名称过长').optional(),
    description: z.string().trim().max(500, '描述过长').optional(),
    status: departmentStatusSchema.optional(),
    adminUserId: z.number().int().positive().nullable().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, '没有要更新的字段')

const moveDepartmentSchema = z.object({
  parentId: z.number().int().positive(),
})

const assignDepartmentSchema = z.object({
  userId: z.number().int().positive(),
  departmentId: z.number().int().positive().nullable().optional(),
})

const bulkDepartmentUsersSchema = z.object({
  userIds: z.array(z.number().int().positive()).min(1, '请选择要操作的用户'),
  action: z.enum(['status', 'freeze', 'department']),
  status: departmentStatusSchema.optional(),
  departmentId: z.number().int().positive().optional(),
})

/**
 * 部门管理接口（同步自 order-center 的 department 功能）。
 *
 * 读写权限分开：
 *   - 读（部门树 / 某部门成员）：已登录用户；系统管理员看全部，部门管理员只读自己的子树；
 *   - 写（建/改/移/停用/删部门、分配用户部门）：仅系统管理员。
 */
export async function departmentRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/departments', { preHandler: requireAuth }, async (request) => {
    const me = request.currentUser!
    const departments = await listDepartments()
    const rootId = await rootDepartmentId()

    if (me.isSystemAdmin) {
      return { departments, rootId, unassignedId: await unassignedDepartmentId() }
    }

    const visibleIds = await visibleDepartmentIdsForUser(me.id)
    if (visibleIds.size === 0) {
      return { departments: [], rootId: null, unassignedId: null }
    }

    const filtered = normalizeVisibleTree(departments, visibleIds)
    return {
      departments: filtered,
      rootId: filtered.find((department) => department.parentId === null)?.id ?? null,
      unassignedId: null,
    }
  })

  app.get(
    '/api/departments/:id/users',
    { preHandler: requireAuth },
    async (request) => {
      const id = parseId((request.params as { id: string }).id)
      const me = request.currentUser!

      if (!me.isSystemAdmin) {
        const visibleIds = await visibleDepartmentIdsForUser(me.id)
        if (!visibleIds.has(id)) throw forbidden('无权查看该部门')
      }

      const department = await findDepartmentById(id)
      if (!department) throw notFound('部门不存在')
      const params = request.query as { page?: string; pageSize?: string }
      const pageSize = Math.min(Math.max(Number(params.pageSize) || 10, 1), 100)
      const page = Math.max(Number(params.page) || 1, 1)
      const rows = await listDepartmentUsers(id)
      const from = Math.min((page - 1) * pageSize, rows.length)
      return {
        users: rows.slice(from, from + pageSize),
        total: rows.length,
        page,
        page_size: pageSize,
      }
    },
  )

  app.post('/api/departments', { preHandler: requireAuth }, async (request, reply) => {
    assertSystemAdmin(request)
    const body = parseBody(createDepartmentSchema, request.body)
    const department = await createDepartment(body)
    return reply.code(201).send({ department })
  })

  app.patch(
    '/api/departments/:id',
    { preHandler: requireAuth },
    async (request) => {
      assertSystemAdmin(request)
      const id = parseId((request.params as { id: string }).id)
      const body = parseBody(updateDepartmentSchema, request.body)
      const department = await updateDepartment(id, body)
      return { department }
    },
  )

  app.post(
    '/api/departments/:id/move',
    { preHandler: requireAuth },
    async (request) => {
      assertSystemAdmin(request)
      const id = parseId((request.params as { id: string }).id)
      const body = parseBody(moveDepartmentSchema, request.body)
      const department = await moveDepartment(id, body.parentId)
      return { department }
    },
  )

  app.delete(
    '/api/departments/:id',
    { preHandler: requireAuth },
    async (request, reply) => {
      assertSystemAdmin(request)
      const id = parseId((request.params as { id: string }).id)
      await deleteDepartment(id)
      return reply.code(204).send()
    },
  )

  app.post('/api/departments/bulk-users', { preHandler: requireAuth }, async (request) => {
    assertSystemAdmin(request)
    const body = parseBody(bulkDepartmentUsersSchema, request.body)
    const updated = await bulkUpdateDepartmentUsers(body)
    return { ok: true, updated }
  })

  app.post('/api/departments/assign', { preHandler: requireAuth }, async (request) => {
    assertSystemAdmin(request)
    const body = parseBody(assignDepartmentSchema, request.body)
    await assignUserDepartment(body.userId, body.departmentId)
    return { ok: true }
  })
}
