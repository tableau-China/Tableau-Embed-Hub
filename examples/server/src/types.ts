import type { PoolClient } from 'pg'

export type UserStatus = 'active' | 'disabled'
export type TeamRole = 'team-admin' | 'analyst' | 'viewer'

export interface ApiUser {
  id: number
  username: string
  name: string
  email: string
  initials: string
  isSystemAdmin: boolean
  status: UserStatus
  createdAt: string
  passwordUpdatedAt?: string
  /** 所属部门（core.departments.id）；每个用户都有一个部门（默认未分配 NA） */
  departmentId?: number | null
  /** 所属部门名称，列表接口顺带返回，省一次 join */
  departmentName?: string | null
  /** 是否是任一部门的部门管理员（可只读进入部门页） */
  isDepartmentAdmin?: boolean
  /** 绑定的 Tableau Server / Cloud 站点登录名（JWT sub）；NULL = 使用默认嵌入用户 */
  tableauUsername?: string | null
}

export interface ApiTeam {
  id: number
  name: string
  slug: string
  description: string
  logo: string
  suspended: boolean
}

export interface ApiMember {
  id: string
  userId: number
  teamId: number
  role: TeamRole
  isDefault: boolean
}

export interface DbUserRow {
  id: number
  username: string
  name: string
  email: string
  initials: string
  is_system_admin: boolean
  status: UserStatus
  created_at: Date
  password_updated_at: Date | null
  department_id?: number | null
  department_name?: string | null
  tableau_username?: string | null
}

export interface DbTeamRow {
  id: number
  name: string
  slug: string
  description: string
  logo: string
  suspended: boolean
}

export interface DbMemberRow {
  team_id: number
  user_id: number
  role: TeamRole
  is_default: boolean
}

/** 把数据库行映射成前端 OrgUser 的形状（时间统一 ISO 字符串）。 */
export function toApiUser(row: DbUserRow): ApiUser {
  return {
    id: row.id,
    username: row.username,
    name: row.name,
    email: row.email,
    initials: row.initials,
    isSystemAdmin: row.is_system_admin,
    status: row.status,
    createdAt: row.created_at.toISOString(),
    ...(row.password_updated_at
      ? { passwordUpdatedAt: row.password_updated_at.toISOString() }
      : {}),
    departmentId: row.department_id ?? null,
    departmentName: row.department_name ?? null,
    tableauUsername: row.tableau_username ?? null,
  }
}

export function toApiTeam(row: DbTeamRow): ApiTeam {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    logo: row.logo,
    suspended: row.suspended,
  }
}

export function toApiMember(row: DbMemberRow): ApiMember {
  return {
    id: `${row.team_id}:${row.user_id}`,
    userId: row.user_id,
    teamId: row.team_id,
    role: row.role,
    isDefault: row.is_default,
  }
}

/** 事务里按 id 锁一行用户；不存在直接 404。 */
export async function lockUser(
  client: PoolClient,
  id: number,
): Promise<DbUserRow> {
  const { rows } = await client.query<DbUserRow>(
    'select * from core.users where id = $1 for update',
    [id],
  )
  const row = rows[0]
  if (!row) throw new Error('user_not_found')
  return row
}
