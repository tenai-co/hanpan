import type { Mark, Node as PmNode } from '@tiptap/pm/model'
import { placeholderSource, REDACT_MARK } from './redact'

const FIELD_MARKS = new Set(['instrField', 'refField'])

/** right after the first `afterText` in the live text whose end is not inside a field result (inserting there would split the field) */
export function posAfterText(
  block: PmNode,
  contentStart: number,
  afterText: string,
  blockLabel: string,
): { pos: number } | { error: string } {
  const chars: number[] = []
  const fields: Array<Mark | undefined> = []
  let text = ''
  block.descendants((child, offset) => {
    if (!child.isText || child.marks.some((m) => m.type.name === 'del')) return true
    const field = child.marks.find((m) => FIELD_MARKS.has(m.type.name))
    const start = contentStart + offset
    const redaction = child.marks.find((m) => m.type.name === REDACT_MARK)
    if (redaction) {
      // A withheld span is found only by the marker the model sees. Matching
      // its words would let a model probe them (success vs. failure), and the
      // error below would quote them. Every marker character sits at the
      // span's end, so "after the marker" lands right after the hidden words.
      const marker = placeholderSource(String(redaction.attrs.label ?? ''))
      const last = start + (child.text ?? '').length - 1
      for (let i = 0; i < marker.length; i++) {
        chars.push(last)
        fields.push(field)
      }
      text += marker
      return true
    }
    for (let i = 0; i < (child.text ?? '').length; i++) {
      chars.push(start + i)
      fields.push(field)
    }
    text += child.text ?? ''
    return true
  })
  let splits: Mark | undefined
  for (let at = text.indexOf(afterText); at >= 0; at = text.indexOf(afterText, at + 1)) {
    const end = at + afterText.length - 1
    const field = fields[end]
    const next = fields[end + 1]
    if (field && next && field.eq(next)) {
      splits ??= field
      continue
    }
    return { pos: chars[end]! + 1 }
  }
  if (splits) {
    const label = splits.type.name === 'refField' ? `REF ${splits.attrs.name}` : splits.attrs.instr
    return {
      error: `afterText "${afterText}" ends inside the field { ${label} }; include the whole field result or choose text outside it`,
    }
  }
  return {
    error: `afterText "${afterText}" does not occur in ${blockLabel} ("${text.slice(0, 60)}")`,
  }
}
