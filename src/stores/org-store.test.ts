import { describe, expect, it } from 'vitest'

import {
  canEnterTeam,
  defaultTeamId,
  initialsOf,
  isDefaultTeam,
  orphanedUsersOfTeam,
  sortTeamsById,
  teamSlugIssue,
  usernameIssue,
  userMemberships,
  type OrgTeam,
  type TeamMember,
} from './org-store'

const TEAMS: OrgTeam[] = [
  { id: 2, name: 'B', slug: 'b', description: '', logo: 'blocks', suspended: false },
  { id: 1, name: 'A', slug: 'a', description: '', logo: 'building2', suspended: false },
  { id: 3, name: 'C', slug: 'c', description: '', logo: 'workflow', suspended: true },
]

const MEMBERS: TeamMember[] = [
  { id: '1:1', userId: 1, teamId: 1, role: 'team-admin', isDefault: true },
  { id: '2:1', userId: 1, teamId: 2, role: 'analyst', isDefault: false },
  { id: '1:2', userId: 2, teamId: 1, role: 'viewer', isDefault: true },
]

describe('组织模型纯函数', () => {
  it('缩略字：多词取首字母，单词取前两个字符', () => {
    expect(initialsOf('Alice Chen')).toBe('AC')
    expect(initialsOf('Admin')).toBe('AD')
    expect(initialsOf('  ')).toBe('?')
  })

  it('登录名唯一性大小写不敏感，排除自身', () => {
    const users = [
      { id: 1, username: 'admin' },
      { id: 2, username: 'alice.chen' },
    ]
    expect(usernameIssue('ADMIN', users)).toBe('taken')
    expect(usernameIssue('admin', users, 1)).toBeNull()
    expect(usernameIssue('中文 名', users)).toBe('charset')
    expect(usernameIssue('', users)).toBe('empty')
  })

  it('团队 slug 只允许字母/数字/下划线', () => {
    const teams = [{ id: 1, slug: 'acme_hq' }]
    expect(teamSlugIssue('acme-hq', teams)).toBe('charset')
    expect(teamSlugIssue('acme_hq', teams)).toBe('taken')
    expect(teamSlugIssue('acme_hq', teams, 1)).toBeNull()
    expect(teamSlugIssue('', teams)).toBe('empty')
  })

  it('默认团队 = 创建最早（id 最小）的团队，且不随数组顺序变化', () => {
    expect(defaultTeamId(TEAMS)).toBe(1)
    expect(isDefaultTeam(TEAMS, 1)).toBe(true)
    expect(isDefaultTeam(TEAMS, 2)).toBe(false)
    expect(sortTeamsById(TEAMS).map((team) => team.id)).toEqual([1, 2, 3])
  })

  it('冻结团队只有系统管理员能进入', () => {
    const suspended = TEAMS.find((team) => team.id === 3)!
    expect(canEnterTeam(suspended, { isSystemAdmin: false })).toBe(false)
    expect(canEnterTeam(suspended, { isSystemAdmin: true })).toBe(true)
    expect(canEnterTeam({ suspended: false }, { isSystemAdmin: false })).toBe(true)
  })

  it('删除团队前能找出会失去全部团队的用户', () => {
    // 团队 2 只有 user 1；但 user 1 还在团队 1 里 → 不算孤儿
    expect(orphanedUsersOfTeam(MEMBERS, 2)).toEqual([])
    // user 2 只属于团队 1 → 删除团队 1 会让他失去全部团队
    expect(orphanedUsersOfTeam(MEMBERS, 1)).toEqual([2])
    // 单独构造一个“只属于团队 2”的用户
    const members: TeamMember[] = [
      ...MEMBERS,
      { id: '2:9', userId: 9, teamId: 2, role: 'viewer', isDefault: true },
    ]
    expect(orphanedUsersOfTeam(members, 2)).toEqual([9])
  })

  it('能按用户汇总成员关系', () => {
    expect(userMemberships(MEMBERS, 1).map((member) => member.teamId)).toEqual([1, 2])
    expect(userMemberships(MEMBERS, 99)).toEqual([])
  })
})
