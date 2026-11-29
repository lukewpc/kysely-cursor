import type { SelectQueryBuilder } from 'kysely'

import { base64UrlCodec } from '~/codec/base64Url.js'
import { codecPipe } from '~/codec/codec.js'
import { superJsonCodec } from '~/codec/superJson.js'
import * as cursorModule from '~/cursor.js'
import { buildCursorPredicateRecursive, CURSOR_VERSION, decodeCursor, resolveCursor, sortSignature } from '~/cursor.js'
import { PaginationError } from '~/error.js'
import { paginate, paginateWithEdges } from '~/paginator.js'
import type { SortSet } from '~/sorting.js'
import type { PaginationDialect } from '~/types.js'

type UserRow = {
  id: number
  name: string | null
  created_at: Date
  is_active: boolean
  orders_count: bigint
}

type DB = {
  users: UserRow
}

function makeBuilder<DB, TB extends keyof DB, O>(rows: O[]): SelectQueryBuilder<DB, TB, O> {
  const self = {
    // postgres
    limit(_: number) {
      return self as unknown as SelectQueryBuilder<DB, TB, O>
    },
    // mssql
    top(_: number) {
      return self as unknown as SelectQueryBuilder<DB, TB, O>
    },
    orderBy(_: any, __?: any) {
      return self as unknown as SelectQueryBuilder<DB, TB, O>
    },
    clearOrderBy() {
      return this
    },
    clearLimit() {
      return this
    },
    clearOffset() {
      return this
    },
    where(_: any) {
      return self as unknown as SelectQueryBuilder<DB, TB, O>
    },
    execute() {
      return Promise.resolve(rows) as Promise<O[]>
    },
  }
  return self as unknown as SelectQueryBuilder<DB, TB, O>
}

const TestDialect: PaginationDialect = {
  meta: {
    supportsNullSortDirective: true,
    defaultNullsSortAsc: 'last',
    supportsRowValueCompare: true,
  },
  applyLimit: (builder, limit) => ((builder as any).limit ? (builder as any).limit(limit) : builder),
  applyOffset: (builder) => builder,
  applySort: (builder, sorts) =>
    sorts.reduce((acc, s) => (acc as any).orderBy(s.col as any, s.dir ?? 'asc'), builder as any),
  applyCursor: (builder) => builder,
}

const cursorCodec = codecPipe(superJsonCodec, base64UrlCodec)

const validSortsQualifiedOnly: SortSet<DB, 'users', UserRow> = [
  { col: 'users.created_at', dir: 'asc' },
  { col: 'users.id', dir: 'asc' },
]

describe('paginate (runtime)', () => {
  it('encodes/decodes bigint values in nextPage tokens', async () => {
    const sorts: SortSet<DB, 'users', UserRow> = [
      { col: 'users.orders_count', output: 'orders_count', dir: 'desc' },
      { col: 'users.id', output: 'id', dir: 'asc' },
    ]

    const item: UserRow = {
      id: 42,
      name: null,
      created_at: new Date('2023-01-01T00:00:00Z'),
      is_active: true,
      orders_count: BigInt('1234567890123456789'),
    }

    const payload = resolveCursor(item, sorts)
    const token = await cursorCodec.encode(payload)
    const decoded = await decodeCursor({ nextPage: token }, cursorCodec)
    expect(typeof (decoded as any).payload.k.orders_count).toBe('bigint')
    expect((decoded as any).payload.k.orders_count).toEqual(BigInt('1234567890123456789'))
  })

  it('handles empty result sets (no nextPage)', async () => {
    const builder = makeBuilder<DB, 'users', UserRow>([]) // no rows
    const res = await paginate({
      query: builder,
      sorts: validSortsQualifiedOnly,
      limit: 10,
      dialect: TestDialect,
    })
    expect(res.items).toEqual([])
    expect(res.nextPage).toBeUndefined()
    expect(res.hasPrevPage).toBe(false)
    expect(res.hasNextPage).toBe(false)
  })

  it('marks hasPrevPage when offset is past the end with no rows', async () => {
    const builder = makeBuilder<DB, 'users', UserRow>([])
    const res = await paginate({
      query: builder,
      sorts: validSortsQualifiedOnly,
      limit: 10,
      cursor: { offset: 100 },
      dialect: TestDialect,
    })
    expect(res.items).toEqual([])
    expect(res.prevPage).toBeUndefined()
    expect(res.nextPage).toBeUndefined()
    expect(res.hasPrevPage).toBe(true)
    expect(res.hasNextPage).toBe(false)
  })

  it('does not mark hasPrevPage for offset 0 empty page', async () => {
    const builder = makeBuilder<DB, 'users', UserRow>([])
    const res = await paginate({
      query: builder,
      sorts: validSortsQualifiedOnly,
      limit: 10,
      cursor: { offset: 0 },
      dialect: TestDialect,
    })
    expect(res.items).toEqual([])
    expect(res.hasPrevPage).toBe(false)
  })

  it('throws on empty sorts at runtime', async () => {
    const builder = makeBuilder<DB, 'users', UserRow>([])
    await expect(
      paginate({
        query: builder,
        sorts: [] as any,
        limit: 5,
        dialect: TestDialect,
      }),
    ).rejects.toThrow(/Cannot paginate without sorting/i)
  })

  it('throws on invalid cursor', async () => {
    await expect(decodeCursor({ invalid: 'invalid' } as any, cursorCodec)).rejects.toThrow(/Invalid cursor/i)
  })
})

