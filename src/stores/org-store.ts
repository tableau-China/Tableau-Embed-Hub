import { create } from 'zustand'

import { ApiRequestError, api } from '@/lib/api-client'
import { queryClient } from '@/lib/query-client'
import { STORAGE_PREFIX } from '@/lib/storage-migration'

/**
 * 组织数据 store：Users(用户，全局，位于 Team 之上) ⇄ TeamMember(成员/岗位) ⇄ Teams(团队)
 *
 * 默认数据来自浏览器内 Mock API（`src/lib/mock-api.ts`，localStorage 持久化）；
 * 设置 `VITE_API_MODE=http` 时改为请求真实后端（`examples/server` 是可选参考实现）：
 *   - `bootstrap()` 在应用启动时拉 `GET /api/org`；
 *   - 写操作调用 API，成功后重新拉取快照；
 *   - `activeTeamId` 仍是**浏览器本地偏好**（按用户记在 localStorage）。
 *
 * 登录仍是演示语义：所有账号共用口令 `password`；HTTP 模式下由可选后端发 HttpOnly Cookie。
 */

/* ============================== 类型 ============================== */

export type UserStatus = 'active' | 'disabled'

export type TeamRole = 'team-admin' | 'analyst' | 'viewer'

export interface OrgUser {
  id: number
  username: string
  name: string
  email: string
  initials: string
  isSystemAdmin: boolean
  status: UserStatus
  createdAt: string
  passwordUpdatedAt?: string
  /** 所属部门（core.departments.id）；默认「未分配」 */
  departmentId?: number | null
  /** 所属部门名称（列表接口返回，省一次查询） */
  departmentName?: string | null
  /** 是否是任一部门的部门管理员（可只读进入部门页） */
  isDepartmentAdmin?: boolean
  /** 绑定的 Tableau Server / Cloud 站点登录名（JWT sub）；空 = 使用 VITE_TABLEAU_EMBED_USER */
  tableauUsername?: string | null
}

export interface OrgTeam {
  id: number
  name: string
  slug: string
  description: string
  logo: string
  suspended: boolean
}

export interface TeamMember {
  id: string
  userId: number
  teamId: number
  role: TeamRole
  isDefault: boolean
}

export interface OrgSnapshot {
  me: OrgUser
  users: OrgUser[]
  teams: OrgTeam[]
  members: TeamMember[]
}

export type AuthStatus = 'unknown' | 'loading' | 'authed' | 'guest' | 'error'
export type LoadStatus = 'idle' | 'loading' | 'ready' | 'error'
export type AuthFailure = 'unknown' | 'frozen' | 'bad-password'
export type LoginResult = { ok: true } | { ok: false; reason: AuthFailure }

/* ============================== 常量 ============================== */

export const TEAM_ROLES: TeamRole[] = ['team-admin', 'analyst', 'viewer']

export const USER_STATUSES: UserStatus[] = ['active', 'disabled']

/** 演示阶段所有账号共用的口令（切换身份时使用；服务端也用它校验） */
export const DEMO_PASSWORD = 'password'

export const TEAM_ROLE_LABEL_KEYS: Record<TeamRole, string> = {
  'team-admin': 'users.roleTeamAdmin',
  analyst: 'users.roleAnalyst',
  viewer: 'users.roleViewer',
}

export const USER_STATUS_LABEL_KEYS: Record<UserStatus, string> = {
  active: 'users.active',
  disabled: 'users.frozen',
}

export const TEAM_LOGO_KEYS = [
  'building2',
  'briefcase',
  'monitor-play',
  'workflow',
  'globe',
  'command',
  'audio-waveform',
  'gallery-vertical-end',
  'zap',
  'star',
  'shield',
  'cpu',
  'blocks',
  'layout-grid',
] as const

/* ============================== 工具 ============================== */

/** 从姓名生成双字母缩略字：多词取首字母，单词取前两个字符（大写） */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return words
    .slice(0, 2)
    .map((w) => w[0]!)
    .join('')
    .toUpperCase()
}

