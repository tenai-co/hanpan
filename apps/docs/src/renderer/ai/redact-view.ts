import {
  redactTextBetween as redactRangeTextBetween,
  type WithheldMark,
  type WithheldNode,
} from '@genoffice/agent-core/redact-range'
import {
  findHiddenCopies,
  scrubHiddenCopies,
  type HiddenSpan,
} from '@genoffice/agent-core/redact-core'
import { REDACT_MARK, placeholderSource } from './redact'

/**
 * The model-facing view of a document: every withheld span becomes its marker,
 * and the text it covers disappears. A withheld picture becomes a marker too,
 * without a path, so the model is not handed a reference it could fetch.
 *
 * The walk takes a plain shape rather than a ProseMirror node so it can be
 * tested without a schema, and so it does not depend on which ProseMirror
 * version the editor is pinned to. It is total: anything it does not recognise
 * passes through, because a throw here would be a silent leak — the caller's
 * fallback would be the unredacted text.
 */
/** the shared shape, not a second one */
export type RedactableNode = WithheldNode
export type RedactableMark = WithheldMark

/**
 * TipTap serialises a mark's `type` as its schema object rather than the
 * registered name, so both forms have to be accepted — a strict
 * `=== 'redaction'` matches nothing and the span is read back in full.
 */
function markName(mark: RedactableMark | undefined): string {
  const type = mark?.type
  if (typeof type === 'string') return type
  return type?.name ?? ''
}

function nameOf(node: RedactableNode): string {
  const type = node.type
  if (typeof type === 'string') return type
  return type?.name ?? ''
}

function redactionMarkOf(node: RedactableNode): RedactableMark | undefined {
  return node.marks?.find((m) => markName(m) === REDACT_MARK)
}

function isWithheld(node: RedactableNode): boolean {
  return redactionMarkOf(node) !== undefined
}

function labelOf(node: RedactableNode): string {
  const label = redactionMarkOf(node)?.attrs?.label
  return typeof label === 'string' ? label : 'private'
}

/** A picture that is withheld still needs a marker: it has no text to redact. */
function isPicture(node: RedactableNode): boolean {
  const name = nameOf(node)
  return name === 'docInlineImage' || name === 'image'
}

/** nodes ProseMirror counts as a single token: their JSON carries no content */
const ATOM_TYPES = new Set([
  'hardBreak',
  'docNoteRef',
  'docXeMark',
  'docRuby',
  'docInlineImage',
  'docInlineMath',
  'docCellBoxes',
  'docNestedTable',
  'docProtected',
])

/** The model-facing text of one node: a withheld span reads as its placeholder. */
export function projectedNodeText(node: RedactableNode): string {
  if (isWithheld(node)) return placeholderSource(labelOf(node))
  return typeof node.text === 'string' ? node.text : ''
}

/** The text of a document as the model may read it. */
export function modelTextOf(node: RedactableNode): string {
  if (isWithheld(node)) return placeholderSource(labelOf(node))
  if (typeof node.text === 'string') return node.text
  const children = node.content
  if (!Array.isArray(children)) return ''
  let out = ''
  for (const child of children) {
    out += modelTextOf(child)
    // a block boundary is a line break, but not a trailing one: the caller
    // joins this with other text and a stray newline reads as a blank line
    if (Array.isArray(child.content) && child !== children[children.length - 1]) out += '\n'
  }
  return out
}

/**
 * The text of a range, as the model may read it.
 *
 * A thin wrapper over the shared walker so the options are stated once for
 * docs — the mark name, the marker, and the picture rule all live here rather
 * than at every call site.
 */
export function redactTextBetween(
  node: RedactableNode,
  from: number,
  to: number,
  blockSeparator = '\n',
): string {
  // copies are marked on the tree first, so a range that starts or ends inside
  // one still reads it as a whole marker
  const text = redactRangeTextBetween(withCopiesMarked(node), from, to, {
    markName: REDACT_MARK,
    marker: placeholderSource,
    blockSeparator,
    // an atom not listed here would serialise without `content` and read as
    // an empty container, so the set has to name every one the schema has
    isLeaf: (n) => ATOM_TYPES.has(nameOf(n as RedactableNode) ?? ''),
  })
  // `node` is the whole document at every call site; the string pass is a
  // backstop behind the marking above
  return scrubHiddenCopies(text, hiddenSpansOf(node))
}

/** stands in for anything that is not plain unmarked text, so no copy is matched across it */
const BREAK = '￼'

/**
 * The same tree with every copy of a withheld span's words marked as withheld
 * too, under the span's label.
 *
 * A copy carries no mark of its own (a TOC line, a REF result, words typed
 * again), and once a block is serialised its words can be split by
 * formatting tags or a selection boundary, where a string search no longer
 * sees them. So copies are found here, per block, on the plain text of its
 * unmarked text nodes, and the text nodes they cover get the redaction mark.
 * Lengths and positions do not change, so position-based reads (selections,
 * ranges) stay valid on the result. What counts as a copy is
 * `findHiddenCopies`'s rule. A tree without withheld spans comes back as is.
 */
