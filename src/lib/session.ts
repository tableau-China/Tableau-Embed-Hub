import { STORAGE_PREFIX } from '@/lib/storage-migration'

/**
 * 当前标签页的登录会话。
 *
 * 放在 sessionStorage 而不是 localStorage：关掉标签就结束，也不会写进口令或组织数据那份盘。
 * 这是模板自己的「谁正在使用这个标签」，不是服务端会话。接后端之后换成读 `/api/auth/me`。
 */
const SESSION_KEY = `${STORAGE_PREFIX}:session`

export function readSessionUserId(): number | null {
  if (typeof sessionStorage === 'undefined') return null
  const raw = sessionStorage.getItem(SESSION_KEY)
  if (!raw) return null
  const id = Number(raw)
  return Number.isInteger(id) && id > 0 ? id : null
}

export function writeSessionUserId(userId: number): void {
  if (typeof sessionStorage === 'undefined') return
  sessionStorage.setItem(SESSION_KEY, String(userId))
}

export function clearSession(): void {
  if (typeof sessionStorage === 'undefined') return
  sessionStorage.removeItem(SESSION_KEY)
}