describe('input validation', () => {
  it('rejects non-integer and non-positive limits as INVALID_LIMIT', async () => {
    const builder = makeBuilder<DB, 'users', UserRow>([])
    for (const limit of [0, -1, 2.5, Number.NaN]) {
      await expect(
        paginate({
          query: builder,
          sorts: validSortsQualifiedOnly,
          limit,
          dialect: TestDialect,
        }),
      ).rejects.toMatchObject({ code: 'INVALID_LIMIT', message: 'Invalid page size limit' })
    }
  })

  it('rejects limit above maxLimit as INVALID_LIMIT', async () => {
    const builder = makeBuilder<DB, 'users', UserRow>([])
    await expect(
      paginate({
        query: builder,
        sorts: validSortsQualifiedOnly,
        limit: 50,
        dialect: TestDialect,
        maxLimit: 25,
      }),
    ).rejects.toMatchObject({ code: 'INVALID_LIMIT', message: /maxLimit \(25\)/ })
  })

  it('allows limit equal to maxLimit', async () => {
    const builder = makeBuilder<DB, 'users', UserRow>([])
    await expect(
      paginate({
        query: builder,
        sorts: validSortsQualifiedOnly,
        limit: 25,
        dialect: TestDialect,
        maxLimit: 25,
      }),
    ).resolves.toMatchObject({ items: [] })
  })

  it('rejects negative and non-integer offsets as INVALID_TOKEN', async () => {
    for (const offset of [-1, 1.5, Number.NaN]) {
      await expect(decodeCursor({ offset }, cursorCodec)).rejects.toMatchObject({
        code: 'INVALID_TOKEN',
        message: 'Invalid pagination offset',
      })
    }
  })

  it('accepts zero and positive integer offsets', async () => {
    await expect(decodeCursor({ offset: 0 }, cursorCodec)).resolves.toEqual({ type: 'offset', offset: 0 })
    await expect(decodeCursor({ offset: 42 }, cursorCodec)).resolves.toEqual({ type: 'offset', offset: 42 })
  })

  it('surfaces invalid offsets from paginate as INVALID_TOKEN, not UNEXPECTED_ERROR', async () => {
    const builder = makeBuilder<DB, 'users', UserRow>([])
    await expect(
      paginate({
        query: builder,
        sorts: validSortsQualifiedOnly,
        limit: 5,
        cursor: { offset: -3 },
        dialect: TestDialect,
      }),
    ).rejects.toMatchObject({ code: 'INVALID_TOKEN', message: 'Invalid pagination offset' })
  })
})

