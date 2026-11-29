import type { OrderByExpression, ReferenceExpression, SelectQueryBuilder } from 'kysely'

import { PaginationError } from '~/error.js'

import type { DecodedCursorNextPrev } from '../cursor.js'
import { emitKeysetPredicate } from '../keyset.js'
import type { SortSet } from '../sorting.js'
import type { DialectMeta, KeysetStrategy, PaginationDialect } from '../types.js'

export abstract class BasePaginationDialect implements PaginationDialect {
  abstract meta: DialectMeta

  applyLimit<DB, TB extends keyof DB, O>(
    builder: SelectQueryBuilder<DB, TB, O>,
    limit: number,
  ): SelectQueryBuilder<DB, TB, O> {
    return builder.clearLimit().clearOffset().limit(limit)
  }

  applyOffset<DB, TB extends keyof DB, O>(
    builder: SelectQueryBuilder<DB, TB, O>,
    offset: number,
  ): SelectQueryBuilder<DB, TB, O> {
    return builder.offset(offset)
  }

  applySort<DB, TB extends keyof DB, O>(
    builder: SelectQueryBuilder<DB, TB, O>,
    sorts: SortSet<DB, TB, O>,
  ): SelectQueryBuilder<DB, TB, O> {
    for (const s of sorts) {
      const dir = s.dir ?? 'asc'

      if (s.nulls && !this.meta.supportsNullSortDirective) {
        let nullDir: 'asc' | 'desc'
        switch (s.nulls) {
          case 'last':
            nullDir = 'asc'
            break
          case 'first':
            nullDir = 'desc'
            break
          default:
            throw new PaginationError({
              message: 'Unsupported nulls first/last',
              code: 'INVALID_SORT',
            })
        }
        builder = builder.orderBy(
          this.nullSortKey(s.col as ReferenceExpression<DB, TB>) as OrderByExpression<DB, TB, O>,
          nullDir,
        )
      }

      builder = builder.orderBy(s.col as OrderByExpression<DB, TB, O>, (a) => {
        const sort = dir === 'desc' ? a.desc() : a.asc()

        if (!s.nulls || !this.meta.supportsNullSortDirective) return sort

        switch (s.nulls) {
          case 'first':
            return sort.nullsFirst()
          case 'last':
            return sort.nullsLast()
          default:
            throw new PaginationError({
              message: 'Unsupported nulls first/last',
              code: 'INVALID_SORT',
            })
        }
      })
    }

    return builder as SelectQueryBuilder<DB, TB, O>
  }

  protected nullSortKey(_col: ReferenceExpression<any, any>): OrderByExpression<any, any, any> {
    throw new PaginationError({
      code: 'INVALID_SORT',
      message: 'This dialect does not support nulls first/last',
    })
  }

  applyCursor<DB, TB extends keyof DB, O>(
    query: SelectQueryBuilder<DB, TB, O>,
    sorts: SortSet<DB, TB, O>,
    cursor: DecodedCursorNextPrev,
    keysetStrategy: KeysetStrategy = 'auto',
  ): SelectQueryBuilder<DB, TB, O> {
    return query.where((eb) => emitKeysetPredicate(eb, sorts, cursor.payload, this.meta, keysetStrategy))
  }
}
