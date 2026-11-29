import { badRequest, conflict, notFound } from './errors.js'
import { query, withTransaction, type DbClient } from './db.js'
import { toApiUser, type ApiUser, type DbUserRow } from './types.js'

/**
 * 部门（Department）仓储 —— 见 `docs/departments.md`（同步自 order-center 的部门设计方案）。
 *
 * 存储模型（闭包表）：
 *   - `core.departments`：部门主表；不存 parent_id，父级由闭包表 depth=1 推导；
 *   - `core.department_closure`：树结构的唯一事实源，每个节点一条 depth=0 自引用。
 *
 * 可见范围：系统管理员看全部；部门管理员只看自己管理的部门子树（只读）；
 * 其他成员不看部门页（接口返回空树）。写操作仅系统管理员。
 */

export const DEPARTMENT_CODE_RE = /^[A-Za-z0-9_.-]{1,64}$/

export type DepartmentStatus = 'active' | 'disabled'

export interface DbDepartmentRow {
  id: number
  code: string
  name: string
  description: string
  sort_order: number
  status: DepartmentStatus
  admin_user_id: number | null
  admin_name: string | null
  created_at: Date
  updated_at: Date
}

export interface DepartmentRow {
  id: number
  code: string
  name: string
  description: string
  sortOrder: number
  status: DepartmentStatus
  adminUserId: number | null
  adminName: string | null
  parentId: number | null
  depth: number
  memberCount: number
  isRoot: boolean
}

export interface DepartmentListResult {
  departments: DepartmentRow[]
  rootId: number | null
  unassignedId: number | null
}

type DepartmentPatch = {
  name?: string
  description?: string
  status?: DepartmentStatus
  adminUserId?: number | null
}

/* ============================== 查询 ============================== */

/** 本平台全部部门，按树前序展开（depth 由闭包表推导，供前端缩进）。 */
export async function listDepartments(): Promise<DepartmentRow[]> {
  const [rows, parents, counts] = await Promise.all([
    query<DbDepartmentRow>(
      `select d.*, u.name as admin_name
         from core.departments d
         left join core.users u on u.id = d.admin_user_id
        order by d.sort_order asc, d.id asc`,
    ),
    parentMap(),
    countByDepartment(),
  ])

  const flat: DepartmentRow[] = rows.map((row) => ({
    id: row.id,
    code: row.code,
    name: row.name,
    description: row.description,
    sortOrder: row.sort_order,
    status: row.status,
    adminUserId: row.admin_user_id,
    adminName: row.admin_name,
    parentId: parents.get(row.id) ?? null,
    depth: 0,
    memberCount: counts.get(row.id) ?? 0,
    isRoot: !parents.has(row.id),
  }))

  return orderAsTree(flat)
}

export async function findDepartmentById(id: number): Promise<DepartmentRow | null> {
  const rows = await query<DbDepartmentRow>(
    `select d.*, u.name as admin_name
       from core.departments d
       left join core.users u on u.id = d.admin_user_id
      where d.id = $1`,
    [id],
  )
  const row = rows[0]
  if (!row) return null
  const parentId = await parentOf(id)
  const depth = await depthOf(id)
  const counts = await countByDepartment()
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    description: row.description,
    sortOrder: row.sort_order,
    status: row.status,
    adminUserId: row.admin_user_id,
    adminName: row.admin_name,
    parentId,
    depth,
    memberCount: counts.get(row.id) ?? 0,
    isRoot: parentId === null,
  }
}

/** 根部门 id（闭包表里没有任何 depth>0 祖先的节点）。 */
export async function rootDepartmentId(): Promise<number | null> {
  const rows = await query<{ id: number }>(
    `select d.id
       from core.departments d
      where not exists (
        select 1 from core.department_closure c
         where c.descendant_id = d.id and c.depth > 0)
      order by d.id asc
      limit 1`,
  )
  return rows[0]?.id ?? null
}