export const USERNAME_PATTERN = /^[A-Za-z0-9_.@-]{2,64}$/
/** Tableau 登录名（邮箱 / 纯用户名 / DOMAIN\user） */
export const TABLEAU_USERNAME_PATTERN = /^[A-Za-z0-9_.@\\-]{2,128}$/

export type UsernameIssue = 'empty' | 'charset' | 'taken'

export function usernameIssue(
  username: string,
  users: readonly Pick<OrgUser, 'id' | 'username'>[],
  excludeUserId?: number,
): UsernameIssue | null {
  const value = username.trim()
  if (value === '') return 'empty'
  if (!USERNAME_PATTERN.test(value)) return 'charset'
  const taken = users.some(
    (u) => u.id !== excludeUserId && u.username.toLowerCase() === value.toLowerCase(),
  )
  return taken ? 'taken' : null
}

export type TableauUsernameIssue = 'empty' | 'charset' | 'taken'

/** 绑定校验：空 = 清除绑定；否则校验字符集与「一个 Tableau 用户只能绑一个应用用户」 */
export function tableauUsernameIssue(
  tableauUsername: string,
  users: readonly Pick<OrgUser, 'id' | 'tableauUsername'>[],
  excludeUserId?: number,
): TableauUsernameIssue | null {
  const value = tableauUsername.trim()
  if (value === '') return null
  if (!TABLEAU_USERNAME_PATTERN.test(value)) return 'charset'
  const taken = users.some(
    (u) =>
      u.id !== excludeUserId &&
      u.tableauUsername?.trim().toLowerCase() === value.toLowerCase(),
  )
  return taken ? 'taken' : null
}

export const TEAM_SLUG_PATTERN = /^[A-Za-z0-9_]+$/

export function isValidTeamSlug(slug: string): boolean {
  return TEAM_SLUG_PATTERN.test(slug)
}

export function sanitizeTeamSlug(input: string): string {
  return input.replace(/[^A-Za-z0-9_]/g, '')
}

export type TeamSlugIssue = 'empty' | 'charset' | 'taken'

export function teamSlugIssue(
  slug: string,
  teams: readonly Pick<OrgTeam, 'id' | 'slug'>[],
  excludeTeamId?: number,
): TeamSlugIssue | null {
  if (slug === '') return 'empty'
  if (!isValidTeamSlug(slug)) return 'charset'
  const taken = teams.some((t) => t.id !== excludeTeamId && t.slug === slug)
  return taken ? 'taken' : null
}

export function isMemberOf(
  members: TeamMember[],
  userId: number,
  teamId: number,
): boolean {
  return members.some((m) => m.userId === userId && m.teamId === teamId)
}

export function userMemberRole(
  members: TeamMember[],
  userId: number,
  teamId: number,
): TeamRole | null {
  return members.find((m) => m.userId === userId && m.teamId === teamId)?.role ?? null
}

export function teamMembers(members: TeamMember[], teamId: number): TeamMember[] {
  return members.filter((m) => m.teamId === teamId)
}

export function userMemberships(members: TeamMember[], userId: number): TeamMember[] {
  return members.filter((m) => m.userId === userId)
}

export function canEnterTeam(
  team: Pick<OrgTeam, 'suspended'>,
  user: Pick<OrgUser, 'isSystemAdmin'> | undefined,
): boolean {
  if (!team.suspended) return true
  return user?.isSystemAdmin === true
}

export function enterableTeamIds(
  teams: readonly OrgTeam[],
  members: TeamMember[],
  user: Pick<OrgUser, 'id' | 'isSystemAdmin'> | undefined,
): number[] {
  if (!user) return []
  return userMemberships(members, user.id)
    .map((m) => teams.find((t) => t.id === m.teamId))
    .filter((t): t is OrgTeam => t !== undefined && canEnterTeam(t, user))
    .map((t) => t.id)
}

export function orphanedUsersOfTeam(members: TeamMember[], teamId: number): number[] {
  const affected = members.filter((m) => m.teamId === teamId).map((m) => m.userId)
  return affected.filter(
    (userId) => userMemberships(members, userId).length <= 1,
  )
}

