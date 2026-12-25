import type { FastifyInstance } from 'fastify'
import { z } from 'zod'

import { assertSystemAdmin, requireAuth } from '../auth-guard.js'
import { config } from '../config.js'
import { query, withTransaction } from '../db.js'
import { unassignedDepartmentId } from '../departments.js'
import { conflict, forbidden, notFound, unauthorized } from '../errors.js'
import { parseBody, parseId } from '../http.js'
import {
  toApiMember,
  toApiUser,
  type DbMemberRow,
  type DbUserRow,
} from '../types.js'

const USERNAME_RE = /^[A-Za-z0-9_.@-]{2,64}$/
/** Tableau Server / Cloud 登录名：邮箱、纯用户名或 DOMAIN\user */
const TABLEAU_USERNAME_RE = /^[A-Za-z0-9_.@\\-]{2,128}$/
const roleSchema = z.enum(['team-admin', 'analyst', 'viewer'])
const statusSchema = z.enum(['active', 'disabled'])
const emailSchema = z
  .string()
  .trim()
  .min(1, '请输入邮箱')
  .refine((value) => value.includes('@'), '邮箱格式不正确')

const createUserSchema = z.object({
  username: z.string().trim().regex(USERNAME_RE, '登录名只能包含字母、数字、_ . @ -，长度 2–64'),
  name: z.string().trim().min(1, '请输入姓名'),
  email: emailSchema,
  password: z.string().min(8, '口令至少 8 位').optional(),
  isSystemAdmin: z.boolean().default(false),
  status: statusSchema.default('active'),
  teamId: z.number().int().positive().optional(),
  role: roleSchema.default('viewer'),
  departmentId: z.number().int().positive().optional(),
  tableauUsername: z.string().trim().regex(TABLEAU_USERNAME_RE, 'Tableau 登录名格式不正确').nullable().optional(),
})

const patchUserSchema = z
  .object({
    username: z.string().trim().regex(USERNAME_RE, '登录名格式不正确').optional(),
    name: z.string().trim().min(1).optional(),
    email: emailSchema.optional(),
    isSystemAdmin: z.boolean().optional(),
    status: statusSchema.optional(),
    departmentId: z.number().int().positive().nullable().optional(),
    tableauUsername: z.string().trim().regex(TABLEAU_USERNAME_RE, 'Tableau 登录名格式不正确').nullable().optional(),
    currentPassword: z.string().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, '没有要更新的字段')

const statusSchemaBody = z.object({ status: statusSchema })
const resetPasswordSchema = z.object({ newPassword: z.string().min(8, '口令至少 8 位') })
const ownPasswordSchema = z.object({
  currentPassword: z.string().min(1, '请输入当前口令'),
  newPassword: z.string().min(8, '新口令至少 8 位'),
})

function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase()
  return words
    .slice(0, 2)
    .map((word) => word[0]!)
    .join('')
    .toUpperCase()
}

async function countOtherActiveAdmins(
  client: import('pg').PoolClient,
  excludeUserId: number,
): Promise<number> {
  const { rows } = await client.query<{ count: number }>(
    `select count(*)::int as count
       from core.users
      where is_system_admin = true
        and status = 'active'
        and id <> $1`,
    [excludeUserId],
  )
  return rows[0]?.count ?? 0
}

