#!/usr/bin/env node
/**
 * 顺序执行 examples/server/db/migrations/*.sql，并用 core.schema_migrations 记录已应用版本。
 * 用法：pnpm --filter @teh/server migrate
 */
import { readFile, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import pg from 'pg'

const here = dirname(fileURLToPath(import.meta.url))
const migrationsDir = join(here, '..', 'db', 'migrations')
const databaseUrl =
  process.env.DATABASE_URL ?? 'postgres://apple@127.0.0.1:5432/jst_dw'

const client = new pg.Client({ connectionString: databaseUrl })
await client.connect()

try {
  await client.query('create schema if not exists core')
  await client.query(`
    create table if not exists core.schema_migrations (
      version text primary key,
      applied_at timestamptz not null default now()
    )
  `)

  const files = (await readdir(migrationsDir))
    .filter((file) => file.endsWith('.sql'))
    .sort()

  for (const file of files) {
    const { rowCount } = await client.query(
      'select 1 from core.schema_migrations where version = $1',
      [file],
    )
    if (rowCount > 0) {
      console.log(`[migrate] skip ${file}`)
      continue
    }

    const sql = await readFile(join(migrationsDir, file), 'utf8')
    await client.query('begin')
    try {
      await client.query(sql)
      await client.query('insert into core.schema_migrations (version) values ($1)', [file])
      await client.query('commit')
      console.log(`[migrate] applied ${file}`)
    } catch (error) {
      await client.query('rollback')
      throw error
    }
  }

  console.log('[migrate] done')
} finally {
  await client.end()
}