/** 默认归属部门 = 「未分配(NA)」；不存在时回落到根部门。 */
export async function unassignedDepartmentId(client?: DbClient): Promise<number | null> {
  const sql = `select id from core.departments where code = 'NA' order by id asc limit 1`
  const rows = client
    ? (await client.query<{ id: number }>(sql)).rows
    : await query<{ id: number }>(sql)
  if (rows[0]?.id) return rows[0].id
  return rootDepartmentId()
}

export async function departmentIdOfUser(userId: number): Promise<number | null> {
  const rows = await query<{ department_id: number | null }>(
    'select department_id from core.users where id = $1',
    [userId],
  )
  return rows[0]?.department_id ?? null
}

/** 某部门的全部子树部门 id（含自己）。 */
export async function subtreeDepartmentIds(deptId: number): Promise<number[]> {
  const rows = await query<{ descendant_id: number }>(
    'select descendant_id from core.department_closure where ancestor_id = $1 order by depth asc, descendant_id asc',
    [deptId],
  )
  return rows.map((row) => row.descendant_id)
}

/** 某用户担任管理员的部门 id 列表。 */
export async function adminDepartmentIds(userId: number): Promise<number[]> {
  const rows = await query<{ id: number }>(
    'select id from core.departments where admin_user_id = $1 order by id asc',
    [userId],
  )
  return rows.map((row) => row.id)
}

export async function isDepartmentAdmin(userId: number): Promise<boolean> {
  const rows = await query<{ id: number }>(
    'select id from core.departments where admin_user_id = $1 limit 1',
    [userId],
  )
  return rows.length > 0
}

/** 部门管理员可见的部门 id 集合（其管理的每个部门的子树并集）。 */
export async function visibleDepartmentIdsForUser(userId: number): Promise<Set<number>> {
  const out = new Set<number>()
  const adminIds = await adminDepartmentIds(userId)
  for (const adminId of adminIds) {
    for (const id of await subtreeDepartmentIds(adminId)) out.add(id)
  }
  return out
}

/** 把全量树按可见集合裁剪，父级不在集合内的节点提为顶层并重算相对 depth。 */
export function normalizeVisibleTree(
  rows: readonly DepartmentRow[],
  visibleIds: ReadonlySet<number>,
): DepartmentRow[] {
  const kept = rows.filter((row) => visibleIds.has(row.id)).map((row) => ({ ...row }))
  const byId = new Map(kept.map((row) => [row.id, row]))
  for (const row of kept) {
    if (row.parentId !== null && !visibleIds.has(row.parentId)) row.parentId = null
  }
  for (const row of kept) {
    let depth = 0
    let parentId = row.parentId
    let guard = 0
    while (parentId !== null && guard++ < 64) {
      const parent = byId.get(parentId)
      if (!parent) break
      depth += 1
      parentId = parent.parentId
    }
    row.depth = depth
    row.isRoot = row.parentId === null
  }
  return kept
}

/** 某部门下的直属成员（用于部门页右侧成员表）。 */
export async function listDepartmentUsers(
  deptId: number,
): Promise<Array<ApiUser & { isAdmin: boolean }>> {
  const department = await findDepartmentById(deptId)
  const rows = await query<DbUserRow>(
    `select u.*, d.name as department_name
       from core.users u
       left join core.departments d on d.id = u.department_id
      where u.department_id = $1
      order by u.id asc`,
    [deptId],
  )
  if (department?.adminUserId) {
    const admin = await query<DbUserRow>(
      `select u.*, d.name as department_name
         from core.users u left join core.departments d on d.id = u.department_id
        where u.id = $1`,
      [department.adminUserId],
    )
    if (admin[0] && !rows.some((row) => row.id === admin[0]!.id)) rows.unshift(admin[0])
  }
  return rows.map((row) => ({ ...toApiUser(row), isAdmin: row.id === department?.adminUserId }))
}

export async function countByDepartment(): Promise<Map<number, number>> {
  const rows = await query<{ department_id: number; count: number }>(
    `select department_id, count(*)::int as count
       from core.users
      where department_id is not null
      group by department_id`,
  )
  return new Map(rows.map((row) => [row.department_id, row.count]))
}

