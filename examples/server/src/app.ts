import cookie from '@fastify/cookie'
import Fastify, { type FastifyInstance } from 'fastify'

import { config } from './config.js'
import { query } from './db.js'
import { ApiError } from './errors.js'
import { authRoutes } from './routes/auth.js'
import { departmentRoutes } from './routes/departments.js'
import { orgRoutes } from './routes/org.js'
import { teamRoutes } from './routes/teams.js'
import { userRoutes } from './routes/users.js'
import { tableauTokenRoutes } from './routes/tableau-token.js'

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL ?? 'info',
    },
  })

  await app.register(cookie)

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof ApiError) {
      return reply
        .code(error.statusCode)
        .send({ error: { code: error.code, message: error.message } })
    }

    // 唯一约束兜底（用户名 / 团队 slug）；具体路由通常会先给出更精确的 code
    if ((error as { code?: string }).code === '23505') {
      return reply
        .code(409)
        .send({ error: { code: 'conflict', message: '数据已存在，违反唯一约束' } })
    }

    request.log.error(error)
    return reply
      .code(500)
      .send({ error: { code: 'internal', message: '服务器内部错误' } })
  })

  app.get('/api/health', async () => {
    await query('select 1')
    return { ok: true, service: 'tableau-embed-hub-api' }
  })

  await app.register(authRoutes)
  await app.register(orgRoutes)
  await app.register(userRoutes)
  await app.register(teamRoutes)
  await app.register(departmentRoutes)
  await app.register(tableauTokenRoutes)

  return app
}

export { config }
