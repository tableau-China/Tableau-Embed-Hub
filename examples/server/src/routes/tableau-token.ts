import { createHmac, randomUUID } from 'node:crypto'
import type { FastifyInstance } from 'fastify'
import { z } from 'zod'

import { requireAuth } from '../auth-guard.js'
import { config } from '../config.js'
import { ApiError } from '../errors.js'
import { parseBody } from '../http.js'

/**
 * 服务端签发 Tableau Connected App JWT（可选后端模式 `VITE_API_MODE=http`）。
 *
 * 与纯前端签发的关键区别：**`sub` 由服务端从会话 + `core.users.tableau_username` 推导**，
 * 前端只能申请 scope，不能指定扮演谁 —— 这才是「每人登录只看自己权限」的真正安全边界。
 *
 * 凭据只从服务端环境变量读取（TABLEAU_CLIENT_ID / TABLEAU_SECRET_ID / TABLEAU_SECRET_VALUE），
 * 绝不进入前端 bundle；未绑定用户回退到 TABLEAU_EMBED_USER。
 */
const ALLOWED_SCOPES = [
  'tableau:views:embed',
  'tableau:content:read',
  'tableau:views:*',
  'tableau:workbooks:*',
  'tableau:jobs:read',
  'tableau:tasks:read',
  'tableau:users:read',
  'tableau:users:*',
  'tableau:flows:read',
] as const

const tokenBodySchema = z.object({
  scopes: z.array(z.enum(ALLOWED_SCOPES)).min(1, 'scopes 不能为空'),
  ttlSeconds: z.number().int().min(60).max(600).optional(),
})

function base64url(value: string | Buffer): string {
  return Buffer.from(value).toString('base64url')
}

function signHs256Jwt(payload: {
  iss: string
  kid: string
  sub: string
  scp: readonly string[]
  ttlSeconds: number
}): string {
  const now = Math.floor(Date.now() / 1000)
  const header = { alg: 'HS256', typ: 'JWT', kid: payload.kid }
  const claims = {
    iss: payload.iss,
    aud: 'tableau',
    sub: payload.sub,
    jti: randomUUID(),
    scp: payload.scp,
    iat: now,
    exp: now + payload.ttlSeconds,
  }
  const signingInput = `${base64url(JSON.stringify(header))}.${base64url(JSON.stringify(claims))}`
  const signature = createHmac('sha256', config.tableau.secretValue)
    .update(signingInput)
    .digest('base64url')
  return `${signingInput}.${signature}`
}

export async function tableauTokenRoutes(app: FastifyInstance): Promise<void> {
  app.post('/api/tableau/token', { preHandler: requireAuth }, async (request) => {
    const creds = config.tableau
    if (!creds.clientId || !creds.secretId || !creds.secretValue) {
      throw new ApiError(
        503,
        'tableau_not_configured',
        '服务端未配置 TABLEAU_CLIENT_ID / TABLEAU_SECRET_ID / TABLEAU_SECRET_VALUE',
      )
    }

    const body = parseBody(tokenBodySchema, request.body)
    const sub = request.currentUser?.tableauUsername?.trim() || creds.embedUser.trim()
    if (!sub) {
      throw new ApiError(
        409,
        'tableau_binding_missing',
        '当前用户未绑定 Tableau 用户，且服务端未配置 TABLEAU_EMBED_USER',
      )
    }

    const token = signHs256Jwt({
      iss: creds.clientId,
      kid: creds.secretId,
      sub,
      scp: body.scopes,
      ttlSeconds: body.ttlSeconds ?? creds.tokenTtlSeconds,
    })
    return { token, sub }
  })
}
