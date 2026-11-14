import type { ZodType } from 'zod'

import { badRequest } from './errors.js'

export function parseBody<T>(schema: ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body)
  if (!result.success) {
    const first = result.error.issues[0]
    throw badRequest('invalid_body', first?.message ?? '请求参数不合法')
  }
  return result.data
}

export function parseId(value: string): number {
  const id = Number(value)
  if (!Number.isInteger(id) || id <= 0) throw badRequest('invalid_id', '无效的 ID')
  return id
}