describe('paginateWithEdges (runtime)', () => {
  it('handles empty result sets (no rows)', async () => {
    const builder = makeBuilder<DB, 'users', UserRow>([]) // no rows
    const res = await paginateWithEdges({
      query: builder,
      sorts: validSortsQualifiedOnly,
      limit: 10,
      dialect: TestDialect,
    })
    expect(res.edges).toEqual([])
    expect(res.nextPage).toBeUndefined()
  })

  it('emits one edge per item and edges preserve the node', async () => {
    const rows: UserRow[] = [
      {
        id: 1,
        name: 'Alpha',
        created_at: new Date('2023-01-01T00:00:00Z'),
        is_active: true,
        orders_count: BigInt(1),
      },
      {
        id: 2,
        name: 'Beta',
        created_at: new Date('2023-01-02T00:00:00Z'),
        is_active: true,
        orders_count: BigInt(2),
      },
      {
        id: 3,
        name: 'Gamma',
        created_at: new Date('2023-01-03T00:00:00Z'),
        is_active: false,
        orders_count: BigInt(3),
      },
    ]

    // builder returns all rows, paginate will slice to limit
    const builder = makeBuilder<DB, 'users', UserRow>(rows)

    const res = await paginateWithEdges({
      query: builder,
      sorts: validSortsQualifiedOnly,
      limit: 2,
      dialect: TestDialect,
      cursorCodec,
    })

    // paginate should have taken first 2
    expect(res.edges).toHaveLength(2)
    expect(res.edges.map((e) => e.node.id)).toEqual([rows[0]!.id, rows[1]!.id])

    // cursors should be decodable and match the sort signature + key values
    const sig = sortSignature(validSortsQualifiedOnly)

    for (let i = 0; i < res.edges.length; i++) {
      const edge = res.edges[i]!
      const decoded: any = await cursorCodec.decode(edge.cursor)
      expect(decoded.sig).toBe(sig)
      // sorts = [users.created_at, users.id], so keys must exist
      expect(decoded.k.created_at).toEqual(rows[i]!.created_at)
      expect(decoded.k.id).toEqual(rows[i]!.id)
    }
  })

  it('preserves pagination tokens from paginate()', async () => {
    const rows: UserRow[] = [
      {
        id: 1,
        name: 'Alpha',
        created_at: new Date('2023-01-01T00:00:00Z'),
        is_active: true,
        orders_count: BigInt(1),
      },
      {
        id: 2,
        name: 'Beta',
        created_at: new Date('2023-01-02T00:00:00Z'),
        is_active: true,
        orders_count: BigInt(2),
      },
      {
        id: 3,
        name: 'Gamma',
        created_at: new Date('2023-01-03T00:00:00Z'),
        is_active: true,
        orders_count: BigInt(3),
      },
    ]

    const builder = makeBuilder<DB, 'users', UserRow>(rows)

    const { nextPage, prevPage } = await paginateWithEdges({
      query: builder,
      sorts: validSortsQualifiedOnly,
      limit: 2,
      dialect: TestDialect,
      cursorCodec,
    })

    // underlying paginate() should have seen "over-fetched" (3 > 2) and produced nextPage
    expect(nextPage).toBeTruthy()
    // prevPage should be undefined on the very first page
    expect(prevPage).toBeUndefined()
  })

  it('wraps edge generation errors in PaginationError', async () => {
    const rows: UserRow[] = [
      {
        id: 10,
        name: 'Alpha',
        created_at: new Date('2023-01-04T00:00:00Z'),
        is_active: true,
        orders_count: BigInt(99),
      },
    ]

    const builder = makeBuilder<DB, 'users', UserRow>(rows)

    const innerError = new Error('cannot encode edge cursor')
    vi.spyOn(cursorModule, 'resolveEdges').mockImplementation(async () => {
      throw innerError
    })

    await expect(
      paginateWithEdges({
        query: builder,
        sorts: validSortsQualifiedOnly,
        limit: 10,
        dialect: TestDialect,
        cursorCodec,
      }),
    ).rejects.toThrow(
      new PaginationError({
        message: 'Failed to generate edges',
        code: 'UNEXPECTED_ERROR',
        cause: innerError,
      }),
    )
  })

  it('propagates PaginationError from edge generation unchanged', async () => {
    const rows: UserRow[] = [
      {
        id: 10,
        name: 'Boom',
        created_at: new Date('2023-01-04T00:00:00Z'),
        is_active: true,
        orders_count: BigInt(99),
      },
    ]

    const builder = makeBuilder<DB, 'users', UserRow>(rows)

    const paginationError = new PaginationError({ message: 'Error', code: 'UNEXPECTED_ERROR' })

    vi.spyOn(cursorModule, 'resolveEdges').mockImplementation(async () => {
      throw paginationError
    })

    await expect(
      paginateWithEdges({
        query: builder,
        sorts: validSortsQualifiedOnly,
        limit: 10,
        dialect: TestDialect,
        cursorCodec,
      }),
    ).rejects.toThrow(paginationError)
  })
})

