/**
 * Reproductions for cursor, codec, and page-flag bugs.
 * Assertions are the corrected behavior. They fail on the current implementation.
 */
import { base64UrlCodec } from '~/codec/base64Url.js'
import { codecPipe } from '~/codec/codec.js'
import { createAesCodec } from '~/codec/encrypt.js'
import { type Stash, stashCodec } from '~/codec/stash.js'
import { superJsonCodec } from '~/codec/superJson.js'
import { CURSOR_VERSION, decodeCursor, sortSignature } from '~/cursor.js'
import { SqlitePaginationDialect } from '~/dialect/sqlite.js'
import { PaginationError } from '~/error.js'
import { classifyKeyset } from '~/keyset.js'
import { createPaginator, paginate, paginateWithEdges } from '~/paginator.js'

const dialect = new SqlitePaginationDialect()
const cursorCodec = codecPipe(superJsonCodec, base64UrlCodec)

const sorts = [
  { col: 'users.created_at', dir: 'asc' as const, notNull: true as const },
  { col: 'users.id', dir: 'asc' as const },
]

const row = { id: 1, name: 'a', created_at: new Date('2023-01-01T00:00:00.000Z') }
const row2 = { id: 2, name: 'b', created_at: new Date('2023-01-02T00:00:00.000Z') }

function rowsBuilder<T>(rows: T[]) {
  const self = {
    limit() {
      return self
    },
    offset() {
      return self
    },
    top() {
      return self
    },
    fetch() {
      return self
    },
    orderBy() {
      return self
    },
    where() {
      return self
    },
    execute: () => Promise.resolve(rows),
  }
  return self as any
}

function sequenceBuilder<T>(pages: T[][]) {
  let index = 0
  const self = {
    limit() {
      return self
    },
    offset() {
      return self
    },
    top() {
      return self
    },
    fetch() {
      return self
    },
    orderBy() {
      return self
    },
    where() {
      return self
    },
    execute: () => Promise.resolve(pages[Math.min(index++, pages.length - 1)] ?? []),
  }
  return self as any
}

describe('cursor token reproductions', () => {
  it('sort signature changes when the column changes and the output name does not', () => {
    const createdAt = [
      { col: 'posts.created_at', output: 'ts', dir: 'desc' as const },
      { col: 'posts.id', output: 'id', dir: 'desc' as const },
    ]
    const updatedAt = [
      { col: 'posts.updated_at', output: 'ts', dir: 'desc' as const },
      { col: 'posts.id', output: 'id', dir: 'desc' as const },
    ]

    expect(sortSignature(createdAt as any)).not.toEqual(sortSignature(updatedAt as any))
  })

  it('rejects a cursor that omits an inherited property name', () => {
    const inherited = [
      { col: 'users.toString', output: 'toString', dir: 'asc' },
      { col: 'users.id', dir: 'asc' },
    ] as any
    const payload = { v: CURSOR_VERSION, sig: sortSignature(inherited), k: { id: 1 } }

    expect(() => classifyKeyset(inherited, payload)).toThrowError(expect.objectContaining({ code: 'INVALID_TOKEN' }))
  })

  it('PaginationError.name is PaginationError', () => {
    expect(new PaginationError({ message: 'nope', code: 'INVALID_LIMIT' }).name).toBe('PaginationError')
  })

  it('rejects a cursor value that is not a scalar', async () => {
    const payload = {
      v: CURSOR_VERSION,
      sig: sortSignature(sorts as any),
      k: { created_at: { nested: true }, id: 1 },
    }
    const token = await cursorCodec.encode(payload)

    await expect(decodeCursor({ nextPage: token }, cursorCodec)).rejects.toMatchObject({ code: 'INVALID_TOKEN' })
  })

  it('createPaginator rejects a non-positive maxLimit', () => {
    expect(() => createPaginator({ dialect, maxLimit: 0 })).toThrow(/maxLimit/i)
  })

  it('rejects a page whose final sort key is null', async () => {
    const query = rowsBuilder([{ id: null, name: 'a' }])
    const nullableFinal = [
      { col: 'users.name', dir: 'asc' },
      { col: 'users.id', dir: 'asc' },
    ]

    await expect(paginate({ query, sorts: nullableFinal as any, limit: 10, dialect })).rejects.toMatchObject({
      code: 'INVALID_TOKEN',
    })
  })

  it('an empty next seek reports hasPrevPage', async () => {
    const query = sequenceBuilder([[row], []])
    const first = await paginate({ query, sorts: sorts as any, limit: 1, dialect })

    const next = await paginate({
      query,
      sorts: sorts as any,
      limit: 1,
      dialect,
      cursor: { nextPage: first.endCursor! },
    })

    expect(next.items).toEqual([])
    expect(next.hasPrevPage).toBe(true)
  })

  it('an empty prev seek reports hasNextPage', async () => {
    const query = sequenceBuilder([[row], []])
    const first = await paginate({ query, sorts: sorts as any, limit: 1, dialect })

    const prev = await paginate({
      query,
      sorts: sorts as any,
      limit: 1,
      dialect,
      cursor: { prevPage: first.startCursor! },
    })

    expect(prev.items).toEqual([])
    expect(prev.hasNextPage).toBe(true)
  })

  it('edge cursors match startCursor and endCursor', async () => {
    const aes = codecPipe(superJsonCodec, createAesCodec('0123456789abcdef'), base64UrlCodec)
    const page = await paginateWithEdges({
      query: rowsBuilder([row, row2]),
      sorts: sorts as any,
      limit: 10,
      dialect,
      cursorCodec: aes,
    })

    expect(page.edges[0]?.cursor).toBe(page.startCursor)
    expect(page.edges.at(-1)?.cursor).toBe(page.endCursor)
  })

  it('startCursor and endCursor match when the page has one row', async () => {
    const aes = codecPipe(superJsonCodec, createAesCodec('0123456789abcdef'), base64UrlCodec)
    const page = await paginate({
      query: rowsBuilder([row]),
      sorts: sorts as any,
      limit: 10,
      dialect,
      cursorCodec: aes,
    })

    expect(page.startCursor).toBe(page.endCursor)
  })

  it('one stash write per page row', async () => {
    const storage = new Map<string, string>()
    const stash: Stash = {
      get: async (key) => storage.get(key) ?? null,
      set: async (key, value) => {
        if (typeof value !== 'string') throw new TypeError(`stash received ${typeof value}`)
        storage.set(key, value)
      },
    }

    const page = await paginateWithEdges({
      query: rowsBuilder([row]),
      sorts: sorts as any,
      limit: 10,
      dialect,
      cursorCodec: codecPipe(superJsonCodec, stashCodec(stash)),
    })

    expect(storage.size).toBe(1)
    expect(page.startCursor).toBe(page.endCursor)
    expect(page.edges[0]?.cursor).toBe(page.startCursor)
    expect(storage.has(page.startCursor!)).toBe(true)
  })

  it('stashCodec used as cursorCodec round-trips a page', async () => {
    const storage = new Map<string, string>()
    const stash: Stash = {
      get: async (key) => storage.get(key) ?? null,
      set: async (key, value) => {
        if (typeof value !== 'string') throw new TypeError(`stash received ${typeof value}`)
        storage.set(key, value)
      },
    }

    await expect(
      paginate({
        query: rowsBuilder([row]),
        sorts: sorts as any,
        limit: 10,
        dialect,
        cursorCodec: stashCodec(stash),
      }),
    ).resolves.toMatchObject({ items: [expect.objectContaining({ id: 1 })] })
  })
})
