import type { FastifyReply, FastifyRequest } from 'fastify'

import { config } from './config.js'
import { query } from './db.js'
import { forbidden, unauthorized } from './errors.js'
import { findSessionUser } from './session.js'

declare module 'fastify' {
  interface FastifyRequest {
    currentUser?: import('./types.js').ApiUser
  }
}

const cookieOptions = {
  path: '/',
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: config.cookieSecure,
}

export function setSessionCookie(reply: FastifyReply, token: string): void {
  reply.setCookie(config.sessionCookieName, token, {
    ...cookieOptions,
    maxAge: Math.floor(config.sessionTtlMs / 1000),
  })
}

export function clearSessionCookie(reply: FastifyReply): void {
  reply.clearCookie(config.sessionCookieName, { path: '/' })
}

/** 所有需要登录的接口共用：解析 Cookie → 挂 req.currentUser。 */
export async function requireAuth(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const token = request.cookies[config.sessionCookieName]
  if (!token) {
    await reply.code(401).send({ error: { code: 'unauthenticated', message: '请先登录' } })
    return
  }

  const user = await findSessionUser(token)
  if (!user) {
    clearSessionCookie(reply)
    await reply.code(401).send({ error: { code: 'unauthenticated', message: '会话已失效，请重新登录' } })
    return
  }

  request.currentUser = user
}

export function assertSystemAdmin(request: FastifyRequest): void {
  if (!request.currentUser?.isSystemAdmin) throw forbidden('仅系统管理员可执行该操作')
}

export async function assertTeamAdmin(
  request: FastifyRequest,
  teamId: number,
): Promise<void> {
  const user = request.currentUser
  if (!user) throw unauthorized()
  if (user.isSystemAdmin) return

  const rows = await query<{ role: string }>(
    'select role from core.team_members where team_id = $1 and user_id = $2',
    [teamId, user.id],
  )
  if (rows[0]?.role !== 'team-admin') {
    throw forbidden('仅系统管理员或该团队管理员可执行该操作')
  }
}