describe('null-aware sorting', () => {
  it('includes nulls directive in sortSignature', () => {
    const sortsNullsFirst: SortSet<DB, 'users', UserRow> = [
      { col: 'users.created_at', dir: 'asc', nulls: 'first' },
      { col: 'users.id', dir: 'asc' },
    ]
    const sortsNullsLast: SortSet<DB, 'users', UserRow> = [
      { col: 'users.created_at', dir: 'asc', nulls: 'last' },
      { col: 'users.id', dir: 'asc' },
    ]
    const sortsOmitted: SortSet<DB, 'users', UserRow> = [
      { col: 'users.created_at', dir: 'asc' },
      { col: 'users.id', dir: 'asc' },
    ]

    const sigFirst = sortSignature(sortsNullsFirst)
    const sigLast = sortSignature(sortsNullsLast)
    const sigOmitted = sortSignature(sortsOmitted)

    expect(sigFirst).not.toEqual(sigLast)
    expect(sigOmitted).not.toEqual(sigFirst)
    expect(sigOmitted).not.toEqual(sigLast)
  })

  it('builds predicate for a NULL cursor value when nulls come first', () => {
    const sorts: SortSet<DB, 'users', UserRow> = [
      { col: 'users.name', dir: 'asc', nulls: 'first' },
      { col: 'users.id', dir: 'asc' },
    ]

    const decoded = {
      v: CURSOR_VERSION,
      sig: sortSignature(sorts),
      k: {
        name: null,
        id: 10,
      },
    }

    const eb: any = (col: any, op: any, value: any) => ({ type: 'cmp', col, op, value })
    eb.and = (parts: any[]) => ({ type: 'and', parts })
    eb.or = (parts: any[]) => ({ type: 'or', parts })

    const predicate = buildCursorPredicateRecursive(eb, sorts, decoded, TestDialect.meta)

    expect(predicate).toMatchObject({
      type: 'or',
      parts: [
        {
          type: 'and',
          parts: [
            {
              type: 'cmp',
              col: 'users.name',
              op: 'is',
              value: null,
            },
            {
              type: 'or',
              parts: [
                {
                  type: 'and',
                  parts: [
                    {
                      type: 'cmp',
                      col: 'users.id',
                      op: 'is not',
                      value: null,
                    },
                    {
                      type: 'cmp',
                      col: 'users.id',
                      op: '>',
                      value: 10,
                    },
                  ],
                },
                {
                  type: 'cmp',
                  col: 'users.id',
                  op: 'is',
                  value: null,
                },
              ],
            },
          ],
        },
        {
          type: 'cmp',
          col: 'users.name',
          op: 'is not',
          value: null,
        },
      ],
    })
  })

  it('builds predicate for a NULL cursor value when nulls come last', () => {
    const sorts: SortSet<DB, 'users', UserRow> = [
      { col: 'users.name', dir: 'asc', nulls: 'last' },
      { col: 'users.id', dir: 'asc' },
    ]

    const decoded = {
      v: CURSOR_VERSION,
      sig: sortSignature(sorts),
      k: {
        name: null,
        id: 10,
      },
    }

    const eb: any = (col: any, op: any, value: any) => ({ type: 'cmp', col, op, value })
    eb.and = (parts: any[]) => ({ type: 'and', parts })
    eb.or = (parts: any[]) => ({ type: 'or', parts })

    const predicate = buildCursorPredicateRecursive(eb, sorts, decoded, TestDialect.meta)

    expect(predicate).toMatchObject({
      type: 'and',
      parts: [
        {
          type: 'cmp',
          col: 'users.name',
          op: 'is',
          value: null,
        },
        {
          type: 'or',
          parts: [
            {
              type: 'and',
              parts: [
                {
                  type: 'cmp',
                  col: 'users.id',
                  op: 'is not',
                  value: null,
                },
                {
                  type: 'cmp',
                  col: 'users.id',
                  op: '>',
                  value: 10,
                },
              ],
            },
            {
              type: 'cmp',
              col: 'users.id',
              op: 'is',
              value: null,
            },
          ],
        },
      ],
    })
  })

  it('rejects a NULL value on the final sort key', () => {
    const sorts: SortSet<DB, 'users', UserRow> = [
      { col: 'users.name', dir: 'asc', nulls: 'first' },
      { col: 'users.id', dir: 'asc' },
    ]

    const decoded = {
      v: CURSOR_VERSION,
      sig: sortSignature(sorts),
      k: {
        name: 'Alpha',
        id: null, // final sort must be non-nullable — token is malformed/tampered
      },
    }

    const eb: any = (col: any, op: any, value: any) => ({ type: 'cmp', col, op, value })
    eb.and = (parts: any[]) => ({ type: 'and', parts })
    eb.or = (parts: any[]) => ({ type: 'or', parts })

    expect(() => buildCursorPredicateRecursive(eb, sorts, decoded, TestDialect.meta)).toThrowError(
      expect.objectContaining({ code: 'INVALID_TOKEN' }),
    )
  })
})

