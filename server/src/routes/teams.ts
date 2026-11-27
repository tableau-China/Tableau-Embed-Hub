import type { FastifyInstance } from 'fastify'
import { z } from 'zod'

import { assertSystemAdmin, assertTeamAdmin, requireAuth } from '../auth-guard.js'
import { query, withTransaction } from '../db.js'
import { conflict, notFound } from '../errors.js'
import { parseBody, parseId } from '../http.js'
import {
  toApiMember,
  toApiTeam,
  type DbMemberRow,
  type DbTeamRow,
  type DbUserRow,
} from '../types.js'

const roleSchema = z.enum(['team-admin', 'analyst', 'viewer'])

const createTeamSchema = z.object({
  name: z.string().trim().min(1, '请输入团队名称'),
  slug: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_]+$/, 'slug 只能包含字母、数字、下划线')
    .min(1, '请输入 slug')
    .max(64, 'slug 过长'),
  description: z.string().trim().max(500).default(''),
  logo: z.string().trim().min(1).default('building2'),
})

const patchTeamSchema = z
  .object({
    name: z.string().trim().min(1).optional(),
    description: z.string().trim().max(500).optional(),
    logo: z.string().trim().min(1).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, '没有要更新的字段')

const statusSchema = z.object({ suspended: z.boolean() })

const addMemberSchema = z.object({
  userId: z.number().int().positive(),
  role: roleSchema.default('viewer'),
})

const patchMemberSchema = z
  .object({
    role: roleSchema.optional(),
    isDefault: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, '没有要更新的字段')

/** 全局兜底团队 = 创建最早（id 最小）的团队；不可删除、不可冻结。 */
async function globalDefaultTeamId(client: import('pg').PoolClient): Promise<number | null> {
  const { rows } = await client.query<{ id: number }>(
    'select id from core.teams order by id limit 1',
  )
  return rows[0]?.id ?? null
}

export async function teamRoutes(app: FastifyInstance): Promise<void> {
  app.post('/api/teams', { preHandler: requireAuth }, async (request, reply) => {
    assertSystemAdmin(request)
    const body = parseBody(createTeamSchema, request.body)
    const me = request.currentUser!

    try {
      const result = await withTransaction(async (client) => {
        const teamResult = await client.query<DbTeamRow>(
          `insert into core.teams (name, slug, description, logo)
           values ($1, $2, $3, $4)
           returning *`,
          [body.name, body.slug, body.description, body.logo],
        )
        const team = teamResult.rows[0]!

        const existingMemberships = await client.query(
          'select 1 from core.team_members where user_id = $1 limit 1',
          [me.id],
        )
        const memberResult = await client.query<DbMemberRow>(
          `insert into core.team_members (team_id, user_id, role, is_default)
           values ($1, $2, 'team-admin', $3)
           returning *`,
          [team.id, me.id, existingMemberships.rowCount === 0],
        )

        return { team, member: memberResult.rows[0]! }
      })

      return reply.code(201).send({
        team: toApiTeam(result.team),
        member: toApiMember(result.member),
      })
    } catch (error) {
      if ((error as { code?: string }).code === '23505') {
        throw conflict('slug_taken', '团队 slug 已被占用')
      }
      throw error
    }
  })

  app.patch('/api/teams/:id', { preHandler: requireAuth }, async (request) => {
    const id = parseId((request.params as { id: string }).id)
    await assertTeamAdmin(request, id)
    const body = parseBody(patchTeamSchema, request.body)

    const assignments: string[] = []
    const values: unknown[] = []
    const set = (column: string, value: unknown) => {
      assignments.push(`${column} = $${values.length + 1}`)
      values.push(value)
    }
    if (body.name !== undefined) set('name', body.name)
    if (body.description !== undefined) set('description', body.description)
    if (body.logo !== undefined) set('logo', body.logo)
    values.push(id)

    const rows = await query<DbTeamRow>(
      `update core.teams set ${assignments.join(', ')} where id = $${values.length} returning *`,
      values,
    )
    const team = rows[0]
    if (!team) throw notFound('团队不存在')

    return { team: toApiTeam(team) }
  })

  app.post('/api/teams/:id/status', { preHandler: requireAuth }, async (request) => {
    assertSystemAdmin(request)
    const id = parseId((request.params as { id: string }).id)
    const body = parseBody(statusSchema, request.body)

    const team = await withTransaction(async (client) => {
      const teamResult = await client.query<DbTeamRow>(
        'select * from core.teams where id = $1 for update',
        [id],
      )
      const current = teamResult.rows[0]
      if (!current) throw notFound('团队不存在')

      const defaultId = await globalDefaultTeamId(client)
      if (body.suspended && defaultId === id) {
        throw conflict('default_team_locked', '默认团队不可冻结')
      }

      const updated = await client.query<DbTeamRow>(
        'update core.teams set suspended = $2 where id = $1 returning *',
        [id, body.suspended],
      )
      return updated.rows[0]!
    })

    return { team: toApiTeam(team) }
  })

  app.delete('/api/teams/:id', { preHandler: requireAuth }, async (request, reply) => {
    assertSystemAdmin(request)
    const id = parseId((request.params as { id: string }).id)

    await withTransaction(async (client) => {
      const teamResult = await client.query<DbTeamRow>(
        'select * from core.teams where id = $1 for update',
        [id],
      )
      if (!teamResult.rows[0]) throw notFound('团队不存在')

      const defaultId = await globalDefaultTeamId(client)
      if (defaultId === id) throw conflict('default_team_locked', '默认团队不可删除')

      const orphanResult = await client.query<{ count: number }>(
        `select count(*)::int as count
           from core.team_members m
          where m.team_id = $1
            and (select count(*) from core.team_members x where x.user_id = m.user_id) = 1`,
        [id],
      )
      if ((orphanResult.rows[0]?.count ?? 0) > 0) {
        throw conflict('orphaned_users', '该团队里有人只属于这个团队，删除会让其失去全部团队')
      }

      await client.query('delete from core.teams where id = $1', [id])
    })

    return reply.code(204).send()
  })

  app.post(
    '/api/teams/:id/members',
    { preHandler: requireAuth },
    async (request, reply) => {
      const teamId = parseId((request.params as { id: string }).id)
      await assertTeamAdmin(request, teamId)
      const body = parseBody(addMemberSchema, request.body)

      const member = await withTransaction(async (client) => {
        const teamResult = await client.query('select 1 from core.teams where id = $1', [teamId])
        if (teamResult.rowCount === 0) throw notFound('团队不存在')

        const userResult = await client.query<DbUserRow>(
          'select * from core.users where id = $1',
          [body.userId],
        )
        if (!userResult.rows[0]) throw notFound('用户不存在')

        const existing = await client.query(
          'select 1 from core.team_members where team_id = $1 and user_id = $2',
          [teamId, body.userId],
        )
        if ((existing.rowCount ?? 0) > 0) {
          throw conflict('already_member', '该用户已经是团队成员')
        }

        const mine = await client.query(
          'select 1 from core.team_members where user_id = $1 limit 1',
          [body.userId],
        )
        const inserted = await client.query<DbMemberRow>(
          `insert into core.team_members (team_id, user_id, role, is_default)
           values ($1, $2, $3, $4)
           returning *`,
          [teamId, body.userId, body.role, mine.rowCount === 0],
        )
        return inserted.rows[0]!
      })

      return reply.code(201).send({ member: toApiMember(member) })
    },
  )

  app.patch(
    '/api/teams/:id/members/:userId',
    { preHandler: requireAuth },
    async (request) => {
      const teamId = parseId((request.params as { id: string }).id)
      const userId = parseId((request.params as { userId: string }).userId)
      await assertTeamAdmin(request, teamId)
      const body = parseBody(patchMemberSchema, request.body)

      const member = await withTransaction(async (client) => {
        const memberResult = await client.query<DbMemberRow>(
          `select * from core.team_members
            where team_id = $1 and user_id = $2
            for update`,
          [teamId, userId],
        )
        const current = memberResult.rows[0]
        if (!current) throw notFound('成员关系不存在')

        if (body.isDefault === true) {
          await client.query(
            'update core.team_members set is_default = false where user_id = $1',
            [userId],
          )
        } else if (body.isDefault === false && current.is_default) {
          const other = await client.query<{ team_id: number }>(
            `select team_id from core.team_members
              where user_id = $1 and team_id <> $2
              order by team_id limit 1`,
            [userId, teamId],
          )
          if (other.rows[0]) {
            await client.query(
              'update core.team_members set is_default = true where team_id = $1 and user_id = $2',
              [other.rows[0].team_id, userId],
            )
          }
        }

        const updated = await client.query<DbMemberRow>(
          `update core.team_members
              set role = coalesce($3, role),
                  is_default = coalesce($4, is_default)
            where team_id = $1 and user_id = $2
            returning *`,
          [teamId, userId, body.role ?? null, body.isDefault ?? null],
        )
        return updated.rows[0]!
      })

      return { member: toApiMember(member) }
    },
  )

  app.delete(
    '/api/teams/:id/members/:userId',
    { preHandler: requireAuth },
    async (request, reply) => {
      const teamId = parseId((request.params as { id: string }).id)
      const userId = parseId((request.params as { userId: string }).userId)
      await assertTeamAdmin(request, teamId)

      await withTransaction(async (client) => {
        const memberResult = await client.query<DbMemberRow>(
          `select * from core.team_members
            where team_id = $1 and user_id = $2
            for update`,
          [teamId, userId],
        )
        const current = memberResult.rows[0]
        if (!current) throw notFound('成员关系不存在')

        const countResult = await client.query<{ count: number }>(
          'select count(*)::int as count from core.team_members where user_id = $1',
          [userId],
        )
        if ((countResult.rows[0]?.count ?? 0) <= 1) {
          throw conflict('last_membership', '这是该用户唯一的团队，不能移除')
        }

        await client.query(
          'delete from core.team_members where team_id = $1 and user_id = $2',
          [teamId, userId],
        )

        if (current.is_default) {
          const next = await client.query<{ team_id: number }>(
            `select team_id from core.team_members
              where user_id = $1
              order by team_id limit 1`,
            [userId],
          )
          if (next.rows[0]) {
            await client.query(
              'update core.team_members set is_default = true where team_id = $1 and user_id = $2',
              [next.rows[0].team_id, userId],
            )
          }
        }
      })

      return reply.code(204).send()
    },
  )
}