/* ============================== 写入 ============================== */

export async function createDepartment(input: {
  parentId?: number | null
  code: string
  name: string
  description?: string
  sortOrder?: number
  adminUserId?: number | null
}): Promise<DepartmentRow> {
  const code = input.code.trim()
  if (!code) throw badRequest('department_code_required', '部门编码不能为空')
  if (!DEPARTMENT_CODE_RE.test(code)) {
    throw badRequest('department_code_invalid', '部门编码只能是 1-64 位字母、数字或 _ . -')
  }
  const name = input.name.trim()
  if (!name) throw badRequest('department_name_required', '部门名称不能为空')

  if (input.parentId == null) {
    if ((await rootDepartmentId()) !== null) {
      throw conflict('department_root_exists', '根部门已存在，不能新建第二个根部门')
    }
  } else if ((await findDepartmentById(input.parentId)) === null) {
    throw badRequest('department_parent_not_found', '上级部门不存在')
  }

  if (await codeExists(code, null)) {
    throw conflict('department_code_taken', `部门编码已存在：${code}`)
  }
  if (await siblingNameExists(input.parentId ?? null, name, null)) {
    throw conflict('department_name_exists', `同层级下已存在同名部门：${name}`)
  }

  if (input.adminUserId != null) {
    const admin = await query<{ id: number }>('select id from core.users where id = $1', [
      input.adminUserId,
    ])
    if (!admin[0]) throw badRequest('department_admin_not_found', '部门管理员账号不存在')
  }

  const id = await withTransaction(async (client) => {
    const inserted = await client.query<{ id: number }>(
      `insert into core.departments (code, name, description, sort_order, admin_user_id)
       values ($1, $2, $3, $4, $5)
       returning id`,
      [code, name, input.description?.trim() ?? '', input.sortOrder ?? 0, input.adminUserId ?? null],
    )
    const newId = inserted.rows[0]!.id

    if (input.parentId == null) {
      await client.query(
        `insert into core.department_closure (ancestor_id, descendant_id, depth)
         values ($1, $1, 0)`,
        [newId],
      )
    } else {
      await client.query(
        `insert into core.department_closure (ancestor_id, descendant_id, depth)
         select ancestor_id, $1, depth + 1
           from core.department_closure
          where descendant_id = $2`,
        [newId, input.parentId],
      )
      await client.query(
        `insert into core.department_closure (ancestor_id, descendant_id, depth)
         values ($1, $1, 0)`,
        [newId],
      )
    }
    return newId
  })

  return (await findDepartmentById(id))!
}

export async function updateDepartment(id: number, patch: DepartmentPatch): Promise<DepartmentRow> {
  const current = await findDepartmentById(id)
  if (!current) throw notFound('部门不存在')

  if (patch.adminUserId !== undefined && patch.adminUserId !== null) {
    const users = await query<{ id: number }>('select id from core.users where id = $1', [
      patch.adminUserId,
    ])
    if (!users[0]) throw badRequest('department_admin_not_found', '部门管理员账号不存在')
  }

  if (patch.name !== undefined) {
    const name = patch.name.trim()
    if (!name) throw badRequest('department_name_required', '部门名称不能为空')
    if (await siblingNameExists(current.parentId, name, id)) {
      throw conflict('department_name_exists', `同层级下已存在同名部门：${name}`)
    }
  }

  const assignments: string[] = []
  const values: unknown[] = []
  const set = (column: string, value: unknown) => {
    assignments.push(`${column} = $${values.length + 1}`)
    values.push(value)
  }
  if (patch.name !== undefined) set('name', patch.name.trim())
  if (patch.description !== undefined) set('description', patch.description.trim())
  if (patch.status !== undefined) {
    if (patch.status !== 'active' && patch.status !== 'disabled') {
      throw badRequest('department_status_invalid', '状态只能是 active 或 disabled')
    }
    set('status', patch.status)
  }
  if (patch.adminUserId !== undefined) set('admin_user_id', patch.adminUserId)
  if (assignments.length === 0) return current

  values.push(id)
  await query(`update core.departments set ${assignments.join(', ')} where id = $${values.length}`, values)
  return (await findDepartmentById(id))!
}

