import type { DepartmentRow } from '@/lib/departments-api'
import { STORAGE_PREFIX } from '@/lib/storage-migration'
import type { OrgTeam, OrgUser, TeamMember, TeamRole, UserStatus } from '@/stores/org-store'

/**
 * 纯前端模式下的浏览器内 Mock API。
 *
 * 设计目标：
 *   - **默认零数据库、零后端**：`pnpm dev` 直接可用，所有用户/团队/部门数据存 localStorage；
 *   - 保持与 `src/lib/api-client.ts` 的 `/api` 约定一致，页面/store 不需要知道当前是 mock 还是真实后端；
 *   - 覆盖 v0.16 身份底座的全部接口，方便后续替换成真实 Fastify/PostgreSQL 实现。
 *
 * 切换真实后端：设置 `VITE_API_MODE=http`（见 `.env.example`），本文件不再接管 fetch。
 */

const MOCK_DB_KEY = `${STORAGE_PREFIX}:mock-db`
const MOCK_SESSION_KEY = `${STORAGE_PREFIX}:mock-session`
const LEGACY_SESSION_KEY = 'tableau-embed-hub:session'
const DEMO_PASSWORD = 'password'

type DepartmentStatus = 'active' | 'disabled'

interface MockDepartment {
  id: number
  code: string
  name: string
  description: string
  sortOrder: number
  status: DepartmentStatus
  adminUserId: number | null
  parentId: number | null
}

interface MockDb {
  users: OrgUser[]
  teams: OrgTeam[]
  members: TeamMember[]
  departments: MockDepartment[]
}

function seedDb(): MockDb {
  return {
    teams: [
      {
        id: 1,
        name: 'Acme HQ',
        slug: 'acme_hq',
        description: 'Headquarters workspace · default team of the Administrator',
        logo: 'building2',
        suspended: false,
      },
      {
        id: 2,
        name: 'Acme Analytics',
        slug: 'acme_analytics',
        description: 'Tableau workbooks, views and embedded analytics demos',
        logo: 'monitor-play',
        suspended: false,
      },
      {
        id: 3,
        name: 'Acme Data Platform',
        slug: 'acme_data_platform',
        description: 'Data platform & governance pipeline demos',
        logo: 'workflow',
        suspended: false,
      },
    ],
    users: [
      {
        id: 1,
        username: 'admin',
        name: 'Admin',
        email: 'admin@example.com',
        initials: 'AD',
        isSystemAdmin: true,
        status: 'active',
        createdAt: '2026-08-01T00:00:00.000Z',
        departmentId: 1,
      },
      {
        id: 2,
        username: 'alice.chen',
        name: 'Alice Chen',
        email: 'alice@example.com',
        initials: 'AC',
        isSystemAdmin: false,
        status: 'active',
        createdAt: '2026-08-02T00:00:00.000Z',
        departmentId: 2,
      },
      {
        id: 3,
        username: 'bob.martin',
        name: 'Bob Martin',
        email: 'bob@example.com',
        initials: 'BM',
        isSystemAdmin: false,
        status: 'active',
        createdAt: '2026-08-03T00:00:00.000Z',
        departmentId: 2,
      },
      {
        id: 4,
        username: 'carol.white',
        name: 'Carol White',
        email: 'carol@example.com',
        initials: 'CW',
        isSystemAdmin: false,
        status: 'disabled',
        createdAt: '2026-08-04T00:00:00.000Z',
        departmentId: 2,
      },
      {
        id: 5,
        username: 'dave.kim',
        name: 'Dave Kim',
        email: 'dave@example.com',
        initials: 'DK',
        isSystemAdmin: false,
        status: 'active',
        createdAt: '2026-08-05T00:00:00.000Z',
        departmentId: 2,
      },
      {
        id: 6,
        username: 'eve.torres',
        name: 'Eve Torres',
        email: 'eve@example.com',
        initials: 'ET',
        isSystemAdmin: false,
        status: 'disabled',
        createdAt: '2026-08-06T00:00:00.000Z',
        departmentId: 2,
      },
    ],
    members: [
      { id: '1:1', userId: 1, teamId: 1, role: 'team-admin', isDefault: true },
      { id: '2:1', userId: 1, teamId: 2, role: 'analyst', isDefault: false },
      { id: '3:1', userId: 1, teamId: 3, role: 'team-admin', isDefault: false },
      { id: '1:2', userId: 2, teamId: 1, role: 'analyst', isDefault: true },
      { id: '3:2', userId: 2, teamId: 3, role: 'viewer', isDefault: false },
      { id: '2:3', userId: 3, teamId: 2, role: 'team-admin', isDefault: true },
      { id: '1:3', userId: 3, teamId: 1, role: 'viewer', isDefault: false },
      { id: '1:4', userId: 4, teamId: 1, role: 'viewer', isDefault: true },
      { id: '3:5', userId: 5, teamId: 3, role: 'analyst', isDefault: true },
      { id: '3:6', userId: 6, teamId: 3, role: 'viewer', isDefault: true },
    ],
    departments: [
      {
        id: 1,
        code: 'ROOT',
        name: '总部',
        description: '根部门（总部）',
        sortOrder: 0,
        status: 'active',
        adminUserId: null,
        parentId: null,
      },
      {
        id: 2,
        code: 'NA',
        name: '未分配',
        description: '默认归属部门（未手动分配的用户）',
        sortOrder: 10,
        status: 'active',
        adminUserId: null,
        parentId: 1,
      },
    ],
  }
}