describe('cursor token hygiene', () => {
  it('classifies undecodable tokens as INVALID_TOKEN', async () => {
    await expect(decodeCursor({ nextPage: '!!!not-a-token!!!' }, cursorCodec)).rejects.toMatchObject({
      code: 'INVALID_TOKEN',
    })
  })

  it('classifies decodable but malformed payloads as INVALID_TOKEN', async () => {
    const token = await cursorCodec.encode({ hello: 'world' })
    await expect(decodeCursor({ nextPage: token }, cursorCodec)).rejects.toMatchObject({
      code: 'INVALID_TOKEN',
      message: 'Invalid page token',
    })
  })

  it('rejects tokens from an incompatible cursor version loudly', async () => {
    const sorts = validSortsQualifiedOnly
    const payload = { ...resolveCursor({ id: 1, created_at: new Date() } as any, sorts), v: 999 }
    const token = await cursorCodec.encode(payload)

    await expect(decodeCursor({ nextPage: token }, cursorCodec)).rejects.toMatchObject({
      code: 'INVALID_TOKEN',
      message: 'Unsupported cursor version: 999',
    })
  })

  it('rejects legacy tokens without a version field', async () => {
    const sorts = validSortsQualifiedOnly
    const payload: any = resolveCursor({ id: 1, created_at: new Date() } as any, sorts)
    delete payload.v // simulate a token minted before versioning existed
    const token = await cursorCodec.encode(payload)

    await expect(decodeCursor({ nextPage: token }, cursorCodec)).rejects.toMatchObject({
      code: 'INVALID_TOKEN',
      message: 'Invalid page token',
    })
  })

  it('round-trips payloads including the version field', async () => {
    const sorts = validSortsQualifiedOnly
    const payload = resolveCursor({ id: 1, created_at: new Date('2023-01-01T00:00:00Z') } as any, sorts)
    expect(payload.v).toBe(CURSOR_VERSION)

    const token = await cursorCodec.encode(payload)
    const decoded = await decodeCursor({ nextPage: token }, cursorCodec)
    expect(decoded).toMatchObject({ type: 'next', payload: { v: CURSOR_VERSION, sig: payload.sig } })
  })
})
