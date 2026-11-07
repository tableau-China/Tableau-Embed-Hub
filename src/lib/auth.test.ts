import { describe, expect, it } from 'vitest'

import { DEMO_PASSWORD, authenticate } from './auth'

const users = [
  { id: 1, username: 'admin', status: 'active' as const },
  { id: 4, username: 'carol.white', status: 'disabled' as const },
]

describe('authenticate', () => {
  it('登录名大小写不敏感，口令匹配则返回用户 id', () => {
    expect(authenticate(users, 'Admin', DEMO_PASSWORD)).toEqual({ ok: true, userId: 1 })
  })

  it('没有这个登录名', () => {
    expect(authenticate(users, 'nobody', DEMO_PASSWORD)).toEqual({ ok: false, reason: 'unknown' })
  })

  it('口令不对时，即使账号被冻结也先报口令错误', () => {
    expect(authenticate(users, 'carol.white', 'nope')).toEqual({ ok: false, reason: 'bad-password' })
  })

  it('口令正确但账号已冻结', () => {
    expect(authenticate(users, 'carol.white', DEMO_PASSWORD)).toEqual({
      ok: false,
      reason: 'frozen',
    })
  })
})
