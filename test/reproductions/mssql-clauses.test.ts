/**
 * Reproductions for docs/bugs/preexisting-order-limit-offset.md on SQL Server.
 * Compiles SQL only. Assertions fail while TOP is combined with a leftover LIMIT or OFFSET.
 */
import { Kysely, MssqlDialect } from 'kysely'
import * as Tarn from 'tarn'
import * as Tedious from 'tedious'

import { MssqlPaginationDialect } from '~/dialect/mssql.js'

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

const sorts = [{ col: 'users.id', dir: 'asc' as const }]
const dialect = new MssqlPaginationDialect()

describe('SQL Server clause reproductions', () => {
  it('keyset SQL Server queries do not keep a previous LIMIT', () => {
    const base = serverDb().selectFrom('users').select(['id']).limit(10)
    const compiled = dialect.applyLimit(dialect.applySort(base as any, sorts as any), 6, 'next').compile()

    expect(compiled.sql.toLowerCase()).toContain('top(')
    expect(compiled.sql.toLowerCase()).not.toContain('limit')
  })

  it('keyset SQL Server queries do not keep a previous OFFSET', () => {
    const base = serverDb().selectFrom('users').select(['id']).offset(5)
    const compiled = dialect.applyLimit(dialect.applySort(base as any, sorts as any), 6, 'next').compile()

    expect(compiled.sql.toLowerCase()).toContain('top(')
    expect(compiled.sql.toLowerCase()).not.toContain('offset')
  })
})
