import pg from 'pg'

import { config } from './config.js'

const { Pool, types } = pg

/** bigint（OID 20）默认会被 pg 解析成字符串；前端 ID 是 number，这里统一转回数字。 */
types.setTypeParser(20, (value) => Number(value))

export const pool = new Pool({
  connectionString: config.databaseUrl,
  max: 10,
  idleTimeoutMillis: 30_000,
})

pool.on('error', (error) => {
  process.stderr.write(`[db] idle client error: ${String(error)}\n`)
})

export type DbClient = pg.PoolClient

/** 简单查询封装：一条 SQL + 参数，返回行数组。 */
export async function query<T extends pg.QueryResultRow>(
  text: string,
  values: readonly unknown[] = [],
): Promise<T[]> {
  const result = await pool.query<T>(text, values as unknown[])
  return result.rows
}

/** 事务封装：回调内抛错自动回滚。 */
export async function withTransaction<T>(
  fn: (client: DbClient) => Promise<T>,
): Promise<T> {
  const client = await pool.connect()
  try {
    await client.query('begin')
    const result = await fn(client)
    await client.query('commit')
    return result
  } catch (error) {
    try {
      await client.query('rollback')
    } catch {
      /* 回滚失败时保留原始错误 */
    }
    throw error
  } finally {
    client.release()
  }
}