function cloneSeed(): MockDb {
  return JSON.parse(JSON.stringify(seedDb())) as MockDb
}

function localStorageOrNull(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

function sessionStorageOrNull(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null
  } catch {
    return null
  }
}

function readDb(): MockDb {
  const storage = localStorageOrNull()
  if (storage) {
    try {
      const raw = storage.getItem(MOCK_DB_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<MockDb>
        if (
          Array.isArray(parsed.users) &&
          Array.isArray(parsed.teams) &&
          Array.isArray(parsed.members) &&
          Array.isArray(parsed.departments)
        ) {
          return parsed as MockDb
        }
      }
    } catch {
      /* 损坏的本地数据直接重建 */
    }
  }
  const seeded = cloneSeed()
  writeDb(seeded)
  return seeded
}

function writeDb(db: MockDb): void {
  try {
    localStorageOrNull()?.setItem(MOCK_DB_KEY, JSON.stringify(db))
  } catch {
    /* localStorage 不可用时只保留内存视图（每次请求会重新 seed） */
  }
}

function readSessionUserId(): number | null {
  const storage = sessionStorageOrNull()
  const raw = storage?.getItem(MOCK_SESSION_KEY) ?? storage?.getItem(LEGACY_SESSION_KEY)
  const id = raw ? Number(raw) : NaN
  return Number.isInteger(id) && id > 0 ? id : null
}

function writeSessionUserId(userId: number): void {
  sessionStorageOrNull()?.setItem(MOCK_SESSION_KEY, String(userId))
  // 兼容旧截图脚本使用的旧 key；新会话以 MOCK_SESSION_KEY 为准
  sessionStorageOrNull()?.setItem(LEGACY_SESSION_KEY, String(userId))
}

function clearSessionUserId(): void {
  sessionStorageOrNull()?.removeItem(MOCK_SESSION_KEY)
  sessionStorageOrNull()?.removeItem(LEGACY_SESSION_KEY)
}

