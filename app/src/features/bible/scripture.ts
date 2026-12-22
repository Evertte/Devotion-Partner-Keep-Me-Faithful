import { books } from '../../../assets/bible/books'
import manifest from '../../../assets/bible/manifest.json'
export type Edition = 'KJV' | 'WEB'
export const editions = { KJV: 'King James Version (KJV)', WEB: 'World English Bible (WEB)' }
export const catalog = manifest.books
export type Passage = { book: string; chapter: number; first?: number; last?: number }
export const psalm = (chapter: number, first: number, last: number): Passage => ({
  book: 'PSA',
  chapter,
  first,
  last,
})
export function reference(p: Passage) {
  const name = catalog.find((b) => b.id === p.book)?.name
  return (
    (p.book === 'PSA' ? 'Psalm' : name) +
    ' ' +
    p.chapter +
    (p.first ? ':' + p.first + (p.last && p.last !== p.first ? '–' + p.last : '') : '')
  )
}
export function read(ed: Edition, p: Passage) {
  try {
    const verses = books[ed + '.' + p.book]()[p.chapter]
    if (!verses) return null
    const numbers = p.first
      ? Array.from({ length: (p.last ?? p.first) - p.first + 1 }, (_, i) => p.first! + i)
      : Object.keys(verses).map(Number)
    if (!numbers.length || numbers.some((n) => !verses[n])) return null
    return numbers.map((number) => ({ number, text: verses[number] }))
  } catch {
    return null
  }
}
export function adjacent({ book, chapter }: Passage, by: 1 | -1): Passage | null {
  const idx = catalog.findIndex((b) => b.id === book)
  if (chapter + by > 0 && chapter + by <= catalog[idx].chapters)
    return { book, chapter: chapter + by }
  const other = catalog[idx + by]
  return other ? { book: other.id, chapter: by === 1 ? 1 : other.chapters } : null
}
