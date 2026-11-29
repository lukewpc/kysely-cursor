/**
 * Compile-only SQL for explicit null placement. Does not open a server.
 */
import BetterSqlite3 from 'better-sqlite3'
import { createHash } from 'crypto'
import { Kysely, MssqlDialect, MysqlDialect, PostgresDialect, SqliteDialect } from 'kysely'
import * as Tarn from 'tarn'
import * as Tedious from 'tedious'

import { resolveCursor, sortSignature } from '~/cursor.js'
import { MssqlPaginationDialect } from '~/dialect/mssql.js'
import { MysqlPaginationDialect } from '~/dialect/mysql.js'
import { PostgresPaginationDialect } from '~/dialect/postgres.js'
import { SqlitePaginationDialect } from '~/dialect/sqlite.js'
import type { PaginationDialect } from '~/types.js'

function postgresDb() {
  return new Kysely<any>({
    dialect: new PostgresDialect({
      pool: {
        connect() {
          throw new Error('compile-only')
        },
        async end() {},
        options: {},
      },
    }),
  })
}

function mysqlDb() {
  return new Kysely<any>({
    dialect: new MysqlDialect({
      pool: {
        getConnection() {
          throw new Error('compile-only')
        },
        end() {
          throw new Error('compile-only')
        },
      },
    }),
  })
}

function serverDb() {
  return new Kysely<any>({
    dialect: new MssqlDialect({
      tarn: { ...Tarn, options: { min: 0, max: 1 } },
      tedious: {
        ...Tedious,
        connectionFactory: () => {
          throw new Error('compile-only')
        },
      },
    }),
  })
}

function sqliteDb() {
  return new Kysely<any>({
    dialect: new SqliteDialect({ database: new BetterSqlite3(':memory:') }),
  })
}

function compile(dialect: Pick<PaginationDialect, 'applySort'>, db: Kysely<any>, sorts: readonly object[]) {
  return dialect.applySort(db.selectFrom('users').select(['rating', 'id']), sorts as any).compile()
}

function orderBy(sql: string) {
  const at = sql.toLowerCase().indexOf('order by')
  return sql.slice(at)
}

describe('nulls emulation SQL', () => {
  const mysql = new MysqlPaginationDialect()
  const mssql = new MssqlPaginationDialect()
  const postgres = new PostgresPaginationDialect()
  const sqlite = new SqlitePaginationDialect()

  it('MySQL nulls last orders (col IS NULL) ascending before the column', () => {
    const compiled = compile(mysql, mysqlDb(), [{ col: 'users.rating', dir: 'asc', nulls: 'last' }])
    const clause = orderBy(compiled.sql)
    const lower = clause.toLowerCase()

    expect(lower).toContain('is null')
    expect(lower).toMatch(/\(.*is null\) asc,/)
    expect(lower.indexOf('is null) asc')).toBeLessThan(lower.lastIndexOf('rating'))
    expect(lower).not.toContain('nulls last')
    expect(lower).not.toContain('nulls first')
  })

  it('MySQL nulls last stays ascending when the column is descending', () => {
    const compiled = compile(mysql, mysqlDb(), [{ col: 'users.rating', dir: 'desc', nulls: 'last' }])
    const lower = orderBy(compiled.sql).toLowerCase()

    expect(lower).toMatch(/\(.*is null\) asc,/)
    expect(lower).toMatch(/rating` desc/)
  })

  it('SQL Server nulls first orders IIF descending', () => {
    const compiled = compile(mssql, serverDb(), [{ col: 'users.rating', dir: 'asc', nulls: 'first' }])
    const clause = orderBy(compiled.sql)

    expect(clause).toContain('IIF')
    expect(clause.toLowerCase()).toMatch(/iif\(.*\) desc/)
    expect(clause.toLowerCase()).not.toContain('nulls first')
    expect(clause.toLowerCase()).not.toContain('nulls last')
  })

  it('omitted nulls emit neither a leading key nor a NULLS directive', () => {
    const sorts = [{ col: 'users.rating', dir: 'asc' }]
    for (const compiled of [compile(mysql, mysqlDb(), sorts), compile(mssql, serverDb(), sorts)]) {
      const lower = compiled.sql.toLowerCase()
      expect(lower).not.toContain('is null')
      expect(compiled.sql).not.toContain('IIF')
      expect(lower).not.toContain('nulls first')
      expect(lower).not.toContain('nulls last')
    }
  })

  it('Postgres and SQLite keep NULLS FIRST/LAST and skip the leading key', async () => {
    const sqliteConn = sqliteDb()
    try {
      const pg = compile(postgres, postgresDb(), [{ col: 'users.rating', dir: 'asc', nulls: 'last' }])
      const lite = compile(sqlite, sqliteConn, [{ col: 'users.rating', dir: 'desc', nulls: 'first' }])

      expect(pg.sql.toLowerCase()).toContain('nulls last')
      expect(lite.sql.toLowerCase()).toContain('nulls first')
      for (const compiled of [pg, lite]) {
        expect(compiled.sql).not.toContain('IIF')
        expect(compiled.sql.toLowerCase()).not.toContain('is null')
      }
    } finally {
      await sqliteConn.destroy()
    }
  })

  it('rejects an unrecognized nulls value', () => {
    expect(() => compile(mysql, mysqlDb(), [{ col: 'users.rating', nulls: 'middle' }])).toThrow(
      expect.objectContaining({ code: 'INVALID_SORT' }),
    )
    expect(() => compile(postgres, postgresDb(), [{ col: 'users.rating', nulls: 'middle' }])).toThrow(
      expect.objectContaining({ code: 'INVALID_SORT' }),
    )
  })

  it('page token sort values omit the null indicator and omitted signatures stay the same', () => {
    const explicit = [
      { col: 'users.rating', dir: 'asc' as const, nulls: 'last' as const },
      { col: 'users.id', dir: 'asc' as const },
    ]
    const payload = resolveCursor({ rating: null, id: 4 }, explicit as any)

    expect(Object.keys(payload.k)).toEqual(['rating', 'id'])
    expect(payload.k).toEqual({ rating: null, id: 4 })

    const omitted = [
      { col: 'users.rating', dir: 'asc' as const },
      { col: 'users.id', dir: 'asc' as const },
    ]
    const preimage = 'users.rating:asc:-|users.id:asc:-'
    expect(sortSignature(omitted as any)).toBe(createHash('sha256').update(preimage).digest('hex').slice(0, 8))
    expect(sortSignature(explicit as any)).toBe(
      createHash('sha256').update('users.rating:asc:last|users.id:asc:-').digest('hex').slice(0, 8),
    )
  })
})