export async function moveDepartment(id: number, newParentId: number): Promise<DepartmentRow> {
  const self = await findDepartmentById(id)
  if (!self) throw notFound('部门不存在')
  if (self.isRoot) throw badRequest('department_root_locked', '根部门（总部）不能移动')
  if (self.id === newParentId) throw badRequest('department_move_self', '不能把部门挂到自己下面')
  if ((await findDepartmentById(newParentId)) === null) {
    throw badRequest('department_parent_not_found', '新上级部门不存在')
  }
  if ((await subtreeDepartmentIds(id)).includes(newParentId)) {
    throw badRequest('department_move_cycle', '不能把部门挂到自己的子部门下面')
  }
  if (await siblingNameExists(newParentId, self.name, id)) {
    throw conflict('department_name_exists', `目标层级下已存在同名部门：${self.name}`)
  }

  await withTransaction(async (client) => {
    // 1) 删掉「子树成员 × 子树外旧祖先」的边（子树内部边保留）
    await client.query(
      `delete from core.department_closure
        where descendant_id in (
                select descendant_id from core.department_closure where ancestor_id = $1)
          and ancestor_id not in (
                select descendant_id from core.department_closure where ancestor_id = $1)`,
      [id],
    )
    // 2) 插入「新父的全部祖先（含自身）× 子树成员」的新边
    await client.query(
      `insert into core.department_closure (ancestor_id, descendant_id, depth)
       select a.ancestor_id, s.descendant_id, a.depth + s.depth + 1
         from (select ancestor_id, depth from core.department_closure where descendant_id = $1) a
         cross join (select descendant_id, depth from core.department_closure where ancestor_id = $2) s`,
      [newParentId, id],
    )
  })

  return (await findDepartmentById(id))!
}

export async function deleteDepartment(id: number): Promise<void> {
  const current = await findDepartmentById(id)
  if (!current) throw notFound('部门不存在')
  if (current.isRoot) throw conflict('department_root_locked', '根部门（总部）不能删除')

  const children = await query<{ count: number }>(
    'select count(*)::int as count from core.department_closure where ancestor_id = $1 and depth = 1',
    [id],
  )
  if ((children[0]?.count ?? 0) > 0) {
    throw conflict('department_has_children', '该部门下还有子部门，不能删除（可先停用）')
  }
  const members = await query<{ count: number }>(
    'select count(*)::int as count from core.users where department_id = $1',
    [id],
  )
  if ((members[0]?.count ?? 0) > 0) {
    throw conflict('department_has_members', '该部门下还有成员，不能删除（请先把成员移到别处）')
  }
  await query('delete from core.departments where id = $1', [id])
}

export async function bulkUpdateDepartmentUsers(input: {
  userIds: number[]
  action: 'status' | 'freeze' | 'department'
  status?: 'active' | 'disabled'
  departmentId?: number
}): Promise<number> {
  if (input.action === 'department') {
    if (!input.departmentId || (await findDepartmentById(input.departmentId)) === null) {
      throw badRequest('department_not_found', '目标部门不存在')
    }
  }
  let updated = 0
  await withTransaction(async (client) => {
    for (const userId of input.userIds) {
      if (input.action === 'department') {
        const user = await client.query<{ id: number }>('select id from core.users where id = $1', [
          userId,
        ])
        if (!user.rows[0]) continue
        await client.query('update core.users set department_id = $1 where id = $2', [
          input.departmentId,
          userId,
        ])
      } else {
        const status = input.action === 'freeze' ? 'disabled' : input.status
        if (status !== 'active' && status !== 'disabled') {
          throw badRequest('invalid_status', '状态只能是 active 或 disabled')
        }
        const user = await client.query<{ is_system_admin: boolean }>(
          'select is_system_admin from core.users where id = $1',
          [userId],
        )
        if (!user.rows[0]) continue
        if (status === 'disabled' && user.rows[0].is_system_admin) {
          throw badRequest('forbidden', '系统管理员账号不支持批量停用/冻结')
        }
        await client.query('update core.users set status = $1 where id = $2', [status, userId])
      }
      updated += 1
    }
  })
  return updated
}