export async function userRoutes(app: FastifyInstance): Promise<void> {
  app.post('/api/users', { preHandler: requireAuth }, async (request, reply) => {
    assertSystemAdmin(request)
    const body = parseBody(createUserSchema, request.body)

    try {
      const result = await withTransaction(async (client) => {
        const teamResult = body.teamId
          ? await client.query<{ id: number }>('select id from core.teams where id = $1', [
              body.teamId,
            ])
          : await client.query<{ id: number }>('select id from core.teams order by id limit 1')

        const team = teamResult.rows[0]
        if (!team) {
          throw conflict('no_team', '还没有任何团队，不能创建用户；请先创建团队')
        }

        const departmentId = body.departmentId ?? (await unassignedDepartmentId(client))
        if (departmentId === null) {
          throw conflict('no_department', '还没有默认部门，请先执行部门迁移')
        }
        const departmentResult = await client.query<{ id: number }>(
          'select id from core.departments where id = $1',
          [departmentId],
        )
        if (!departmentResult.rows[0]) {
          throw conflict('department_not_found', '所选部门不存在')
        }

        const userResult = await client.query<DbUserRow>(
          `insert into core.users
              (username, name, email, initials, is_system_admin, status, password_updated_at, department_id, tableau_username)
            values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            returning *`,
          [
            body.username,
            body.name,
            body.email,
            initialsOf(body.name),
            body.isSystemAdmin,
            body.status,
            body.password ? new Date() : null,
            departmentId,
            body.tableauUsername ?? null,
          ],
        )
        const user = userResult.rows[0]!

        const memberResult = await client.query<DbMemberRow>(
          `insert into core.team_members (team_id, user_id, role, is_default)
           values ($1, $2, $3, true)
           returning *`,
          [team.id, user.id, body.role],
        )

        return { user, member: memberResult.rows[0]! }
      })

      return reply.code(201).send({
        user: toApiUser(result.user),
        member: toApiMember(result.member),
      })
    } catch (error) {
      if ((error as { code?: string }).code === '23505') {
        const constraint = (error as { constraint?: string }).constraint
        if (constraint === 'users_tableau_username_lower_uidx') {
          throw conflict('tableau_username_taken', '该 Tableau 用户已绑定到其它账号')
        }
        throw conflict('username_taken', '登录名已被占用')
      }
      throw error
    }
  })

  app.patch('/api/users/:id', { preHandler: requireAuth }, async (request) => {
    const id = parseId((request.params as { id: string }).id)
    const body = parseBody(patchUserSchema, request.body)
    const me = request.currentUser
    if (!me) throw unauthorized()

    let updated: DbUserRow
    try {
      updated = await withTransaction(async (client) => {
        const targetResult = await client.query<DbUserRow>(
          'select * from core.users where id = $1 for update',
          [id],
        )
        const target = targetResult.rows[0]
        if (!target) throw notFound('用户不存在')

        const isSelf = target.id === me.id
        const isAdmin = me.isSystemAdmin

        if (!isAdmin && !isSelf) throw forbidden('只能修改自己的资料')
        if (
          !isAdmin &&
          (body.isSystemAdmin !== undefined ||
            body.status !== undefined ||
            body.departmentId !== undefined ||
            body.tableauUsername !== undefined)
        ) {
          throw forbidden('只有系统管理员可以修改账号状态、系统管理员身份、所属部门或 Tableau 绑定')
        }

        // 登录名只允许本人带着口令改；管理员侧表单不提供这个字段
        if (body.username !== undefined) {
          if (!isSelf) throw forbidden('登录名只能由本人修改')
          if (body.currentPassword !== config.demoPassword) {
            throw forbidden('当前口令不正确，无法修改登录名')
          }
        }

        if (body.status === 'disabled' && isSelf) {
          throw conflict('cannot_freeze_self', '不能冻结自己')
        }

        const losesAdmin =
          target.is_system_admin &&
          (body.isSystemAdmin === false || body.status === 'disabled')
        if (losesAdmin && (await countOtherActiveAdmins(client, target.id)) === 0) {
          throw conflict('last_admin', '不能移除或冻结最后一个可用的系统管理员')
        }

        const assignments: string[] = []
        const values: unknown[] = []
        const set = (column: string, value: unknown) => {
          assignments.push(`${column} = $${values.length + 1}`)
          values.push(value)
        }

        if (body.username !== undefined) set('username', body.username)
        if (body.name !== undefined) {
          set('name', body.name)
          set('initials', initialsOf(body.name))
        }
        if (body.email !== undefined) set('email', body.email)
        if (body.isSystemAdmin !== undefined) set('is_system_admin', body.isSystemAdmin)
        if (body.status !== undefined) set('status', body.status)
        if (body.departmentId !== undefined) {
          const departmentId = body.departmentId ?? (await unassignedDepartmentId(client))
          if (departmentId === null) {
            throw conflict('no_department', '还没有默认部门，请先执行部门迁移')
          }
          const departmentResult = await client.query<{ id: number }>(
            'select id from core.departments where id = $1',
            [departmentId],
          )
          if (!departmentResult.rows[0]) throw notFound('部门不存在')
          set('department_id', departmentId)
        }
        if (body.tableauUsername !== undefined) {
          set('tableau_username', body.tableauUsername)
        }
        if (assignments.length === 0) return target

        values.push(id)
        const result = await client.query<DbUserRow>(
          `update core.users set ${assignments.join(', ')} where id = $${values.length} returning *`,
          values,
        )
        return result.rows[0]!
      })
    } catch (error) {
      if (
        (error as { code?: string }).code === '23505' &&
        (error as { constraint?: string }).constraint === 'users_tableau_username_lower_uidx'
      ) {
        throw conflict('tableau_username_taken', '该 Tableau 用户已绑定到其它账号')
      }
      throw error
    }

    return { user: toApiUser(updated) }
  })

  app.post('/api/users/:id/status', { preHandler: requireAuth }, async (request) => {
    assertSystemAdmin(request)
    const id = parseId((request.params as { id: string }).id)
    const body = parseBody(statusSchemaBody, request.body)
    const me = request.currentUser!

    const updated = await withTransaction(async (client) => {
      const targetResult = await client.query<DbUserRow>(
        'select * from core.users where id = $1 for update',
        [id],
      )
      const target = targetResult.rows[0]
      if (!target) throw notFound('用户不存在')

      if (body.status === 'disabled') {
        if (target.id === me.id) throw conflict('cannot_freeze_self', '不能冻结自己')
        if (target.is_system_admin && (await countOtherActiveAdmins(client, target.id)) === 0) {
          throw conflict('last_admin', '不能冻结最后一个可用的系统管理员')
        }
      }

      const result = await client.query<DbUserRow>(
        'update core.users set status = $2 where id = $1 returning *',
        [id, body.status],
      )
      return result.rows[0]!
    })

    return { user: toApiUser(updated) }
  })

  app.delete('/api/users/:id', { preHandler: requireAuth }, async (request, reply) => {
    assertSystemAdmin(request)
    const id = parseId((request.params as { id: string }).id)
    const me = request.currentUser!

    await withTransaction(async (client) => {
      const targetResult = await client.query<DbUserRow>(
        'select * from core.users where id = $1 for update',
        [id],
      )
      const target = targetResult.rows[0]
      if (!target) throw notFound('用户不存在')
      if (target.id === me.id) throw conflict('cannot_delete_self', '不能删除当前登录用户')
      if (target.is_system_admin && (await countOtherActiveAdmins(client, target.id)) === 0) {
        throw conflict('last_admin', '不能删除最后一个可用的系统管理员')
      }

      await client.query('delete from core.users where id = $1', [id])
    })

    return reply.code(204).send()
  })

  // 管理员重置口令：演示阶段仍用共享口令，这里只记录「刚重置过」的时间戳
  app.post('/api/users/:id/password', { preHandler: requireAuth }, async (request) => {
    assertSystemAdmin(request)
    const id = parseId((request.params as { id: string }).id)
    parseBody(resetPasswordSchema, request.body)

    const rows = await query<{ password_updated_at: Date }>(
      `update core.users
          set password_updated_at = now()
        where id = $1
        returning password_updated_at`,
      [id],
    )
    if (!rows[0]) throw notFound('用户不存在')

    return { passwordUpdatedAt: rows[0].password_updated_at.toISOString() }
  })

  // 本人改密：校验共享口令后只写时间戳（与管理员重置区分鉴权语义）
  app.post('/api/me/password', { preHandler: requireAuth }, async (request) => {
    const me = request.currentUser!
    const body = parseBody(ownPasswordSchema, request.body)

    if (body.currentPassword !== config.demoPassword) {
      throw unauthorized('当前口令不正确')
    }

    const rows = await query<{ password_updated_at: Date }>(
      `update core.users
          set password_updated_at = now()
        where id = $1
        returning password_updated_at`,
      [me.id],
    )

    return { passwordUpdatedAt: rows[0]!.password_updated_at.toISOString() }
  })
}