export function sortTeamsById<T extends OrgTeam>(teams: readonly T[]): T[] {
  return [...teams].sort((a, b) => a.id - b.id)
}

export function defaultTeamId(teams: readonly OrgTeam[]): number | null {
  return sortTeamsById(teams)[0]?.id ?? null
}

export function isDefaultTeam(teams: readonly OrgTeam[], teamId: number): boolean {
  return defaultTeamId(teams) === teamId
}

/* ============================== 本地偏好 / 解析 ============================== */

function activeTeamKey(userId: number): string {
  return `${STORAGE_PREFIX}:active-team:${userId}`
}

function readActiveTeam(userId: number): number | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(activeTeamKey(userId))
    if (raw === null) return null
    const id = Number(raw)
    return Number.isInteger(id) && id > 0 ? id : null
  } catch {
    return null
  }
}

function writeActiveTeam(userId: number, teamId: number): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(activeTeamKey(userId), String(teamId))
  } catch {
    /* 隐私模式/配额满：偏好丢失不影响本次会话 */
  }
}

/** 切换用户/团队关系变化后重算 activeTeamId。 */
function resolveActiveTeamId(
  teams: readonly OrgTeam[],
  members: TeamMember[],
  users: readonly OrgUser[],
  userId: number,
  fallbackTeamId: number | null,
): number | null {
  const user = users.find((u) => u.id === userId)
  const mine = userMemberships(members, userId).filter((m) => {
    const team = teams.find((t) => t.id === m.teamId)
    return team !== undefined && canEnterTeam(team, user)
  })
  if (mine.length === 0) return null
  if (fallbackTeamId !== null && mine.some((m) => m.teamId === fallbackTeamId)) {
    return fallbackTeamId
  }
  return (mine.find((m) => m.isDefault) ?? mine[0]!).teamId
}

/* ============================== Store ============================== */

interface OrgState {
  users: OrgUser[]
  teams: OrgTeam[]
  members: TeamMember[]
  currentUserId: number | null
  activeTeamId: number | null

  authStatus: AuthStatus
  loadStatus: LoadStatus
  error: string | null

  /** 应用启动时调用一次：拉当前会话的组织快照；未登录则置 guest。 */
  bootstrap: () => Promise<void>
  /** 拉取 `GET /api/org`；返回 false 表示未登录。 */
  load: () => Promise<boolean>
  login: (username: string, password: string) => Promise<LoginResult>
  logout: () => Promise<void>
  /** 演示环境的「以其他用户身份查看」：重新登录为目标用户。 */
  setCurrentUser: (userId: number) => Promise<boolean>
  endSession: () => Promise<void>

  setActiveTeam: (teamId: number) => boolean

  addUser: (data: {
    username: string
    name: string
    email: string
    password: string
    isSystemAdmin: boolean
    status: UserStatus
    teamId?: number
    role?: TeamRole
    departmentId?: number
  }) => Promise<OrgUser | null>

  updateUser: (
    id: number,
    patch: Partial<
      Pick<
        OrgUser,
        | 'name'
        | 'email'
        | 'username'
        | 'initials'
        | 'isSystemAdmin'
        | 'status'
        | 'departmentId'
        | 'tableauUsername'
      >
    >,
    opts?: { currentPassword?: string },
  ) => Promise<void>

  freezeUser: (id: number, frozen: boolean) => Promise<boolean>
  deleteUser: (id: number) => Promise<void>
  setUserPassword: (id: number, newPassword: string) => Promise<void>
  setOwnPassword: (id: number, currentPassword: string, newPassword: string) => Promise<void>

  createTeam: (data: {
    name: string
    slug: string
    description: string
    logo: string
  }) => Promise<OrgTeam | null>
  updateTeam: (
    id: number,
    patch: Partial<Pick<OrgTeam, 'name' | 'description' | 'logo' | 'suspended'>>,
  ) => Promise<void>
  setTeamSuspended: (id: number, suspended: boolean) => Promise<boolean>
  deleteTeam: (id: number) => Promise<boolean>

