/**
 * Reproductions for docs/bugs/preexisting-order-limit-offset.md,
 * docs/bugs/duplicate-output-keys.md, and docs/design/not-null-is-unchecked.md.
 * Assertions are the corrected behavior. They fail on the current implementation.
 */
import BetterSqlite3 from 'better-sqlite3'
import { Kysely, sql, SqliteDialect } from 'kysely'

import { sortSignature } from '~/cursor.js'
import { createPaginator, SqlitePaginationDialect } from '~/index.js'

const dialect = new SqlitePaginationDialect()
const paginator = createPaginator({ dialect })

async function walkIds(query: unknown, sorts: unknown, limit: number) {
  const ids: number[] = []
  let cursor: string | undefined
  for (let i = 0; i < 8; i++) {
    const page = await paginator.paginate({
      query: query as any,
      sorts: sorts as any,
      limit,
      cursor: cursor ? { nextPage: cursor } : undefined,
    })
    ids.push(...page.items.map((row) => (row as { id: number }).id))
    cursor = page.nextPage
    if (!cursor) break
  }
  return ids
}

describe('SQL clause reproductions', () => {
  let db: Kysely<any>

  beforeAll(async () => {
    db = new Kysely({ dialect: new SqliteDialect({ database: new BetterSqlite3(':memory:') }) })

    await sql`
      create table posts (
        id integer primary key,
        created_at text not null,
        pinned integer not null
      )
    `.execute(db)
    await db
      .insertInto('posts')
      .values([
        { id: 1, created_at: '2023-01-01', pinned: 1 },
        { id: 2, created_at: '2023-01-02', pinned: 1 },
        { id: 3, created_at: '2023-01-03', pinned: 0 },
        { id: 4, created_at: '2023-01-04', pinned: 0 },
      ])
      .execute()

    await sql`create table people (id integer primary key, name text)`.execute(db)
    await db
      .insertInto('people')
      .values([
        { id: 1, name: 'a' },
        { id: 2, name: null },
        { id: 3, name: 'b' },
      ])
      .execute()

    await sql`create table links (id integer primary key, author_id integer not null)`.execute(db)
    await db
      .insertInto('links')
      .values([
        { id: 10, author_id: 1 },
        { id: 11, author_id: 1 },
        { id: 1, author_id: 2 },
      ])
      .execute()
  })

  afterAll(async () => {
    await db?.destroy().catch(() => {})
  })

  it('walks rows in sort order when the query already has orderBy', async () => {
    const query = db.selectFrom('posts').select(['id', 'created_at', 'pinned']).orderBy('pinned', 'desc')
    const sorts = [
      { col: 'posts.created_at', dir: 'desc', notNull: true },
      { col: 'posts.id', dir: 'desc' },
    ]

    // created_at DESC, id DESC. The pinned orderBy is not part of the seek.
    await expect(walkIds(query, sorts, 2)).resolves.toEqual([4, 3, 2, 1])
  })

  it('starts at the first row when the query already has offset', async () => {
    const query = db.selectFrom('posts').select(['id', 'created_at']).offset(1)
    const sorts = [
      { col: 'posts.created_at', dir: 'asc', notNull: true },
      { col: 'posts.id', dir: 'asc' },
    ]

    const page = await paginator.paginate({ query, sorts: sorts as any, limit: 2 })

    expect(page.items.map((row: { id: number }) => row.id)).toEqual([1, 2])
  })

  it('direct page limit on the base dialect drops a previous limit and offset', () => {
    const base = db.selectFrom('posts').select(['id']).limit(10).offset(5)
    const compiled = dialect.applyLimit(base, 6).compile()

    expect(compiled.sql.toLowerCase()).toContain('limit')
    expect(compiled.sql.toLowerCase()).not.toContain('offset')
    expect(compiled.parameters).toEqual([6])
  })

  it('visits every row when two sort keys share an output name', async () => {
    const query = db.selectFrom('links').select(['id', 'author_id'])
    const sorts = [
      { col: 'links.author_id', output: 'id', dir: 'asc', notNull: true },
      { col: 'links.id', dir: 'asc' },
    ]

    await expect(paginator.paginate({ query, sorts: sorts as any, limit: 1 })).rejects.toMatchObject({
      code: 'INVALID_SORT',
    })
  })

  it('does not share a signature when sorts use the same output alias and different source columns', () => {
    const createdAt = [
      { col: 'posts.created_at', output: 'ts', dir: 'desc' as const },
      { col: 'posts.id', dir: 'desc' as const },
    ]
    const updatedAt = [
      { col: 'posts.updated_at', output: 'ts', dir: 'desc' as const },
      { col: 'posts.id', dir: 'desc' as const },
    ]

    const left = sortSignature(createdAt as any)
    const right = sortSignature(updatedAt as any)

    expect(left).toMatch(/^[0-9a-f]{8}$/)
    expect(right).toMatch(/^[0-9a-f]{8}$/)
    expect(left).not.toEqual(right)
  })

  it('keeps null rows when notNull is set on a column that contains null', async () => {
    const query = db.selectFrom('people').select(['id', 'name'])
    const sorts = [
      { col: 'people.name', dir: 'desc', notNull: true },
      { col: 'people.id', dir: 'desc' },
    ]

    // SQLite DESC puts nulls last: 'b', 'a', null.
    await expect(walkIds(query, sorts, 1)).resolves.toEqual([3, 1, 2])
  })
})
