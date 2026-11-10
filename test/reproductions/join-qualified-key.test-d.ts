/**
 * Reproduction for docs/bugs/join-qualified-column-type-hole.md.
 * Typecheck fails while `authors.id` is assignable to the result field `id`.
 */
import type { SortSet } from '~/sorting.js'

type DB = {
  posts: { id: number; created_at: Date }
  authors: { id: number; name: string }
}

type Row = { id: number; created_at: Date }

type AuthorsIdSort = [{ col: 'authors.id'; dir: 'asc' }]
type Hole = AuthorsIdSort extends SortSet<DB, 'posts' | 'authors', Row> ? true : false

describe('join qualified column', () => {
  it('does not treat authors.id as the result field id', () => {
    expectTypeOf<Hole>().toEqualTypeOf<false>()
  })
})
