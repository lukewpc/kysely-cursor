import { base64UrlCodec } from './codec/base64Url.js'
import { codecPipe } from './codec/codec.js'
import { superJsonCodec } from './codec/superJson.js'
import { decodeCursor, getSortOutput, invertNulls, resolveEdges, resolvePageTokens, sortSignature } from './cursor.js'
import { PaginationError } from './error.js'
import type { SortSet } from './sorting.js'
import { applyDefaultDirection } from './sorting.js'
import type { PaginateArgs, PaginatedResult, PaginatedResultWithEdges, Paginator, PaginatorOptions } from './types.js'

const DEFAULT_CURSOR_CODEC = codecPipe(superJsonCodec, base64UrlCodec)

export const createPaginator = (opts: PaginatorOptions): Paginator => ({
  paginate: (args) => paginate({ ...args, ...opts }),
  paginateWithEdges: (args) => paginateWithEdges({ ...args, ...opts }),
})

export const paginate = async <DB, TB extends keyof DB, O, S extends SortSet<DB, TB, O>>({
  query,
  sorts,
  limit,
  cursor,
  dialect,
  cursorCodec = DEFAULT_CURSOR_CODEC,
  keysetStrategy = 'auto',
  maxLimit,
}: PaginateArgs<DB, TB, O, S> & PaginatorOptions): Promise<PaginatedResult<O>> => {
  assertLimitSorts(limit, sorts, maxLimit)

  try {
    const decodedCursor = cursor ? await decodeCursor(cursor, cursorCodec) : null
    const sortsApplied = decodedCursor?.type === 'prev' ? invertSorts(sorts) : sorts

    let q = dialect.applySort(query, sortsApplied)
    q = dialect.applyLimit(q, limit + 1, decodedCursor?.type)

    if (decodedCursor) {
      if (decodedCursor.type === 'offset') {
        q = dialect.applyOffset(q, decodedCursor.offset)
      } else {
        const sig = sortSignature(sorts)
        if (decodedCursor.payload.sig !== sig)
          throw new PaginationError({ message: 'Page token does not match sort order', code: 'INVALID_TOKEN' })

        q = dialect.applyCursor(q, sortsApplied, decodedCursor, keysetStrategy)
      }
    }

    const rows = await q.execute()

    const items = decodedCursor?.type === 'prev' ? rows.slice(0, limit).reverse() : rows.slice(0, limit)

    const { startCursor, endCursor, prevPage, nextPage } = await resolvePageTokens(
      items,
      sorts,
      cursorCodec,
      decodedCursor,
      rows.length > limit,
    )

    // Offset past end: no rows and no keyset prev token to invent, but the client
    // is not on the first page — surface hasPrevPage so UIs can step back via offset.
    const emptyOffsetPastStart = items.length === 0 && decodedCursor?.type === 'offset' && decodedCursor.offset > 0

    return {
      items,
      prevPage,
      nextPage,
      startCursor,
      endCursor,
      hasPrevPage: !!prevPage || emptyOffsetPastStart,
      hasNextPage: !!nextPage,
    }
  } catch (error) {
    if (error instanceof PaginationError) throw error
    throw new PaginationError({ message: 'Failed to paginate', cause: error as Error, code: 'UNEXPECTED_ERROR' })
  }
}

export const paginateWithEdges = async <DB, TB extends keyof DB, O, S extends SortSet<DB, TB, O>>(
  args: PaginateArgs<DB, TB, O, S> & PaginatorOptions,
): Promise<PaginatedResultWithEdges<O>> => {
  const { sorts, cursorCodec = DEFAULT_CURSOR_CODEC } = args
  const { items, ...paginated } = await paginate(args)

  try {
    const edges = await resolveEdges(items, sorts, cursorCodec)

    return {
      ...paginated,
      edges,
    }
  } catch (error) {
    if (error instanceof PaginationError) throw error
    throw new PaginationError({ message: 'Failed to generate edges', cause: error as Error, code: 'UNEXPECTED_ERROR' })
  }
}

const assertLimitSorts = (limit: number, sorts: readonly unknown[], maxLimit?: number) => {
  if (!(Number.isInteger(limit) && limit > 0))
    throw new PaginationError({ message: 'Invalid page size limit', code: 'INVALID_LIMIT' })
  if (maxLimit !== undefined) {
    if (!(Number.isInteger(maxLimit) && maxLimit > 0))
      throw new PaginationError({ message: 'Invalid maxLimit', code: 'INVALID_LIMIT' })
    if (limit > maxLimit)
      throw new PaginationError({
        message: `Page size limit exceeds maxLimit (${maxLimit})`,
        code: 'INVALID_LIMIT',
      })
  }
  if (!Array.isArray(sorts) || sorts.length < 1)
    throw new PaginationError({ message: 'Cannot paginate without sorting', code: 'INVALID_SORT' })

  const outputNames = sorts.map((sort) => getSortOutput(sort as any))
  if (new Set(outputNames).size !== outputNames.length)
    throw new PaginationError({ message: 'Duplicate sort output names', code: 'INVALID_SORT' })
}

const invertSorts = <S extends SortSet<any, any, any>>(sorts: S): S =>
  sorts.map((s) => ({
    ...s,
    dir: applyDefaultDirection(s.dir) === 'desc' ? 'asc' : 'desc',
    // explicit null placement must also flip so the inverted ORDER BY is the exact
    // reverse of the forward order (e.g. ASC NULLS LAST reverses to DESC NULLS FIRST).
    // when unset, placement is derived from the (inverted) direction, so leave it undefined.
    nulls: s.nulls ? invertNulls(s.nulls) : undefined,
  })) as unknown as S
