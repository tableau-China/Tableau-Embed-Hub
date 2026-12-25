import { TABLEAU_CONFIG } from '@/features/tableau/config'
import { useOrgStore } from '@/stores/org-store'

/**
 * 当前登录人对应的 Tableau 身份（`sub`）。
 *
 * 绑定逻辑（唯一事实源）：
 *   1. 当前应用用户有 `tableauUsername` → JWT `sub` = 该登录名，Tableau 按此用户的站点权限放行内容；
 *   2. 未绑定 → 回退 `VITE_TABLEAU_EMBED_USER`（保证旧配置与开箱演示不变）。
 *
 * ⚠️ 纯前端模式（VITE_API_MODE=mock）下 JWT 在浏览器签发，密钥随 bundle 发出，
 * 因此这只是「按绑定切换身份」而非密码学安全边界；要防止用户自行伪造 sub，
 * 必须切到 `VITE_API_MODE=http`（由 examples/server 的 POST /api/tableau/token 从会话推导 sub）。
 */
export interface TableauSubjectInfo {
  /** 实际写入 JWT `sub` 的 Tableau 站点登录名 */
  sub: string
  /** sub 的来源：用户绑定 / 默认嵌入用户 */
  source: 'binding' | 'default'
  /** 绑定的原始值；未绑定为 null */
  boundUsername: string | null
}

export function resolveTableauSubject(boundUsername?: string | null): TableauSubjectInfo {
  const trimmed = boundUsername?.trim() ?? ''
  return trimmed
    ? { sub: trimmed, source: 'binding', boundUsername: trimmed }
    : { sub: TABLEAU_CONFIG.embedUser, source: 'default', boundUsername: null }
}

/** 命令式读取：供 REST / JWT 签发等非 React 上下文使用 */
export function getTableauSubject(): TableauSubjectInfo {
  const { currentUserId, users } = useOrgStore.getState()
  const user = users.find((item) => item.id === currentUserId)
  return resolveTableauSubject(user?.tableauUsername)
}

/** React 订阅入口：切换用户或改绑定后立即重算 */
export function useTableauSubject(): TableauSubjectInfo {
  const boundUsername = useOrgStore((s) =>
    s.users.find((item) => item.id === s.currentUserId)?.tableauUsername,
  )
  return resolveTableauSubject(boundUsername)
}

/**
 * Tableau 资源 Query 的统一前缀。
 *
 * 把 `sub` 放进每一条 Tableau 查询键：换人 / 改绑定后不会读到上一个人的工作簿、
 * 缩略图或站点用户缓存（即使同一浏览器里快速切换身份也不会串数据）。
 */
export function tableauQueryKey(...parts: readonly unknown[]): readonly unknown[] {
  return ['tableau', getTableauSubject().sub, ...parts]
}