export async function assignUserDepartment(userId: number, departmentId?: number | null): Promise<void> {
  const users = await query<{ id: number }>('select id from core.users where id = $1', [userId])
  if (!users[0]) throw badRequest('user_not_found', '账号不存在')

  const target = departmentId ?? (await unassignedDepartmentId())
  if (target === null || (await findDepartmentById(target)) === null) {
    throw badRequest('department_not_found', '目标部门不存在')
  }
  await query('update core.users set department_id = $1 where id = $2', [target, userId])
}

/* ============================== 内部 ============================== */

async function parentMap(): Promise<Map<number, number>> {
  const rows = await query<{ descendant_id: number; ancestor_id: number }>(
    `select c.descendant_id, c.ancestor_id
       from core.department_closure c
      where c.depth = 1`,
  )
  return new Map(rows.map((row) => [row.descendant_id, row.ancestor_id]))
}

async function parentOf(id: number): Promise<number | null> {
  const rows = await query<{ ancestor_id: number }>(
    'select ancestor_id from core.department_closure where descendant_id = $1 and depth = 1',
    [id],
  )
  return rows[0]?.ancestor_id ?? null
}

async function depthOf(id: number): Promise<number> {
  const rows = await query<{ count: number }>(
    'select count(*)::int as count from core.department_closure where descendant_id = $1 and depth > 0',
    [id],
  )
  return rows[0]?.count ?? 0
}

async function codeExists(code: string, excludeId: number | null): Promise<boolean> {
  const rows = excludeId === null
    ? await query<{ id: number }>('select id from core.departments where code = $1', [code])
    : await query<{ id: number }>(
        'select id from core.departments where code = $1 and id <> $2',
        [code, excludeId],
      )
  return rows.length > 0
}

async function siblingNameExists(
  parentId: number | null,
  name: string,
  excludeId: number | null,
): Promise<boolean> {
  // 根层级最多只有一个根部门，重名检查没有意义（创建第二个根会被 rootId 校验拦住）
  if (parentId === null) return false

  const values: unknown[] = [name, parentId]
  let sql = `select d.id
               from core.departments d
               join core.department_closure c on c.descendant_id = d.id
              where c.ancestor_id = $2 and c.depth = 1 and d.name = $1`
  if (excludeId !== null) {
    values.push(excludeId)
    sql += ` and d.id <> $${values.length}`
  }
  const rows = await query<{ id: number }>(sql, values)
  return rows.length > 0
}

/** 平铺行按 parentId 组装树前序；depth 写入行供前端缩进，孤儿行追加在末尾不丢失。 */
function orderAsTree(flat: DepartmentRow[]): DepartmentRow[] {
  const children = new Map<number, DepartmentRow[]>()
  const roots: DepartmentRow[] = []
  const ids = new Set(flat.map((row) => row.id))
  for (const row of flat) {
    if (row.parentId === null || !ids.has(row.parentId)) roots.push(row)
    else {
      const list = children.get(row.parentId) ?? []
      list.push(row)
      children.set(row.parentId, list)
    }
  }

  const ordered: DepartmentRow[] = []
  const visited = new Set<number>()
  const append = (node: DepartmentRow, depth: number) => {
    if (visited.has(node.id)) return
    visited.add(node.id)
    node.depth = depth
    node.isRoot = depth === 0
    ordered.push(node)
    for (const child of children.get(node.id) ?? []) append(child, depth + 1)
  }
  for (const root of roots) append(root, 0)
  for (const row of flat) if (!visited.has(row.id)) append(row, 0)
  return ordered
}
