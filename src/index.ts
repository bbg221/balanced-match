export const balanced = (
  a: string | RegExp,
  b: string | RegExp,
  str: string,
) => {
  const ma = a instanceof RegExp ? maybeMatch(a, str) : a
  const mb = b instanceof RegExp ? maybeMatch(b, str) : b

  // range() finds a with indexOf, so start searching at the first
  // regexp match to skip earlier text that merely looks the same
  const offset = a instanceof RegExp ? Math.max(str.search(a), 0) : 0
  const r = ma !== null && mb != null && range(ma, mb, str.slice(offset))
  if (!r) return undefined

  const start = r[0] + offset
  const end = r[1] + offset
  return {
    start,
    end,
    pre: str.slice(0, start),
    body: str.slice(start + ma.length, end),
    post: str.slice(end + mb.length),
  }
}

const maybeMatch = (reg: RegExp, str: string) => {
  const m = str.match(reg)
  return m ? m[0] : null
}

export const range = (
  a: string,
  b: string,
  str: string,
): undefined | [number, number] => {
  let ai = str.indexOf(a)
  let bi = str.indexOf(b, ai + 1)

  if (ai < 0 || bi <= 0) return undefined
  if (a === b) return [ai, bi]

  const first = ai
  ai = str.indexOf(a, ai + 1)
  if (ai < 0 || ai > bi) return [first, bi]

  const begs: number[] = []
  begs.push(first)
  let i = ai
  let left = str.length
  let right = 0

  while (i >= 0) {
    if (i === ai) {
      begs.push(i)
      ai = str.indexOf(a, i + 1)
    } else if (begs.length === 1) {
      return [begs[0] as number, bi]
    } else {
      const beg = begs.pop() as number
      if (beg < left) {
        left = beg
        right = bi
      }
      bi = str.indexOf(b, i + 1)
    }
    i = ai < bi && ai >= 0 ? ai : bi
  }

  return [left, right]
}


/**
 * Count the number of balanced pairs in a string.
 * Returns 0 if no balanced pairs exist, or the count of all pairs.
 * 
 * @example
 *   count("a{b}c{d}e", "{", "}") // => 2
 *   count("a{b{c}d}e", "{", "}") // => 2 (outer + inner)
 */
export function count(str: string, open: string, close: string): number {
  let total = 0
  let pos = 0
  while (pos < str.length) {
    const idx = str.indexOf(open, pos)
    if (idx === -1) break
    const result = range(open, close, str.slice(idx))
    if (result) {
      total++
      pos = idx + result[1] + 1
    } else {
      pos = idx + 1
    }
  }
  return total
}

/**
 * Find all balanced pairs in a string, returning each match with
 * nested body information.
 * 
 * @example
 *   const matches = findAll("a{x}b{y{z}w}c", "{", "}")
 *   matches.forEach(m => console.log(m.body))
 *   // => "x"
 *   // => "y{z}w"
 */
export function findAll(
  str: string,
  open: string,
  close: string,
): Array<{ start: number; end: number; body: string }> {
  const results: Array<{ start: number; end: number; body: string }> = []
  let pos = 0
  while (pos < str.length) {
    const idx = str.indexOf(open, pos)
    if (idx === -1) break
    const r = range(open, close, str.slice(idx))
    if (r) {
      const absStart = idx + r[0]
      const absEnd = idx + r[1]
      results.push({
        start: absStart,
        end: absEnd,
        body: str.slice(absStart + open.length, absEnd),
      })
      pos = absEnd + 1
    } else {
      pos = idx + 1
    }
  }
  return results
}
