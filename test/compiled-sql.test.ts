/**
 * Compile-only snapshots of today's keyset SQL. Never execute().
 * Peer floor kysely >=0.28.6. Test range ^0.29.4 (resolved 0.29.4).
 */
import { Kysely, MssqlDialect, MysqlDialect, PostgresDialect } from 'kysely'
import * as Tarn from 'tarn'
import * as Tedious from 'tedious'

import { MssqlPaginationDialect } from '~/dialect/mssql.js'
import { MysqlPaginationDialect } from '~/dialect/mysql.js'
import { PostgresPaginationDialect } from '~/dialect/postgres.js'
import type { KeysetStrategy, PaginationDialect } from '~/types.js'

const LIMIT = 3
const CURSOR_K = { created_at: '2020-01-01', id: 10 }

const notNullDesc = [
  { col: 'created_at', dir: 'desc' as const, notNull: true },
  { col: 'id', dir: 'desc' as const, notNull: true },
]

const notNullAsc = [
  { col: 'created_at', dir: 'asc' as const, notNull: true },
  { col: 'id', dir: 'asc' as const, notNull: true },
]

const nullableDesc = [
  { col: 'created_at', dir: 'desc' as const },
  { col: 'id', dir: 'desc' as const },
]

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

function posts(db: Kysely<any>) {
  return db.selectFrom('posts').select(['created_at', 'id'])
}

function compileKeyset(
  dialect: PaginationDialect,
  base: ReturnType<typeof posts>,
  sorts: readonly object[],
  cursorType: 'next' | 'prev',
  keysetStrategy?: KeysetStrategy,
) {
  const cursor = {
    type: cursorType,
    payload: { v: 1 as const, sig: 'sig', k: CURSOR_K },
  }

  return dialect
    .applyCursor(
      dialect.applyLimit(dialect.applySort(base, sorts as any), LIMIT, cursorType),
      sorts as any,
      cursor,
      keysetStrategy,
    )
    .compile()
}

describe('compiled SQL snapshots kysely >=0.28.6', () => {
  const pg = new PostgresPaginationDialect()
  const my = new MysqlPaginationDialect()
  const ms = new MssqlPaginationDialect()

  it('row compare', () => {
    const compiled = compileKeyset(pg, posts(postgresDb()), notNullDesc, 'next')

    expect(compiled.sql).toBe(
      'select "created_at", "id" from "posts" where ("created_at", "id") < ($1, $2) order by "created_at" desc, "id" desc limit $3',
    )
    expect(compiled.parameters).toEqual(['2020-01-01', 10, 3])
    expect(compiled.parameters).not.toContain('<')
  })

  it('plain OR', () => {
    const compiled = compileKeyset(pg, posts(postgresDb()), notNullDesc, 'next', 'portable')

    expect(compiled.sql).toBe(
      'select "created_at", "id" from "posts" where ("created_at" < $1 or ("created_at" = $2 and "id" < $3)) order by "created_at" desc, "id" desc limit $4',
    )
    expect(compiled.parameters).toEqual(['2020-01-01', '2020-01-01', 10, 3])
  })

  it('null-safe tree', () => {
    const postgres = compileKeyset(pg, posts(postgresDb()), nullableDesc, 'next')
    const mysql = compileKeyset(my, posts(mysqlDb()), notNullDesc, 'next')

    expect(postgres.sql).toBe(
      'select "created_at", "id" from "posts" where (("created_at" is not null and "created_at" < $1) or ("created_at" is not null and "created_at" = $2 and ("id" is not null and "id" < $3))) order by "created_at" desc, "id" desc limit $4',
    )
    expect(postgres.parameters).toEqual(['2020-01-01', '2020-01-01', 10, 3])
    expect(mysql.sql).toBe(
      'select `created_at`, `id` from `posts` where ((`created_at` is not null and `created_at` < ?) or (`created_at` is not null and `created_at` = ? and ((`id` is not null and `id` < ?) or `id` is null)) or `created_at` is null) order by `created_at` desc, `id` desc limit ?',
    )
    expect(mysql.parameters).toEqual(['2020-01-01', '2020-01-01', 10, 3])
  })

  it('prev-page inversion', () => {
    const compiled = compileKeyset(pg, posts(postgresDb()), notNullAsc, 'prev')

    expect(compiled.sql).toBe(
      'select "created_at", "id" from "posts" where ("created_at", "id") > ($1, $2) order by "created_at" asc, "id" asc limit $3',
    )
    expect(compiled.parameters).toEqual(['2020-01-01', 10, 3])
  })

  describe('SQL Server TOP versus OFFSET/FETCH', () => {
    it('keyset uses top', () => {
      const compiled = compileKeyset(ms, posts(serverDb()), notNullDesc, 'next')

      expect(compiled.sql).toBe(
        'select top(3) "created_at", "id" from "posts" where ("created_at" < @1 or ("created_at" = @2 and "id" < @3)) order by "created_at" desc, "id" desc',
      )
      expect(compiled.sql).not.toContain('limit')
      expect(compiled.parameters).toEqual(['2020-01-01', '2020-01-01', 10])
    })

    it('offset cursor uses fetch', () => {
      const compiled = ms
        .applyOffset(ms.applyLimit(ms.applySort(posts(serverDb()), notNullDesc as any), 2, 'offset'), 1)
        .compile()

      expect(compiled.sql).toBe(
        'select "created_at", "id" from "posts" order by "created_at" desc, "id" desc offset @1 rows fetch next @2 rows only',
      )
      expect(compiled.sql).not.toContain('top')
      expect(compiled.parameters).toEqual([1, 2])
    })
  })
})
