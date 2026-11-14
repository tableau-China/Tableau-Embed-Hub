import type { FastifyInstance } from 'fastify'

import { requireAuth } from '../auth-guard.js'
import { query } from '../db.js'
import {
  toApiMember,
  toApiTeam,
  toApiUser,
  type DbMemberRow,
  type DbTeamRow,
  type DbUserRow,
} from '../types.js'

export async function orgRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/org', { preHandler: requireAuth }, async (request) => {
    const [users, teams, members] = await Promise.all([
      query<DbUserRow>('select * from core.users order by id'),
      query<DbTeamRow>('select * from core.teams order by id'),
      query<DbMemberRow>('select * from core.team_members order by team_id, user_id'),
    ])

    const apiUsers = users.map(toApiUser)

    return {
      // me 取 users 里的同一份映射：会话里那份是登录时精简构造的，缺 passwordUpdatedAt
      // 这类只在列表映射里补的字段，而前端 /profile 要用它显示「口令更新时间」。
      me: apiUsers.find((user) => user.id === request.currentUser?.id) ?? request.currentUser,
      users: apiUsers,
      teams: teams.map(toApiTeam),
      members: members.map(toApiMember),
    }
  })
}
