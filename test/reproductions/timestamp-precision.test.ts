/**
 * Reproduction for docs/bugs/submillisecond-timestamps.md.
 * Needs Docker (Postgres 17). The assertion fails while node-pg Dates drop microseconds.
 */
import type { StartedPostgreSqlContainer } from '@testcontainers/postgresql'
import { PostgreSqlContainer } from '@testcontainers/postgresql'
import { Kysely, PostgresDialect, sql } from 'kysely'
import { Pool } from 'pg'

import { createPaginator, PostgresPaginationDialect } from '~/index.js'

type DB = {
  events: {
    id: number
    created_at: Date
  }
}

describe('timestamp precision reproduction', () => {
  let pg: StartedPostgreSqlContainer
  let pool: Pool
  let db: Kysely<DB>

  beforeAll(async () => {
    pg = await new PostgreSqlContainer('postgres:17').start()
    pool = new Pool({
      connectionString: pg.getConnectionUri(),
      idleTimeoutMillis: 5_000,
      connectionTimeoutMillis: 5_000,
    })
    db = new Kysely<DB>({ dialect: new PostgresDialect({ pool }) })

    await db.schema
      .createTable('events')
      .addColumn('id', 'integer', (col) => col.primaryKey())
      .addColumn('created_at', 'timestamptz', (col) => col.notNull())
      .execute()

    await sql`
      insert into events (id, created_at) values
        (1, timestamptz '2023-01-01 00:00:00.000100+00'),
        (2, timestamptz '2023-01-01 00:00:00.000200+00')
    `.execute(db)
  }, 120_000)

  afterAll(async () => {
    await db?.destroy().catch(() => {})
    await pool?.end().catch(() => {})
    await pg?.stop().catch(() => {})
  })

  it('pages each timestamptz row once when values differ by microseconds', async () => {
    const raw = await db.selectFrom('events').selectAll().orderBy('id').execute()
    expect(raw.map((row) => row.created_at.toISOString())).toEqual([
      '2023-01-01T00:00:00.000Z',
      '2023-01-01T00:00:00.000Z',
    ])

    const paginator = createPaginator({ dialect: new PostgresPaginationDialect() })
    const query = db.selectFrom('events').select(['id', 'created_at'])
    const sorts = [
      { col: 'events.created_at', dir: 'asc', notNull: true },
      { col: 'events.id', dir: 'asc' },
    ] as const

    const ids: number[] = []
    let cursor: string | undefined
    for (let i = 0; i < 4; i++) {
      const page = await paginator.paginate({
        query,
        sorts,
        limit: 1,
        cursor: cursor ? { nextPage: cursor } : undefined,
      })
      ids.push(...page.items.map((row) => row.id))
      cursor = page.nextPage
      if (!cursor) break
    }

    expect(ids).toEqual([1, 2])
  })
})
