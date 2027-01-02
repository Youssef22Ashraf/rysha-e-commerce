export const MAX_SEARCH_LENGTH = 60

export interface SearchText {
  /** What the thing is called. Things that have the wanted words in their name come first. */
  readonly name: string
  /** Everything else that people may search for. */
  readonly words: string
}

export interface SearchResult<T> {
  readonly found: readonly T[]
  /** False when nothing has all of the wanted words. The things that were found then have more of them than others. */
  readonly hasAllWords: boolean
}

/**
 * Finds the things that have the wanted words. The beginning of a word is enough, so pieces already show up while a
 * visitor is typing. A word that nothing has may contain a small spelling mistake, but not in its first letter.
 */
export function search<T extends SearchText>(things: readonly T[], wanted: string): SearchResult<T> {
  const wantedWords = importantWordsOf(wanted)
  const searched = things.map((thing) => {
    const name = wordsOf(thing.name).flatMap(withAndWithoutParticle)
    return { thing, name, all: [...name, ...wordsOf(thing.words).flatMap(withAndWithoutParticle)] }
  })
  const checks = wantedWords.map((word): WordCheck => {
    const isIn = beginsWithOne(withAndWithoutParticle(word).map(withoutEnding))
    return searched.some(({ all }) => isIn(all)) ? { isIn, points: 2 } : { isIn: isAlmostIn(word), points: 1 }
  })
  const complete = searched.filter(({ all }) => checks.every(({ isIn }) => isIn(all)))

  // A word that everything has does not say what the visitor is looking for.
  const telling = checks.filter(({ isIn }) => !searched.every(({ all }) => isIn(all)))
  const most = Math.max(...searched.map(({ all }) => pointsFor(telling, all)))
  const closest = searched.filter(({ all }) => most > 0 && pointsFor(telling, all) === most)

  const wholeWords = (words: readonly string[]) => wantedWords.filter((word) => words.includes(word)).length
  return {
    found: (complete.length > 0 ? complete : closest)
      .toSorted(
        (a, b) =>
          pointsFor(checks, b.name) - pointsFor(checks, a.name) || wholeWords(b.all) - wholeWords(a.all),
      )
      .map(({ thing }) => thing),
    hasAllWords: complete.length > 0,
  }
}

/** Looks for one wanted word. A word that is really there says more than one with a mistake. */
interface WordCheck {
  readonly isIn: (words: readonly string[]) => boolean
  readonly points: number
}

const pointsFor = (checks: readonly WordCheck[], words: readonly string[]) =>
  checks.reduce((total, { isIn, points }) => (isIn(words) ? total + points : total), 0)

/** Small words and "ال" stay out of it, because their letters would hide that the rest is another word. */
function isAlmostIn(wanted: string): WordCheck["isIn"] {
  const word = withoutArticle(wanted)
  // Only one of the two is taken away: "الوالدة" is the mother, and the "و" belongs to her.
  const isIn = beginsWithOne(word === wanted ? [word, withoutParticle(word)] : [word], allowedMistakes)
  return (words) => isIn(words.filter((other) => other === withoutArticle(other) && !smallWords.has(other)))
}

const beginsWithOne =
  (starts: readonly string[], mistakesIn: (start: string) => number = () => 0): WordCheck["isIn"] =>
  (words) =>
    starts.some((start) =>
      words.some((word) => word[0] === start[0] && beginsWith(word, start, mistakesIn(start))),
    )

/** Splits a text into words that can be compared: "Qur'ān" becomes "quran", and "آيَةٌ" becomes "ايه". */
const wordsOf = (text: string): string[] =>
  text
    .toLowerCase()
    .replace(/['’‘`´ʼʾʿ]/g, "")
    .normalize("NFKD") // Takes a letter and its accent, vowel mark or hamza apart.
    .replace(/[\p{M}\p{Cf}ءـ]/gu, "")
    .replace(/[ٱىیکة]/g, (letter) => usualLetter[letter] ?? letter)
    .replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) % 16)) // Turns ٣ into 3.
    .replace(/(?<=\d)\s*(?:cm|سم)?\s*[x×*]\s*(?=\d)/g, "x") // Turns 30 × 40 and 30cm x 40cm into 30x40.
    .replace(/(?<=\d)\s*(?:cm|سم)(?!\p{L})/gu, "")
    .match(/[\p{L}\p{N}]+/gu) ?? []

/** Arabic letters that people write instead of each other. */
const usualLetter: Readonly<Record<string, string>> = { ٱ: "ا", ى: "ي", ی: "ي", ک: "ك", ة: "ه" }

const smallWords = new Set(
  wordsOf(`
    a al all an and by cm el for from i in my of on or size sizes the to u ul with x your
    إلى أو التي حجم سم على عن في كل مع مقاس مقاسات من و
  `),
)

/** Small words only count when there is nothing else, so "eye of the Horus" finds the Eye of Horus. */
function importantWordsOf(text: string): string[] {
  const words = [...new Set(wordsOf(text))]
  const important = words.filter((word) => !smallWords.has(word))
  return important.length > 0 ? important : words
}

/**
 * Arabic writes "the", and also "and", "with", "for" and "like", as a part of the next word. "الله" is one word.
 * "ف" can mean "so", but it stays, because "فرعون" would become "رعون" and look like a word that begins with "رع", Ra.
 */
const withoutArticle = (word: string) => word.replace(/^و?(?:[بك]?ال|لل)(?!له$)(?=..)/, "")
const withoutParticle = (word: string) => word.replace(/^و?(?:[بك]?ال|لل|[بكل])?(?=[ء-ي]{3})/, "")
const withAndWithoutParticle = (word: string) => [word, withoutArticle(word), withoutParticle(word)]

/**
 * One cartouche or many, a Pharaonic piece or a Pharaonic painting: the ending does not matter. It does in "gods", so
 * that whoever looks for the gods of Egypt does not find the words about God.
 */
const withoutEnding = (word: string) =>
  word.replace(/(?<=[a-z]{3})(?<!^god)s$/, "").replace(/(?<=[ء-ي]{3})(?<!^الل)(?:ه|ات)$/, "")

/**
 * How many spelling mistakes a word may have. Arabic words get one earlier, because they have fewer letters: short
 * vowels are not written.
 */
function allowedMistakes(word: string): number {
  if (/\d/.test(word)) return 0
  if (word.length >= 8) return 2
  return word.length >= (/[ء-ي]/.test(word) ? 4 : 5) ? 1 : 0
}

function beginsWith(word: string, start: string, mistakes: number): boolean {
  if (word.startsWith(start)) return true
  if (mistakes === 0) return false
  let same = 0
  while (word[same] === start[same]) same++
  const [restOfWord, rest] = [word.slice(same), start.slice(same)]
  return [
    { word: restOfWord.slice(1), start: rest.slice(1) }, // Another letter.
    { word: restOfWord.slice(1), start: rest }, // A letter is missing.
    { word: restOfWord, start: rest.slice(1) }, // One letter too many.
    { word: restOfWord, start: rest.slice(1, 2) + rest.slice(0, 1) + rest.slice(2) }, // Two letters changed places.
  ].some(({ word, start }) => beginsWith(word, start, mistakes - 1))
}
