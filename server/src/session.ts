import { createHash, randomBytes } from 'node:crypto'

import { config } from './config.js'
import { query } from './db.js'
import { toApiUser, type ApiUser, type DbUserRow } from './types.js'

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

/** 新建会话：Cookie 里放原 token，数据库只存 SHA-256。 */
export async function createSession(
  userId: number,
  userAgent: string | undefined,
  ip: string | undefined,
): Promise<{ token: string; expiresAt: Date }> {
  const token = randomBytes(32).toString('base64url')
  const tokenHash = hashToken(token)
  const expiresAt = new Date(Date.now() + config.sessionTtlMs)

  await query(
    `insert into core.sessions (user_id, token_hash, expires_at, user_agent, ip)
     values ($1, $2, $3, $4, $5)`,
    [userId, tokenHash, expiresAt, userAgent?.slice(0, 512) ?? null, ip ?? null],
  )

  return { token, expiresAt }
}

/** 按 Cookie token 找当前用户；过期/冻结/不存在都返回 null。 */
export async function findSessionUser(token: string): Promise<ApiUser | null> {
  const tokenHash = hashToken(token)
  const rows = await query<DbUserRow & { token_hash: string }>(
    `select u.*, s.token_hash
       from core.sessions s
       join core.users u on u.id = s.user_id
      where s.token_hash = $1
        and s.expires_at > now()`,
    [tokenHash],
  )
  const row = rows[0]
  if (!row || row.status !== 'active') return null

  // 活跃时间不必每次请求都写：5 分钟内只更新一次
  void query(
    `update core.sessions
        set last_seen_at = now()
      where token_hash = $1
        and last_seen_at < now() - interval '5 minutes'`,
    [tokenHash],
  ).catch(() => {
    /* 统计性字段，失败不影响请求 */
  })

  return toApiUser(row)
}

export async function deleteSession(token: string): Promise<void> {
  await query('delete from core.sessions where token_hash = $1', [hashToken(token)])
}

/** 改密/冻结时可选择吊销该用户的全部会话（当前演示阶段只用于登出）。 */
export async function deleteUserSessions(userId: number): Promise<void> {
  await query('delete from core.sessions where user_id = $1', [userId])
}
