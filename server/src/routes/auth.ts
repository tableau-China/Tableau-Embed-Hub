import type { FastifyInstance } from 'fastify'
import { z } from 'zod'

import { config } from '../config.js'
import { isDepartmentAdmin } from '../departments.js'
import {
  clearSessionCookie,
  requireAuth,
  setSessionCookie,
} from '../auth-guard.js'
import { query } from '../db.js'
import { ApiError, unauthorized } from '../errors.js'
import { parseBody } from '../http.js'
import { createSession, deleteSession } from '../session.js'
import { toApiUser, type DbUserRow } from '../types.js'

const loginSchema = z.object({
  username: z.string().trim().min(1, '请输入用户名'),
  password: z.string().min(1, '请输入密码'),
})

export async function authRoutes(app: FastifyInstance): Promise<void> {
  app.post('/api/auth/login', async (request, reply) => {
    const body = parseBody(loginSchema, request.body)

    const rows = await query<DbUserRow>(
      `select u.*, d.name as department_name
         from core.users u
         left join core.departments d on d.id = u.department_id
        where lower(u.username) = lower($1)`,
      [body.username],
    )
    const user = rows[0]

    // 演示阶段：所有账号共用 config.demoPassword；口令错误与账号不存在返回同一错误，避免枚举
    if (!user || body.password !== config.demoPassword) {
      throw unauthorized('用户名或密码错误')
    }
    if (user.status !== 'active') {
      throw new ApiError(403, 'account_frozen', '该账号已被冻结，无法登录')
    }

    const session = await createSession(user.id, request.headers['user-agent'], request.ip)
    setSessionCookie(reply, session.token)

    return {
      user: { ...toApiUser(user), isDepartmentAdmin: await isDepartmentAdmin(user.id) },
    }
  })

  app.post('/api/auth/logout', async (request, reply) => {
    const token = request.cookies[config.sessionCookieName]
    if (token) await deleteSession(token)
    clearSessionCookie(reply)
    return reply.code(204).send()
  })

  app.get(
    '/api/auth/me',
    { preHandler: requireAuth },
    async (request) => ({ user: request.currentUser }),
  )
}