export function withCopiesMarked<T extends RedactableNode>(
  node: T,
  spans: readonly HiddenSpan[] = hiddenSpansOf(node),
): T {
  if (spans.length === 0) return node
  const visit = (n: RedactableNode): RedactableNode => {
    const children = n.content
    if (!Array.isArray(children)) return n
    const plain = (c: RedactableNode) => nameOf(c) === 'text' && !isWithheld(c)
    if (!children.some(plain)) return { ...n, content: children.map(visit) }
    let text = ''
    for (const c of children) text += plain(c) ? (c.text ?? '') : BREAK
    const copies = findHiddenCopies(text, spans)
    if (copies.length === 0) return { ...n, content: children.map(visit) }
    const out: RedactableNode[] = []
    let offset = 0
    for (const c of children) {
      if (!plain(c)) {
        out.push(visit(c))
        offset += 1
        continue
      }
      const words = c.text ?? ''
      const start = offset
      const end = offset + words.length
      offset = end
      const cuts = new Set([start, end])
      for (const k of copies) {
        if (k.start > start && k.start < end) cuts.add(k.start)
        if (k.end > start && k.end < end) cuts.add(k.end)
      }
      const points = [...cuts].sort((a, b) => a - b)
      for (let i = 0; i < points.length - 1; i++) {
        const a = points[i]!
        const b = points[i + 1]!
        const piece = words.slice(a - start, b - start)
        const copy = copies.find((k) => k.start <= a && k.end >= b)
        out.push(
          copy
            ? {
                ...c,
                text: piece,
                marks: [
                  ...(c.marks ?? []),
                  { type: REDACT_MARK, attrs: { label: copy.label, rawRPr: null } },
                ],
              }
            : { ...c, text: piece },
        )
      }
    }
    return { ...n, content: out }
  }
  return visit(node) as T
}

type PmDocLike = {
  toJSON(): unknown
  type: { schema: { nodeFromJSON(json: unknown): unknown } }
}
const modelDocs = new WeakMap<object, unknown>()

/**
 * The document as the model may read it: the same nodes and positions, with
 * copies of withheld words carrying the redaction mark (`withCopiesMarked`).
 * Every model-facing read that walks the live document walks this instead, so
 * a copy reads as its marker before anything is serialised or clipped. Cached
 * per document version.
 */
export function modelDocOf<D extends PmDocLike>(doc: D): D {
  const cached = modelDocs.get(doc)
  if (cached) return cached as D
  const json = doc.toJSON() as RedactableNode
  const spans = hiddenSpansOf(json)
  const model =
    spans.length === 0 ? doc : (doc.type.schema.nodeFromJSON(withCopiesMarked(json, spans)) as D)
  modelDocs.set(doc, model)
  return model
}

/**
 * The words of every withheld span in a tree, with their labels.
 *
 * Neighbouring withheld text nodes with the same label are one span (a span
 * half bold is two nodes): a copy elsewhere repeats the whole words, so the
 * whole words are what the scrub has to find.
 */
export function hiddenSpansOf(node: RedactableNode): HiddenSpan[] {
  const out: HiddenSpan[] = []
  const visit = (n: RedactableNode) => {
    const children = n.content
    if (!Array.isArray(children)) return
    let current: HiddenSpan | null = null
    for (const child of children) {
      if (isWithheld(child)) {
        const label = labelOf(child)
        const words = typeof child.text === 'string' ? child.text : ''
        if (current && current.label === label) current.text += words
        else {
          current = { text: words, label }
          out.push(current)
        }
      } else {
        current = null
      }
      visit(child)
    }
  }
  visit(node)
  return out
}

const spansByDoc = new WeakMap<object, HiddenSpan[]>()

/**
 * The copy scrub for one document: every copy of a withheld span's words in a
 * model-facing text becomes the span's marker. A ProseMirror document is
 * immutable, so its spans are worked out once per version.
 */
export function copyScrubber(doc: { toJSON(): unknown }): (text: string) => string {
  let spans = spansByDoc.get(doc)
  if (!spans) {
    spans = hiddenSpansOf(doc.toJSON() as RedactableNode)
    spansByDoc.set(doc, spans)
  }
  const found = spans
  return (text) => scrubHiddenCopies(text, found)
}

/** The same document with spans replaced, for callers that need the nodes. */
export function redactNode<T extends RedactableNode>(node: T): T {
  if (isWithheld(node)) {
    if (isPicture(node)) {
      // a picture's `src` and inlined `dataUrl` are exactly what must not
      // travel: either one would let the model fetch the withheld image
      return { type: 'docInlineImage', attrs: { redact: labelOf(node) } } as unknown as T
    }
    // `withheldLength` keeps the span's real length, so a serialiser that maps
    // selection offsets can skip the marker as one unit
    return {
      type: 'text',
      text: placeholderSource(labelOf(node)),
      withheldLength: typeof node.text === 'string' ? node.text.length : 1,
    } as unknown as T
  }
  if (Array.isArray(node.content)) {
    return { ...node, content: node.content.map((c) => redactNode(c)) }
  }
  return node
}

/** Every label withheld in a document, for the model's instruction. */
export function redactLabelsOf(node: RedactableNode): string[] {
  const out: string[] = []
  const visit = (n: RedactableNode) => {
    if (isWithheld(n)) out.push(labelOf(n))
    if (Array.isArray(n.content)) n.content.forEach(visit)
  }
  visit(node)
  return out
}

/**
 * Whether "save as is" must be refused when the document becomes a skill's
 * template: the template is the file's bytes, which hold the hidden words, and
 * an agent reads it from disk without hiding anything. No editor reads as yes.
 */
export function templateWithholds(editor: { getJSON(): unknown } | null): boolean {
  if (!editor) return true
  return redactionCount(editor.getJSON() as RedactableNode) > 0
}

/** How many spans a document withholds; the guard's "is there anything to check". */
export function redactionCount(node: RedactableNode): number {
  let n = 0
  const visit = (x: RedactableNode) => {
    if (isWithheld(x)) n++
    if (Array.isArray(x.content)) x.content.forEach(visit)
  }
  visit(node)
  return n
}
