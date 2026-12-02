import { describe, expect, it } from 'vitest'
import { findHiddenCopies, scrubHiddenCopies, type HiddenSpan } from '../src/redact-core'

/**
 * A withheld span's words can sit elsewhere in the same document without the
 * mark: a table of contents line, a REF field result, a caption copied by hand.
 * Every model-facing text of that document runs through this scrub, so a copy
 * reads as the span's own marker. Over-redaction is accepted; a leak is not.
 */

const SECRET = 'SECRET-1234'
const span = (text: string, label = 'client phone'): HiddenSpan => ({ text, label })

describe('scrubHiddenCopies', () => {
  it('replaces every copy of a hidden span with its marker', () => {
    expect(scrubHiddenCopies(`TOC: Plan for ${SECRET}\nRef ${SECRET}.`, [span(SECRET)])).toBe(
      'TOC: Plan for {{client phone}}\nRef {{client phone}}.',
    )
  })

  it('also replaces a copy glued to other words', () => {
    expect(scrubHiddenCopies(`x${SECRET}y`, [span(SECRET)])).toBe('x{{client phone}}y')
  })

  it('leaves text without copies untouched, and does nothing without spans', () => {
    expect(scrubHiddenCopies('nothing here', [span(SECRET)])).toBe('nothing here')
    expect(scrubHiddenCopies(`keep ${SECRET}`, [])).toBe(`keep ${SECRET}`)
  })

  it('never rewrites inside a marker this document really produces', () => {
    // a hidden word that is also part of a real label must not break the marker
    const out = scrubHiddenCopies('{{client phone}} and phone', [
      span('phone', 'tel'),
      span('0101234', 'client phone'),
    ])
    expect(out).toBe('{{client phone}} and {{tel}}')
  })

  it('scrubs a copy inside braces that are not one of the real markers', () => {
    expect(scrubHiddenCopies('{{담당 홍길동}}', [span('홍길동', 'name')])).toBe('{{담당 {{name}}}}')
    expect(scrubHiddenCopies('참조: {{홍길동}}', [span('홍길동', 'name')])).toBe(
      '참조: {{{{name}}}}',
    )
  })

  it('matches every HTML escape form, with or without quotes escaped', () => {
    const spans = [span('"A&B" Corp', 'firm')]
    expect(scrubHiddenCopies('copy "A&amp;B" Corp', spans)).toBe('copy {{firm}}')
    expect(scrubHiddenCopies('copy &quot;A&amp;B&quot; Corp', spans)).toBe('copy {{firm}}')
    expect(scrubHiddenCopies('copy "A&B" Corp', spans)).toBe('copy {{firm}}')
  })

  it('finds copy ranges with offsets, for a caller that keeps positions', () => {
    const ranges = findHiddenCopies('ab SECRET-1234 cd SECRET-1234', [span(SECRET)])
    expect(ranges).toEqual([
      { start: 3, end: 14, label: 'client phone' },
      { start: 18, end: 29, label: 'client phone' },
    ])
  })

  it('prefers the longest span, so a longer copy becomes one marker', () => {
    const out = scrubHiddenCopies('Kim Minsu called', [span('Kim', 'a'), span('Kim Minsu', 'b')])
    expect(out).toBe('{{b}} called')
  })

  it('matches a copy whose whitespace was collapsed or that was HTML-escaped', () => {
    const spans = [span('A & B\n  Co', 'firm')]
    expect(scrubHiddenCopies('<p>A &amp; B Co</p>', spans)).toBe('<p>{{firm}}</p>')
    expect(scrubHiddenCopies('preview: A & B Co', spans)).toBe('preview: {{firm}}')
  })

  it('trims a span before matching and skips whitespace-only spans', () => {
    expect(scrubHiddenCopies(`a ${SECRET} b`, [span(`  ${SECRET} `)])).toBe('a {{client phone}} b')
    expect(scrubHiddenCopies('a   b', [span('   ')])).toBe('a   b')
  })

  it('replaces a one-character span only as a whole token', () => {
    const out = scrubHiddenCopies('Grade: B. Bob got B', [span('B', 'grade')])
    expect(out).toBe('Grade: {{grade}}. Bob got {{grade}}')
  })

  it('treats regex characters in a span literally', () => {
    expect(scrubHiddenCopies('cost $5.00 (net)', [span('$5.00 (net)', 'price')])).toBe(
      'cost {{price}}',
    )
    expect(scrubHiddenCopies('cost $5x00', [span('$5.00', 'price')])).toBe('cost $5x00')
  })
})
