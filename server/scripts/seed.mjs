#!/usr/bin/env node
/**
 * 写入演示数据（幂等：ON CONFLICT DO NOTHING）。
 * 用法：pnpm --filter @teh/server seed
 */
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import pg from 'pg'

const here = dirname(fileURLToPath(import.meta.url))
const seedFile = join(here, '..', 'db', 'seed.sql')
const databaseUrl =
  process.env.DATABASE_URL ?? 'postgres://apple@127.0.0.1:5432/jst_dw'

const client = new pg.Client({ connectionString: databaseUrl })
await client.connect()

try {
  const sql = await readFile(seedFile, 'utf8')
  await client.query(sql)
  console.log('[seed] done')
} finally {
  await client.end()
}
