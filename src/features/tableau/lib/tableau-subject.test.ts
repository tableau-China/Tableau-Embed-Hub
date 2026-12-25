import { describe, expect, it } from 'vitest'

import { TABLEAU_CONFIG } from '@/features/tableau/config'
import {
  resolveTableauSubject,
  tableauQueryKey,
  getTableauSubject,
} from '@/features/tableau/lib/tableau-subject'
import { tableauUsernameIssue, useOrgStore } from '@/stores/org-store'

describe('resolveTableauSubject', () => {
  it('绑定了 Tableau 登录名时用绑定值作为 sub', () => {
    expect(resolveTableauSubject(' alice@example.com ')).toEqual({
      sub: 'alice@example.com',
      source: 'binding',
      boundUsername: 'alice@example.com',
    })
  })

  it('未绑定时回退到默认嵌入用户', () => {
    for (const value of [undefined, null, '', '   ']) {
      expect(resolveTableauSubject(value)).toEqual({
        sub: TABLEAU_CONFIG.embedUser,
        source: 'default',
        boundUsername: null,
      })
    }
  })

  it('支持 DOMAIN\\user 形式', () => {
    expect(resolveTableauSubject('CORP\\bob').sub).toBe('CORP\\bob')
  })
})

describe('tableauUsernameIssue', () => {
  const users = [
    { id: 1, tableauUsername: 'alice@example.com' },
    { id: 2, tableauUsername: null },
  ]

  it('空值表示解除绑定，合法', () => {
    expect(tableauUsernameIssue('', users)).toBeNull()
    expect(tableauUsernameIssue('   ', users, 1)).toBeNull()
  })

  it('拒绝非法字符集', () => {
    expect(tableauUsernameIssue('bad name', users)).toBe('charset')
    expect(tableauUsernameIssue('bad/name', users)).toBe('charset')
  })

  it('大小写不敏感地拒绝重复绑定，但排除自己', () => {
    expect(tableauUsernameIssue('ALICE@EXAMPLE.COM', users)).toBe('taken')
    expect(tableauUsernameIssue('alice@example.com', users, 1)).toBeNull()
    expect(tableauUsernameIssue('bob@example.com', users)).toBeNull()
  })
})

describe('tableauQueryKey & getTableauSubject', () => {
  it('查询键包含当前 Tableau 身份，切换绑定后键不同', () => {
    const prev = useOrgStore.getState()
    try {
      useOrgStore.setState({ currentUserId: 1, users: [] })
      const before = tableauQueryKey('workbooks')
      expect(getTableauSubject().source).toBe('default')
      expect(before).toEqual(['tableau', TABLEAU_CONFIG.embedUser, 'workbooks'])

      useOrgStore.setState({
        currentUserId: 1,
        users: [
          {
            id: 1,
            username: 'admin',
            name: 'Admin',
            email: 'admin@example.com',
            initials: 'AD',
            isSystemAdmin: true,
            status: 'active',
            createdAt: '2026-01-01T00:00:00.000Z',
            tableauUsername: 'tableau-admin@example.com',
          },
        ],
      })
      expect(tableauQueryKey('workbooks')).toEqual([
        'tableau',
        'tableau-admin@example.com',
        'workbooks',
      ])
      expect(getTableauSubject().source).toBe('binding')
    } finally {
      useOrgStore.setState(prev)
    }
  })
})