class MockHttpError extends Error {
  status: number
  code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

function fail(status: number, code: string, message: string): never {
  throw new MockHttpError(status, code, message)
}

function json(data: unknown, status = 200): Response {
  return new Response(data === undefined ? null : JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function empty(status = 204): Response {
  return new Response(null, { status })
}

function bodyOf(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
}

function nextId(rows: Array<{ id: number }>): number {
  return rows.length === 0 ? 1 : Math.max(...rows.map((row) => row.id)) + 1
}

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

function userView(db: MockDb, user: OrgUser): OrgUser {
  const department = db.departments.find((item) => item.id === user.departmentId)
  return {
    ...user,
    departmentId: user.departmentId ?? null,
    departmentName: department?.name ?? null,
    isDepartmentAdmin: db.departments.some((item) => item.adminUserId === user.id),
  }
}

function requireUser(db: MockDb): OrgUser {
  const userId = readSessionUserId()
  const user = db.users.find((item) => item.id === userId)
  if (!user) fail(401, 'unauthenticated', '会话已失效，请重新登录')
  return user
}

function requireSystemAdmin(db: MockDb): OrgUser {
  const user = requireUser(db)
  if (!user.isSystemAdmin) fail(403, 'forbidden', '仅系统管理员可执行该操作')
  return user
}

function findTeamAdmin(db: MockDb, userId: number, teamId: number): boolean {
  return db.members.some(
    (member) =>
      member.userId === userId && member.teamId === teamId && member.role === 'team-admin',
  )
}

function requireTeamAdmin(db: MockDb, teamId: number): OrgUser {
  const user = requireUser(db)
  if (user.isSystemAdmin || findTeamAdmin(db, user.id, teamId)) return user
  fail(403, 'forbidden', '仅系统管理员或该团队管理员可执行该操作')
}

function defaultTeamId(db: MockDb): number | null {
  return db.teams.length === 0 ? null : Math.min(...db.teams.map((team) => team.id))
}

function unassignedDepartmentId(db: MockDb): number | null {
  return (
    db.departments.find((department) => department.code === 'NA')?.id ??
    db.departments.find((department) => department.parentId === null)?.id ??
    null
  )
}

function departmentById(db: MockDb, id: number): MockDepartment {
  const department = db.departments.find((item) => item.id === id)
  if (!department) fail(404, 'department_not_found', '部门不存在')
  return department
}

function departmentDepth(db: MockDb, department: MockDepartment): number {
  let depth = 0
  let cursor = department
  const seen = new Set<number>()
  while (cursor.parentId !== null && !seen.has(cursor.id)) {
    seen.add(cursor.id)
    const parent = db.departments.find((item) => item.id === cursor.parentId)
    if (!parent) break
    depth += 1
    cursor = parent
  }
  return depth
}

function departmentChildren(db: MockDb, id: number): MockDepartment[] {
  return db.departments.filter((department) => department.parentId === id)
}

function subtreeDepartmentIds(db: MockDb, id: number): Set<number> {
  const out = new Set<number>()
  const stack = [id]
  while (stack.length > 0) {
    const current = stack.pop()!
    if (out.has(current)) continue
    out.add(current)
    for (const child of departmentChildren(db, current)) stack.push(child.id)
  }
  return out
}

function departmentView(db: MockDb, department: MockDepartment): DepartmentRow {
  const admin = db.users.find((user) => user.id === department.adminUserId)
  return {
    id: department.id,
    parentId: department.parentId,
    code: department.code,
    name: department.name,
    description: department.description,
    depth: departmentDepth(db, department),
    sortOrder: department.sortOrder,
    status: department.status,
    isRoot: department.parentId === null,
    memberCount: db.users.filter((user) => user.departmentId === department.id).length,
    adminUserId: department.adminUserId,
    adminName: admin?.name ?? null,
  }
}

function orderedDepartmentRows(db: MockDb): DepartmentRow[] {
  const rows = db.departments
    .map((department) => departmentView(db, department))
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
  const children = new Map<number | null, DepartmentRow[]>()
  for (const row of rows) {
    const list = children.get(row.parentId) ?? []
    list.push(row)
    children.set(row.parentId, list)
  }
  const out: DepartmentRow[] = []
  const walk = (parentId: number | null) => {
    for (const row of children.get(parentId) ?? []) {
      out.push(row)
      walk(row.id)
    }
  }
  walk(null)
  return out
}

function visibleDepartmentIds(db: MockDb, userId: number): Set<number> {
  const ids = new Set<number>()
  for (const department of db.departments) {
    if (department.adminUserId === userId) {
      for (const id of subtreeDepartmentIds(db, department.id)) ids.add(id)
    }
  }
  return ids
}

function normalizeVisibleDepartments(db: MockDb, ids: Set<number>): DepartmentRow[] {
  const rows = orderedDepartmentRows(db)
    .filter((row) => ids.has(row.id))
    .map((row) => ({ ...row }))
  const byId = new Map(rows.map((row) => [row.id, row]))
  for (const row of rows) {
    if (row.parentId !== null && !ids.has(row.parentId)) row.parentId = null
  }
  for (const row of rows) {
    let depth = 0
    let parentId = row.parentId
    while (parentId !== null && byId.has(parentId)) {
      depth += 1
      parentId = byId.get(parentId)!.parentId
    }
    row.depth = depth
    row.isRoot = row.parentId === null
  }
  return rows
}

function snapshot(db: MockDb): {
  me: OrgUser
  users: OrgUser[]
  teams: OrgTeam[]
  members: TeamMember[]
} {
  const me = requireUser(db)
  return {
    me: userView(db, me),
    users: db.users.map((user) => userView(db, user)),
    teams: db.teams,
    members: db.members,
  }
}

function uniqueUsername(db: MockDb, username: string, excludeId?: number): boolean {
  return !db.users.some(
    (user) =>
      user.id !== excludeId && user.username.toLowerCase() === username.toLowerCase(),
  )
}

function otherActiveAdmins(db: MockDb, excludeId: number): number {
  return db.users.filter(
    (user) => user.isSystemAdmin && user.status === 'active' && user.id !== excludeId,
  ).length
}

function assertUsername(username: string): string {
  const value = username.trim()
  if (!/^[A-Za-z0-9_.@-]{2,64}$/.test(value)) {
    fail(400, 'invalid_body', '登录名只能包含字母、数字、_ . @ -，长度 2–64')
  }
  return value
}

function assertTableauUsername(value: unknown): string | null {
  if (value === undefined || value === null || value === '') return null
  const trimmed = String(value).trim()
  if (!/^[A-Za-z0-9_.@\\-]{2,128}$/.test(trimmed)) {
    fail(400, 'invalid_tableau_username', 'Tableau 登录名格式不正确')
  }
  return trimmed
}

function assertUniqueTableauUsername(
  db: MockDb,
  tableauUsername: string | null,
  excludeId?: number,
): void {
  if (tableauUsername === null) return
  if (
    db.users.some(
      (item) =>
        item.id !== excludeId &&
        item.tableauUsername?.toLowerCase() === tableauUsername.toLowerCase(),
    )
  ) {
    fail(409, 'tableau_username_taken', '该 Tableau 用户已绑定到其它账号')
  }
}

function createUser(db: MockDb, body: Record<string, unknown>): { user: OrgUser; member: TeamMember } {
  requireSystemAdmin(db)
  const username = assertUsername(String(body.username ?? ''))
  if (!uniqueUsername(db, username)) fail(409, 'username_taken', '登录名已被占用')
  const name = String(body.name ?? '').trim()
  if (!name) fail(400, 'invalid_body', '请输入姓名')
  const email = String(body.email ?? '').trim()
  if (!email.includes('@')) fail(400, 'invalid_body', '邮箱格式不正确')
  const team =
    db.teams.find((item) => item.id === Number(body.teamId)) ??
    db.teams.slice().sort((a, b) => a.id - b.id)[0]
  if (!team) fail(409, 'no_team', '还没有任何团队，不能创建用户；请先创建团队')
  const departmentId =
    body.departmentId === undefined ? unassignedDepartmentId(db) : Number(body.departmentId)
  if (departmentId === null || !db.departments.some((item) => item.id === departmentId)) {
    fail(409, 'department_not_found', '所选部门不存在')
  }
  const tableauUsername = assertTableauUsername(body.tableauUsername)
  assertUniqueTableauUsername(db, tableauUsername)
  const user: OrgUser = {
    id: nextId(db.users),
    username,
    name,
    email,
    initials: initialsOf(name),
    isSystemAdmin: body.isSystemAdmin === true,
    status: (body.status === 'disabled' ? 'disabled' : 'active') as UserStatus,
    createdAt: new Date().toISOString(),
    departmentId,
    tableauUsername,
  }
  db.users.push(user)
  const member: TeamMember = {
    id: `${team.id}:${user.id}`,
    userId: user.id,
    teamId: team.id,
    role: (body.role === 'team-admin' || body.role === 'analyst' ? body.role : 'viewer') as TeamRole,
    isDefault: true,
  }
  db.members.push(member)
  writeDb(db)
  return { user: userView(db, user), member }
}

function patchUser(db: MockDb, id: number, body: Record<string, unknown>): OrgUser {
  const me = requireUser(db)
  const target = db.users.find((user) => user.id === id)
  if (!target) fail(404, 'not_found', '用户不存在')
  const isSelf = target.id === me.id
  const isAdmin = me.isSystemAdmin
  if (!isAdmin && !isSelf) fail(403, 'forbidden', '只能修改自己的资料')
  if (
    !isAdmin &&
    (body.isSystemAdmin !== undefined ||
      body.status !== undefined ||
      body.departmentId !== undefined ||
      body.tableauUsername !== undefined)
  ) {
    fail(403, 'forbidden', '只有系统管理员可以修改账号状态、系统管理员身份、所属部门或 Tableau 绑定')
  }
  if (body.username !== undefined) {
    if (!isSelf) fail(403, 'forbidden', '登录名只能由本人修改')
    if (body.currentPassword !== DEMO_PASSWORD) {
      fail(403, 'forbidden', '当前口令不正确，无法修改登录名')
    }
    const username = assertUsername(String(body.username))
    if (!uniqueUsername(db, username, id)) fail(409, 'username_taken', '登录名已被占用')
    target.username = username
  }
  if (body.name !== undefined) {
    const name = String(body.name).trim()
    if (!name) fail(400, 'invalid_body', '请输入姓名')
    target.name = name
    target.initials = initialsOf(name)
  }
  if (body.email !== undefined) {
    const email = String(body.email).trim()
    if (!email.includes('@')) fail(400, 'invalid_body', '邮箱格式不正确')
    target.email = email
  }
  if (body.status !== undefined) {
    if (body.status === 'disabled' && isSelf) fail(409, 'cannot_freeze_self', '不能冻结自己')
    if (body.status === 'disabled' && target.isSystemAdmin && otherActiveAdmins(db, target.id) === 0) {
      fail(409, 'last_admin', '不能移除或冻结最后一个可用的系统管理员')
    }
    target.status = body.status === 'disabled' ? 'disabled' : 'active'
  }
  if (body.isSystemAdmin !== undefined) {
    if (target.isSystemAdmin && body.isSystemAdmin === false && otherActiveAdmins(db, target.id) === 0) {
      fail(409, 'last_admin', '不能移除或冻结最后一个可用的系统管理员')
    }
    target.isSystemAdmin = body.isSystemAdmin === true
  }
  if (body.departmentId !== undefined) {
    const departmentId =
      body.departmentId === null ? unassignedDepartmentId(db) : Number(body.departmentId)
    if (departmentId === null || !db.departments.some((item) => item.id === departmentId)) {
      fail(404, 'not_found', '部门不存在')
    }
    target.departmentId = departmentId
  }
  if (body.tableauUsername !== undefined) {
    const tableauUsername = assertTableauUsername(body.tableauUsername)
    assertUniqueTableauUsername(db, tableauUsername, id)
    target.tableauUsername = tableauUsername
  }
  writeDb(db)
  return userView(db, target)
}

function patchTeam(db: MockDb, id: number, body: Record<string, unknown>): OrgTeam {
  requireTeamAdmin(db, id)
  const team = db.teams.find((item) => item.id === id)
  if (!team) fail(404, 'not_found', '团队不存在')
  if (body.name !== undefined) team.name = String(body.name).trim()
  if (body.description !== undefined) team.description = String(body.description).trim()
  if (body.logo !== undefined) team.logo = String(body.logo)
  writeDb(db)
  return team
}

function addTeamMember(db: MockDb, teamId: number, body: Record<string, unknown>): TeamMember {
  requireTeamAdmin(db, teamId)
  const team = db.teams.find((item) => item.id === teamId)
  if (!team) fail(404, 'not_found', '团队不存在')
  const user = db.users.find((item) => item.id === Number(body.userId))
  if (!user) fail(404, 'not_found', '用户不存在')
  if (db.members.some((member) => member.teamId === teamId && member.userId === user.id)) {
    fail(409, 'member_exists', '该用户已在此团队中')
  }
  const role = (body.role === 'team-admin' || body.role === 'analyst' ? body.role : 'viewer') as TeamRole
  const member: TeamMember = {
    id: `${teamId}:${user.id}`,
    userId: user.id,
    teamId,
    role,
    isDefault: db.members.every((item) => item.userId !== user.id),
  }
  db.members.push(member)
  writeDb(db)
  return member
}

function updateTeamMember(
  db: MockDb,
  teamId: number,
  userId: number,
  body: Record<string, unknown>,
): TeamMember {
  requireTeamAdmin(db, teamId)
  const member = db.members.find((item) => item.teamId === teamId && item.userId === userId)
  if (!member) fail(404, 'not_found', '成员不存在')
  if (body.role !== undefined) {
    member.role = (body.role === 'team-admin' || body.role === 'analyst' ? body.role : 'viewer') as TeamRole
  }
  if (body.isDefault === true) {
    for (const item of db.members) {
      if (item.userId === userId) item.isDefault = item.teamId === teamId
    }
  }
  writeDb(db)
  return member
}

function removeTeamMember(db: MockDb, teamId: number, userId: number): void {
  requireTeamAdmin(db, teamId)
  const memberships = db.members.filter((item) => item.userId === userId)
  if (memberships.length <= 1) fail(409, 'last_team', '不能移除该用户的最后一个团队')
  db.members = db.members.filter((item) => !(item.teamId === teamId && item.userId === userId))
  writeDb(db)
}

function listDepartmentsResponse(db: MockDb): {
  departments: DepartmentRow[]
  rootId: number | null
  unassignedId: number | null
} {
  const me = requireUser(db)
  if (me.isSystemAdmin) {
    return {
      departments: orderedDepartmentRows(db),
      rootId: db.departments.find((item) => item.parentId === null)?.id ?? null,
      unassignedId: unassignedDepartmentId(db),
    }
  }
  const visibleIds = visibleDepartmentIds(db, me.id)
  if (visibleIds.size === 0) return { departments: [], rootId: null, unassignedId: null }
  const departments = normalizeVisibleDepartments(db, visibleIds)
  return {
    departments,
    rootId: departments.find((item) => item.parentId === null)?.id ?? null,
    unassignedId: null,
  }
}

function createDepartment(db: MockDb, body: Record<string, unknown>): DepartmentRow {
  requireSystemAdmin(db)
  const code = String(body.code ?? '').trim()
  if (!/^[A-Za-z0-9_.-]{1,64}$/.test(code)) {
    fail(400, 'department_code_invalid', '部门编码只能是 1-64 位字母、数字或 _ . -')
  }
  const name = String(body.name ?? '').trim()
  if (!name) fail(400, 'department_name_required', '部门名称不能为空')
  const parentId =
    body.parentId === undefined || body.parentId === null ? null : Number(body.parentId)
  if (parentId === null) {
    if (db.departments.some((item) => item.parentId === null)) {
      fail(409, 'department_root_exists', '根部门已存在，不能新建第二个根部门')
    }
  } else {
    departmentById(db, parentId)
  }
  if (db.departments.some((item) => item.code.toLowerCase() === code.toLowerCase())) {
    fail(409, 'department_code_taken', `部门编码已存在：${code}`)
  }
  if (
    db.departments.some(
      (item) => item.parentId === parentId && item.name === name,
    )
  ) {
    fail(409, 'department_name_exists', `同层级下已存在同名部门：${name}`)
  }
  const adminUserId =
    body.adminUserId === undefined || body.adminUserId === null
      ? null
      : Number(body.adminUserId)
  if (adminUserId !== null && !db.users.some((user) => user.id === adminUserId)) {
    fail(400, 'department_admin_not_found', '部门管理员账号不存在')
  }
  const department: MockDepartment = {
    id: nextId(db.departments),
    code,
    name,
    description: String(body.description ?? '').trim(),
    sortOrder: Number(body.sortOrder ?? 0),
    status: 'active',
    adminUserId,
    parentId,
  }
  db.departments.push(department)
  writeDb(db)
  return departmentView(db, department)
}

function patchDepartment(db: MockDb, id: number, body: Record<string, unknown>): DepartmentRow {
  requireSystemAdmin(db)
  const department = departmentById(db, id)
  if (body.name !== undefined) {
    const name = String(body.name).trim()
    if (!name) fail(400, 'department_name_required', '部门名称不能为空')
    if (
      db.departments.some(
        (item) => item.id !== id && item.parentId === department.parentId && item.name === name,
      )
    ) {
      fail(409, 'department_name_exists', `同层级下已存在同名部门：${name}`)
    }
    department.name = name
  }
  if (body.description !== undefined) department.description = String(body.description).trim()
  if (body.status !== undefined) {
    if (body.status !== 'active' && body.status !== 'disabled') {
      fail(400, 'department_status_invalid', '状态只能是 active 或 disabled')
    }
    department.status = body.status
  }
  if (body.adminUserId !== undefined) {
    const adminUserId = body.adminUserId === null ? null : Number(body.adminUserId)
    if (adminUserId !== null && !db.users.some((user) => user.id === adminUserId)) {
      fail(400, 'department_admin_not_found', '部门管理员账号不存在')
    }
    department.adminUserId = adminUserId
  }
  writeDb(db)
  return departmentView(db, department)
}

function patchDepartmentMove(db: MockDb, id: number, body: Record<string, unknown>): DepartmentRow {
  requireSystemAdmin(db)
  const department = departmentById(db, id)
  if (department.parentId === null) fail(400, 'department_root_locked', '根部门（总部）不能移动')
  const parentId = Number(body.parentId)
  if (!Number.isInteger(parentId)) fail(400, 'invalid_body', '请选择新的上级部门')
  if (parentId === id) fail(400, 'department_move_self', '不能把部门挂到自己下面')
  departmentById(db, parentId)
  if (subtreeDepartmentIds(db, id).has(parentId)) {
    fail(400, 'department_move_cycle', '不能把部门挂到自己的子部门下面')
  }
  if (
    db.departments.some(
      (item) => item.id !== id && item.parentId === parentId && item.name === department.name,
    )
  ) {
    fail(409, 'department_name_exists', `目标层级下已存在同名部门：${department.name}`)
  }
  department.parentId = parentId
  writeDb(db)
  return departmentView(db, department)
}

function deleteDepartment(db: MockDb, id: number): void {
  requireSystemAdmin(db)
  const department = departmentById(db, id)
  if (department.parentId === null) fail(409, 'department_root_locked', '根部门（总部）不能删除')
  if (departmentChildren(db, id).length > 0) {
    fail(409, 'department_has_children', '该部门下还有子部门，不能删除（可先停用）')
  }
  if (db.users.some((user) => user.departmentId === id)) {
    fail(409, 'department_has_members', '该部门下还有成员，不能删除（请先把成员移到别处）')
  }
  db.departments = db.departments.filter((item) => item.id !== id)
  writeDb(db)
}

function assignUserDepartment(
  db: MockDb,
  body: Record<string, unknown>,
): void {
  requireSystemAdmin(db)
  const user = db.users.find((item) => item.id === Number(body.userId))
  if (!user) fail(400, 'user_not_found', '账号不存在')
  const target =
    body.departmentId === null || body.departmentId === undefined
      ? unassignedDepartmentId(db)
      : Number(body.departmentId)
  if (target === null || !db.departments.some((item) => item.id === target)) {
    fail(400, 'department_not_found', '目标部门不存在')
  }
  user.departmentId = target
  writeDb(db)
}

function bulkUpdateDepartmentUsers(db: MockDb, body: Record<string, unknown>): number {
  requireSystemAdmin(db)
  const ids = Array.isArray(body.userIds) ? body.userIds.map(Number).filter(Number.isInteger) : []
  if (ids.length === 0) fail(400, 'invalid_body', '请选择要操作的用户')
  const action = String(body.action ?? '')
  let updated = 0
  for (const id of ids) {
    const user = db.users.find((item) => item.id === id)
    if (!user) continue
    if (action === 'department') {
      const target = Number(body.departmentId)
      if (!db.departments.some((item) => item.id === target)) {
        fail(400, 'department_not_found', '目标部门不存在')
      }
      user.departmentId = target
    } else {
      const status = action === 'freeze' ? 'disabled' : body.status
      if (status !== 'active' && status !== 'disabled') {
        fail(400, 'invalid_status', '状态只能是 active 或 disabled')
      }
      if (status === 'disabled' && user.isSystemAdmin) {
        fail(403, 'forbidden', '系统管理员账号不支持批量停用/冻结')
      }
      user.status = status
    }
    updated++
  }
  writeDb(db)
  return updated
}

function dispatch(method: string, path: string, input: unknown, search = ''): Response {
  const db = readDb()
  const body = bodyOf(input)

  if (path === '/api/health' && method === 'GET') {
    return json({ ok: true, service: 'mock-api' })
  }

  if (path === '/api/auth/login' && method === 'POST') {
    const username = String(body.username ?? '').trim().toLowerCase()
    const user = db.users.find((item) => item.username.toLowerCase() === username)
    if (!user || body.password !== DEMO_PASSWORD) {
      fail(401, 'unauthenticated', '用户名或密码错误')
    }
    if (user.status !== 'active') fail(403, 'account_frozen', '该账号已被冻结，无法登录')
    writeSessionUserId(user.id)
    return json({ user: userView(db, user) })
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    clearSessionUserId()
    return empty()
  }

  if (path === '/api/auth/me' && method === 'GET') {
    return json({ user: userView(db, requireUser(db)) })
  }

  if (path === '/api/org' && method === 'GET') {
    return json(snapshot(db))
  }

  if (path === '/api/users' && method === 'POST') {
    const result = createUser(db, body)
    return json(result, 201)
  }

  const userMatch = path.match(/^\/api\/users\/(\d+)$/)
  if (userMatch) {
    const id = Number(userMatch[1])
    if (method === 'PATCH') return json({ user: patchUser(db, id, body) })
    if (method === 'DELETE') {
      const me = requireSystemAdmin(db)
      const target = db.users.find((user) => user.id === id)
      if (!target) fail(404, 'not_found', '用户不存在')
      if (target.id === me.id) fail(409, 'cannot_delete_self', '不能删除当前登录用户')
      if (target.isSystemAdmin && otherActiveAdmins(db, target.id) === 0) {
        fail(409, 'last_admin', '不能删除最后一个可用的系统管理员')
      }
      db.users = db.users.filter((user) => user.id !== id)
      db.members = db.members.filter((member) => member.userId !== id)
      writeDb(db)
      return empty()
    }
  }

  const userStatusMatch = path.match(/^\/api\/users\/(\d+)\/status$/)
  if (userStatusMatch && method === 'POST') {
    const me = requireSystemAdmin(db)
    const id = Number(userStatusMatch[1])
    const target = db.users.find((user) => user.id === id)
    if (!target) fail(404, 'not_found', '用户不存在')
    if (body.status === 'disabled') {
      if (target.id === me.id) fail(409, 'cannot_freeze_self', '不能冻结自己')
      if (target.isSystemAdmin && otherActiveAdmins(db, target.id) === 0) {
        fail(409, 'last_admin', '不能冻结最后一个可用的系统管理员')
      }
    }
    target.status = body.status === 'disabled' ? 'disabled' : 'active'
    writeDb(db)
    return json({ user: userView(db, target) })
  }

  const userPasswordMatch = path.match(/^\/api\/users\/(\d+)\/password$/)
  if (userPasswordMatch && method === 'POST') {
    requireSystemAdmin(db)
    const target = db.users.find((user) => user.id === Number(userPasswordMatch[1]))
    if (!target) fail(404, 'not_found', '用户不存在')
    target.passwordUpdatedAt = new Date().toISOString()
    writeDb(db)
    return json({ passwordUpdatedAt: target.passwordUpdatedAt })
  }

  if (path === '/api/me/password' && method === 'POST') {
    const me = requireUser(db)
    if (body.currentPassword !== DEMO_PASSWORD) fail(401, 'unauthenticated', '当前口令不正确')
    me.passwordUpdatedAt = new Date().toISOString()
    writeDb(db)
    return json({ passwordUpdatedAt: me.passwordUpdatedAt })
  }

  if (path === '/api/teams' && method === 'POST') {
    const me = requireSystemAdmin(db)
    const name = String(body.name ?? '').trim()
    const slug = String(body.slug ?? '').trim()
    if (!name) fail(400, 'invalid_body', '请输入团队名称')
    if (!/^[A-Za-z0-9_]+$/.test(slug)) fail(400, 'invalid_body', 'slug 只能包含字母、数字、下划线')
    if (db.teams.some((team) => team.slug === slug)) fail(409, 'slug_taken', '团队 slug 已被占用')
    const team: OrgTeam = {
      id: nextId(db.teams),
      name,
      slug,
      description: String(body.description ?? '').trim(),
      logo: String(body.logo ?? 'building2'),
      suspended: false,
    }
    db.teams.push(team)
    const member: TeamMember = {
      id: `${team.id}:${me.id}`,
      userId: me.id,
      teamId: team.id,
      role: 'team-admin',
      isDefault: db.members.every((item) => item.userId !== me.id),
    }
    db.members.push(member)
    writeDb(db)
    return json({ team, member }, 201)
  }

  const teamMatch = path.match(/^\/api\/teams\/(\d+)$/)
  if (teamMatch) {
    const id = Number(teamMatch[1])
    if (method === 'PATCH') return json({ team: patchTeam(db, id, body) })
    if (method === 'DELETE') {
      requireSystemAdmin(db)
      const team = db.teams.find((item) => item.id === id)
      if (!team) fail(404, 'not_found', '团队不存在')
      if (defaultTeamId(db) === id) fail(409, 'default_team_locked', '默认团队不可删除')
      const affected = db.members.filter((member) => member.teamId === id).map((member) => member.userId)
      if (affected.some((userId) => db.members.filter((member) => member.userId === userId).length <= 1)) {
        fail(409, 'orphaned_users', '该团队里有人只属于这个团队，删除会让其失去全部团队')
      }
      db.teams = db.teams.filter((item) => item.id !== id)
      db.members = db.members.filter((member) => member.teamId !== id)
      writeDb(db)
      return empty()
    }
  }

  const teamStatusMatch = path.match(/^\/api\/teams\/(\d+)\/status$/)
  if (teamStatusMatch && method === 'POST') {
    requireSystemAdmin(db)
    const id = Number(teamStatusMatch[1])
    const team = db.teams.find((item) => item.id === id)
    if (!team) fail(404, 'not_found', '团队不存在')
    if (body.suspended === true && defaultTeamId(db) === id) {
      fail(409, 'default_team_locked', '默认团队不可冻结')
    }
    team.suspended = body.suspended === true
    writeDb(db)
    return json({ team })
  }

  const teamMembersMatch = path.match(/^\/api\/teams\/(\d+)\/members$/)
  if (teamMembersMatch && method === 'POST') {
    return json({ member: addTeamMember(db, Number(teamMembersMatch[1]), body) }, 201)
  }

  const teamMemberMatch = path.match(/^\/api\/teams\/(\d+)\/members\/(\d+)$/)
  if (teamMemberMatch) {
    const teamId = Number(teamMemberMatch[1])
    const userId = Number(teamMemberMatch[2])
    if (method === 'PATCH') return json({ member: updateTeamMember(db, teamId, userId, body) })
    if (method === 'DELETE') {
      removeTeamMember(db, teamId, userId)
      return empty()
    }
  }

  if (path === '/api/departments' && method === 'GET') {
    return json(listDepartmentsResponse(db))
  }
  if (path === '/api/departments' && method === 'POST') {
    return json({ department: createDepartment(db, body) }, 201)
  }

  const departmentUsersMatch = path.match(/^\/api\/departments\/(\d+)\/users$/)
  if (departmentUsersMatch && method === 'GET') {
    const id = Number(departmentUsersMatch[1])
    const me = requireUser(db)
    if (!me.isSystemAdmin && !visibleDepartmentIds(db, me.id).has(id)) {
      fail(403, 'forbidden', '无权查看该部门')
    }
    const department = departmentById(db, id)
    const rows = db.users.filter((user) => user.departmentId === id)
    const admin = department.adminUserId
      ? db.users.find((user) => user.id === department.adminUserId)
      : null
    if (admin && !rows.some((user) => user.id === admin.id)) rows.unshift(admin)
    const pageSize = Math.min(Math.max(Number(new URLSearchParams(search).get('pageSize')) || 10, 1), 100)
    const page = Math.max(Number(new URLSearchParams(search).get('page')) || 1, 1)
    const from = Math.min((page - 1) * pageSize, rows.length)
    return json({
      users: rows.slice(from, from + pageSize).map((user) => ({
        ...userView(db, user),
        isAdmin: user.id === department.adminUserId,
      })),
      total: rows.length,
      page,
      page_size: pageSize,
    })
  }

  const departmentMatch = path.match(/^\/api\/departments\/(\d+)$/)
  if (departmentMatch) {
    const id = Number(departmentMatch[1])
    if (method === 'PATCH') return json({ department: patchDepartment(db, id, body) })
    if (method === 'DELETE') {
      deleteDepartment(db, id)
      return empty()
    }
  }

  const departmentMoveMatch = path.match(/^\/api\/departments\/(\d+)\/move$/)
  if (departmentMoveMatch && method === 'POST') {
    return json({ department: patchDepartmentMove(db, Number(departmentMoveMatch[1]), body) })
  }

  if (path === '/api/departments/bulk-users' && method === 'POST') {
    return json({ ok: true, updated: bulkUpdateDepartmentUsers(db, body) })
  }

  if (path === '/api/departments/assign' && method === 'POST') {
    assignUserDepartment(db, body)
    return json({ ok: true })
  }

  fail(404, 'not_found', `Mock API 未实现：${method} ${path}`)
}

/**
 * 安装浏览器内 Mock API。默认启用；`VITE_API_MODE=http` 时交给真实后端。
 */
export function installMockApi(): void {
  if (import.meta.env.VITE_API_MODE === 'http') return
  if (typeof window === 'undefined' || window.__TEH_MOCK_API_INSTALLED__) return
  window.__TEH_MOCK_API_INSTALLED__ = true
  const originalFetch = window.fetch.bind(window)

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const request = input instanceof Request ? input : null
    const rawUrl = request ? request.url : String(input)
    const url = new URL(rawUrl, window.location.href)
    if (url.origin !== window.location.origin || !url.pathname.startsWith('/api/')) {
      return originalFetch(input as RequestInfo, init)
    }
    try {
      const method = (init?.method ?? request?.method ?? 'GET').toUpperCase()
      let text = ''
      if (init?.body != null) {
        text = typeof init.body === 'string' ? init.body : ''
      } else if (request) {
        text = await request.clone().text()
      }
      let body: unknown = undefined
      if (text !== '') {
        try {
          body = JSON.parse(text)
        } catch {
          body = undefined
        }
      }
      return dispatch(method, url.pathname, body, url.search)
    } catch (error) {
      if (error instanceof MockHttpError) {
        return json({ error: { code: error.code, message: error.message } }, error.status)
      }
      return json(
        {
          error: {
            code: 'internal',
            message: error instanceof Error ? error.message : 'Mock API 内部错误',
          },
        },
        500,
      )
    }
  }
}

declare global {
  interface Window {
    __TEH_MOCK_API_INSTALLED__?: boolean
  }
}