  addMember: (teamId: number, userId: number, role: TeamRole) => Promise<void>
  updateMember: (
    teamId: number,
    userId: number,
    patch: { role?: TeamRole; isDefault?: boolean },
  ) => Promise<void>
  removeMember: (teamId: number, userId: number) => Promise<boolean>
}

const EMPTY_DATA = {
  users: [] as OrgUser[],
  teams: [] as OrgTeam[],
  members: [] as TeamMember[],
  currentUserId: null as number | null,
  activeTeamId: null as number | null,
}

function isConflict(error: unknown): boolean {
  return error instanceof ApiRequestError && error.status === 409
}

/**
 * 身份切换 / Tableau 绑定变更后清空 Query 缓存。
 * 内容与认证 Query 的 key 已带 Tableau sub（ defense in depth），
 * 这里再清一次，连缩略图等非 Tableau 前缀缓存也不会残留上一个人的数据。
 */
function clearIdentityCache(): void {
  queryClient.clear()
}

export const useOrgStore = create<OrgState>()((set, get) => ({
  ...EMPTY_DATA,
  authStatus: 'unknown',
  loadStatus: 'idle',
  error: null,

  load: async () => {
    set({ loadStatus: 'loading', error: null })
    try {
      const snapshot = await api.get<OrgSnapshot>('/api/org')
      // 旧版本的演示组织数据不再使用；首次成功加载后清掉，避免误以为还在读本地
      try {
        window.localStorage.removeItem(`${STORAGE_PREFIX}:org`)
      } catch {
        /* ignore */
      }

      const storedActiveTeam = readActiveTeam(snapshot.me.id)
      const fallback =
        get().currentUserId === snapshot.me.id ? get().activeTeamId : null
      const activeTeamId = resolveActiveTeamId(
        snapshot.teams,
        snapshot.members,
        snapshot.users,
        snapshot.me.id,
        storedActiveTeam ?? fallback,
      )
      if (activeTeamId !== null) writeActiveTeam(snapshot.me.id, activeTeamId)

      set({
        users: snapshot.users,
        teams: snapshot.teams,
        members: snapshot.members,
        currentUserId: snapshot.me.id,
        activeTeamId,
        authStatus: 'authed',
        loadStatus: 'ready',
        error: null,
      })
      return true
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 401) {
        set({ ...EMPTY_DATA, authStatus: 'guest', loadStatus: 'idle', error: null })
        return false
      }
      set({
        loadStatus: 'error',
        error: error instanceof Error ? error.message : '加载组织数据失败',
      })
      throw error
    }
  },

  bootstrap: async () => {
    const status = get().authStatus
    if (status === 'loading' || status === 'authed') return

    set({ authStatus: 'loading', error: null })
    try {
      const ok = await get().load()
      if (!ok) set({ authStatus: 'guest' })
    } catch (error) {
      set({
        authStatus: 'error',
        error: error instanceof Error ? error.message : '无法连接后端',
      })
    }
  },

  login: async (username, password) => {
    set({ authStatus: 'loading', error: null })
    try {
      await api.post('/api/auth/login', { username, password })
      const ok = await get().load()
      if (!ok) {
        set({ authStatus: 'guest' })
        return { ok: false, reason: 'unknown' }
      }
      clearIdentityCache()
      return { ok: true }
    } catch (error) {
      set({ authStatus: 'guest' })
      if (error instanceof ApiRequestError) {
        if (error.status === 403) return { ok: false, reason: 'frozen' }
        if (error.status === 401) return { ok: false, reason: 'bad-password' }
      }
      return { ok: false, reason: 'unknown' }
    }
  },

  logout: async () => {
    try {
      await api.post('/api/auth/logout')
    } finally {
      set({ ...EMPTY_DATA, authStatus: 'guest', loadStatus: 'idle', error: null })
      clearIdentityCache()
    }
  },

  endSession: async () => {
    await get().logout()
  },

  setCurrentUser: async (userId) => {
    const target = get().users.find((user) => user.id === userId)
    if (!target || target.status !== 'active') return false

    try {
      // 切换身份 = 结束当前会话 + 用共享演示口令重新登录目标账号
      await api.post('/api/auth/logout')
      await api.post('/api/auth/login', {
        username: target.username,
        password: DEMO_PASSWORD,
      })
      const ok = await get().load()
      if (!ok) {
        set({ ...EMPTY_DATA, authStatus: 'guest' })
        return false
      }
      clearIdentityCache()
      return true
    } catch {
      set({ ...EMPTY_DATA, authStatus: 'guest', loadStatus: 'idle' })
      return false
    }
  },

  setActiveTeam: (teamId) => {
    const { members, teams, users, currentUserId } = get()
    if (currentUserId === null) return false
    const team = teams.find((candidate) => candidate.id === teamId)
    const user = users.find((candidate) => candidate.id === currentUserId)
    if (!team || !isMemberOf(members, currentUserId, teamId) || !canEnterTeam(team, user)) {
      return false
    }
    set({ activeTeamId: teamId })
    writeActiveTeam(currentUserId, teamId)
    return true
  },

  addUser: async (data) => {
    try {
      const result = await api.post<{ user: OrgUser }>('/api/users', data)
      await get().load()
      return result.user
    } catch (error) {
      if (error instanceof ApiRequestError) {
        if (error.code === 'no_team') return null
        if (error.code === 'username_taken') {
          throw new Error('Username already taken', { cause: error })
        }
      }
      throw error
    }
  },

  updateUser: async (id, patch, opts) => {
    const body = {
      ...patch,
      ...(patch.username !== undefined
        ? { currentPassword: opts?.currentPassword ?? '' }
        : {}),
    }
    await api.patch(`/api/users/${id}`, body)
    await get().load()
    if (patch.tableauUsername !== undefined && id === get().currentUserId) {
      clearIdentityCache()
    }
  },

  freezeUser: async (id, frozen) => {
    try {
      await api.post(`/api/users/${id}/status`, {
        status: frozen ? 'disabled' : 'active',
      })
      await get().load()
      return true
    } catch (error) {
      if (isConflict(error)) return false
      throw error
    }
  },

  deleteUser: async (id) => {
    await api.delete(`/api/users/${id}`)
    await get().load()
  },

  setUserPassword: async (id, newPassword) => {
    await api.post(`/api/users/${id}/password`, { newPassword })
    await get().load()
  },

  setOwnPassword: async (_id, currentPassword, newPassword) => {
    await api.post('/api/me/password', { currentPassword, newPassword })
    await get().load()
  },

  createTeam: async (data) => {
    const result = await api.post<{ team: OrgTeam }>('/api/teams', data)
    await get().load()
    return result.team
  },

  updateTeam: async (id, patch) => {
    await api.patch(`/api/teams/${id}`, patch)
    await get().load()
  },

  setTeamSuspended: async (id, suspended) => {
    try {
      await api.post(`/api/teams/${id}/status`, { suspended })
      await get().load()
      return true
    } catch (error) {
      if (isConflict(error)) return false
      throw error
    }
  },

  deleteTeam: async (id) => {
    try {
      await api.delete(`/api/teams/${id}`)
      await get().load()
      return true
    } catch (error) {
      if (isConflict(error)) return false
      throw error
    }
  },

  addMember: async (teamId, userId, role) => {
    await api.post(`/api/teams/${teamId}/members`, { userId, role })
    await get().load()
  },

  updateMember: async (teamId, userId, patch) => {
    await api.patch(`/api/teams/${teamId}/members/${userId}`, patch)
    await get().load()
  },

  removeMember: async (teamId, userId) => {
    try {
      await api.delete(`/api/teams/${teamId}/members/${userId}`)
      await get().load()
      return true
    } catch (error) {
      if (isConflict(error)) return false
      throw error
    }
  },
}))
