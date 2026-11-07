import type { OrgUser } from '@/stores/org-store'

/**
 * 模板登录用的演示口令。
 *
 * 所有种子账号共用这一把钥匙。口令本身不进 org-store、不进 localStorage
 * （那条边界由 org-store 的测试锁着）。接上真正的登录接口之后，删掉这个常量，
 * 改由服务端校验。
 */
export const DEMO_PASSWORD = 'password'

export type AuthFailure = 'unknown' | 'frozen' | 'bad-password'

export type AuthResult =
  | { ok: true; userId: number }
  | { ok: false; reason: AuthFailure }

/**
 * 用登录名 + 口令在目录里找一个可以进入的账号。
 * 登录名大小写不敏感，与 org-store 的唯一性口径一致。
 */
export function authenticate(
  users: readonly Pick<OrgUser, 'id' | 'username' | 'status'>[],
  username: string,
  password: string,
): AuthResult {
  const needle = username.trim().toLowerCase()
  const user = users.find((u) => u.username.toLowerCase() === needle)
  if (!user) return { ok: false, reason: 'unknown' }
  if (password !== DEMO_PASSWORD) return { ok: false, reason: 'bad-password' }
  if (user.status !== 'active') return { ok: false, reason: 'frozen' }
  return { ok: true, userId: user.id }
}
