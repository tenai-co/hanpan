import { afterEach, describe, expect, it } from 'vitest'
import { Editor } from '@tiptap/core'
import { TextSelection } from '@tiptap/pm/state'
import type { CommentInfo } from '@genoffice/docx-engine'
import { parseDocx, saveDocx } from '@genoffice/docx-engine'
import { parseFileToText } from '@genoffice/file-parse'
import { writeFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buildDocx } from '../../../packages/docx-engine/tests/helpers/build-docx'
import { blocksToPmDoc, pmDocToSavePlan, type PmNode } from '../src/renderer/editor/convert'
import { editorExtensions } from '../src/renderer/editor/extensions'
import { addCommentToRange, nextCommentId } from '../src/renderer/editor/comments'
import {
  buildCommentsContext,
  buildDocContext,
  buildDocumentContext,
} from '../src/renderer/ai/protocol'
import { executeTool, type AiCommentsAccess } from '../src/renderer/ai/tools'
import { templateWithholds } from '../src/renderer/ai/redact-view'
import type { NoteInfo } from '@genoffice/docx-engine'
import type { AiNotesAccess, NoteKind } from '../src/renderer/ai/note-ops'

/**
 * Words hidden with the context menu's "hide the selection from AI" must not
 * reach a model on any path: one test per path, each with the words really in
 * the document and only the model-facing text inspected. Nothing is sent to a
 * provider.
 */

const SECRET = 'SECRET-1234'
const LABEL = 'client phone'
const MARKER = `{{${LABEL}}}`
const NUM_IDS = { bullet: null, ordered: null }
const DATE = '2026-01-01T00:00:00Z'
const REV = { author: 'User', date: DATE }

interface JsonNode {
  type: string
  attrs?: Record<string, unknown>
  content?: JsonNode[]
  text?: string
  marks?: Array<{ type: string; attrs?: Record<string, unknown> }>
}

const text = (t: string, marks?: JsonNode['marks']): JsonNode =>
  marks ? { type: 'text', text: t, marks } : { type: 'text', text: t }
const hidden = (t: string, extra: JsonNode['marks'] = []): JsonNode =>
  text(t, [...extra, { type: 'redaction', attrs: { label: LABEL } }])
const para = (...content: JsonNode[]): JsonNode => ({
  type: 'docParagraph',
  attrs: { docxIndex: null },
  content,
})
const heading = (level: number, ...content: JsonNode[]): JsonNode => ({
  type: 'docHeading',
  attrs: { docxIndex: null, level },
  content,
})

const editors = new Set<Editor>()
afterEach(() => {
  for (const e of editors) e.destroy()
  editors.clear()
})

function createEditor(content: JsonNode[]): Editor {
  const editor = new Editor({
    element: document.createElement('div'),
    extensions: editorExtensions,
    content: { type: 'doc', content },
  })
  editors.add(editor)
  return editor
}

/** 0: a paragraph holding the hidden span, 1: a plain paragraph */
function docWithHiddenSpan(): Editor {
  return createEditor([
    para(text('Call '), hidden(SECRET), text(' now please.')),
    para(text('Closing paragraph.')),
  ])
}

function selectAll(editor: Editor) {
  editor.view.dispatch(
    editor.state.tr.setSelection(
      TextSelection.create(editor.state.doc, 1, editor.state.doc.content.size - 1),
    ),
  )
}

function commentsAccess(editor: Editor, comments: CommentInfo[]): AiCommentsAccess {
  return {
    list: () => comments,
    add: (range, body, meta) => {
      const id = nextCommentId(comments)
      if (!addCommentToRange(editor, range.from, range.to, id)) return null
      comments.push({ id, author: meta.author ?? 'AI Assistant', date: DATE, text: body })
      return id
    },
    remove: () => false,
    reply: () => false,
    resolve: () => false,
  }
}

function notesAccess(): AiNotesAccess {
  const store: Record<NoteKind, NoteInfo[]> = { footnote: [], endnote: [] }
  return {
    list: (kind) => store[kind],
    add: (kind, body) => {
      const id = String(store[kind].length + 1)
      store[kind].push({ id, text: body } as NoteInfo)
      return id
    },
    remove: () => false,
    replace: () => false,
  }
}

function run(
  editor: Editor,
  name: string,
  input: Record<string, unknown>,
  opts: { comments?: AiCommentsAccess; notes?: AiNotesAccess } = {},
) {
  return Promise.resolve(
    executeTool(
      editor,
      { id: 't', name, input },
      NUM_IDS,
      undefined,
      undefined,
      undefined,
      opts.comments,
      undefined,
      undefined,
      undefined,
      undefined,
      opts.notes,
    ),
  )
}

// ---------------------------------------------------------------------------
// A. the document editor's own AI panel
// ---------------------------------------------------------------------------

describe('A. AI panel: document text and the selection quote', () => {
  it('A1 the per-turn block list and selection quote carry only the marker', () => {
    const editor = docWithHiddenSpan()
    selectAll(editor)
    const ctx = buildDocContext(editor)
    expect(ctx).toContain(MARKER)
    expect(ctx).not.toContain(SECRET)
  })

  it('A2 get_document_context (also the app MCP read_document) carries only the marker', async () => {
    const r = await run(docWithHiddenSpan(), 'get_document_context', {})
    expect(r.output).toContain(MARKER)
    expect(r.output).not.toContain(SECRET)
  })

  it('A3 read_blocks HTML carries only the marker', async () => {
    const r = await run(docWithHiddenSpan(), 'read_blocks', {
      startBlockIndex: 0,
      endBlockIndex: 1,
    })
    expect(r.output).toContain(MARKER)
    expect(r.output).not.toContain(SECRET)
  })

  it('A4 replace_selection does not quote the replaced hidden words', async () => {
    const editor = docWithHiddenSpan()
    const end = editor.state.doc.child(0).nodeSize - 1
    editor.view.dispatch(
      editor.state.tr.setSelection(TextSelection.create(editor.state.doc, 1, end)),
    )
    const r = await run(editor, 'replace_selection', { html: 'Replaced' })
    expect(r.output).not.toContain(SECRET)
  })

  it('A5 read_revisions shows a tracked-deleted hidden span as its marker', async () => {
    const editor = createEditor([
      para(text('Call '), hidden(SECRET, [{ type: 'del', attrs: REV }]), text(' now.')),
    ])
    const r = await run(editor, 'read_revisions', {})
    expect(r.output).not.toContain(SECRET)
  })

  it('A6 the preview of a wholly tracked-deleted block carries only the marker', () => {
    // with track changes on, a deleted block is still listed every turn as
    // "[tracked deletion] …"
    const editor = createEditor([
      para(
        text('Call ', [{ type: 'del', attrs: REV }]),
        hidden(SECRET, [{ type: 'del', attrs: REV }]),
        text(' now.', [{ type: 'del', attrs: REV }]),
      ),
      para(text('Closing paragraph.')),
    ])
    const ctx = buildDocumentContext(editor)
    expect(ctx).toContain('[tracked deletion]')
    expect(ctx).not.toContain(SECRET)
  })

  it('A6b a hidden span alone is not reported as a pending tracked change', () => {
    const ctx = buildDocumentContext(docWithHiddenSpan())
    expect(ctx).not.toContain('Tracked changes:')
  })
})

describe('A. AI panel: comment, note and field tools', () => {
  it('A7 add_comment on a whole block does not quote the hidden words', async () => {
    const editor = docWithHiddenSpan()
    const comments: CommentInfo[] = []
    const r = await run(
      editor,
      'add_comment',
      { blockIndex: 0, comment: 'Check this.' },
      { comments: commentsAccess(editor, comments) },
    )
    expect(r.isError).toBeFalsy()
    expect(r.output).not.toContain(SECRET)
  })

  it('A8 read_comments quotes a comment anchored over the span as its marker', async () => {
    const editor = docWithHiddenSpan()
    const comments: CommentInfo[] = []
    const access = commentsAccess(editor, comments)
    // a person commented on a range that covers the hidden span
    const end = editor.state.doc.child(0).nodeSize - 1
    access.add!({ from: 1, to: end }, 'Is this right?', { author: 'User' })
    const out = buildCommentsContext(editor, comments, true)
    expect(out).toContain(MARKER)
    expect(out).not.toContain(SECRET)
  })

  it('A9 a wrong afterText in insert_footnote does not quote the block', async () => {
    const r = await run(
      docWithHiddenSpan(),
      'insert_footnote',
      { blockIndex: 0, afterText: 'no such words', text: 'A note.' },
      { notes: notesAccess() },
    )
    expect(r.isError).toBe(true)
    expect(r.output).not.toContain(SECRET)
  })

  it('A10 a wrong afterText in insertField does not quote the block', async () => {
    const r = await run(docWithHiddenSpan(), 'apply_ops', {
      ops: [
        {
          op: 'insertField',
          target: { blockIndexes: [0] },
          type: 'PAGE',
          afterText: 'no such words',
        },
      ],
    })
    expect(r.output).not.toContain(SECRET)
  })

  it('A11 afterText cannot probe the hidden words (success would confirm a guess)', async () => {
    const r = await run(
      docWithHiddenSpan(),
      'insert_footnote',
      { blockIndex: 0, afterText: SECRET, text: 'A note.' },
      { notes: notesAccess() },
    )
    expect(r.isError).toBe(true)
  })

  it('A12 afterText ending in the marker lands right after the hidden span', async () => {
    const editor = docWithHiddenSpan()
    const r = await run(
      editor,
      'insert_footnote',
      { blockIndex: 0, afterText: `Call ${MARKER}`, text: 'A note.' },
      { notes: notesAccess() },
    )
    expect(r.isError).toBeFalsy()
    // the note reference goes after the hidden words, before " now"
    const block = editor.state.doc.child(0)
    let seenSecret = false
    let refAfterSecret = false
    block.forEach((child) => {
      if (child.isText && child.text?.includes(SECRET)) seenSecret = true
      else if (!child.isText && seenSecret) refAfterSecret = true
    })
    expect(refAfterSecret).toBe(true)
  })
})

describe('A. AI panel: copies of hidden words', () => {
  it('A13 right after insertToc, no read quotes the hidden heading words', async () => {
    const editor = createEditor([
      heading(1, text('Plan for '), hidden(SECRET)),
      para(text('Body.')),
    ])
    await run(editor, 'apply_ops', { ops: [{ op: 'insertToc', afterBlockIndex: -1 }] })
    const r = await run(editor, 'read_blocks', {
      startBlockIndex: 0,
      endBlockIndex: editor.state.doc.childCount - 1,
    })
    expect(r.output).not.toContain(SECRET)
    expect(buildDocumentContext(editor)).not.toContain(SECRET)
  })

  /** 0: the bookmarked paragraph holding the hidden span, 1: where the REF goes */
  function docWithBookmark(): Editor {
    return createEditor([
      {
        type: 'docParagraph',
        attrs: { docxIndex: null, bookmarks: ['Phone'] },
        content: [hidden(SECRET)],
      },
      para(text('Call ')),
    ])
  }

  async function insertRef(editor: Editor) {
    const r = await run(editor, 'apply_ops', {
      ops: [{ op: 'insertField', target: { blockIndexes: [1] }, type: 'REF', args: 'Phone' }],
    })
    expect(r.isError).toBeFalsy()
    // the copy is really in the document, without the mark
    expect(editor.state.doc.child(1).textContent).toContain(SECRET)
  }

  it('A14 a REF field result copying the hidden span reads as its marker everywhere', async () => {
    const editor = docWithBookmark()
    await insertRef(editor)
    selectAll(editor)
    const ctx = buildDocContext(editor)
    expect(ctx).not.toContain(SECRET)
    expect(ctx).toContain(`1|p|Call ${MARKER}`)
    const blocks = await run(editor, 'read_blocks', { startBlockIndex: 0, endBlockIndex: 1 })
    expect(blocks.output).not.toContain(SECRET)
    const context = await run(editor, 'get_document_context', {})
    expect(context.output).not.toContain(SECRET)
  })

  it('A15 a copy is scrubbed before a preview is clipped, so no prefix survives', () => {
    // block previews are clipped at 60 characters: put the copy across that cut
    const lead = 'x'.repeat(55)
    const editor = createEditor([
      para(text(`${lead}${SECRET} tail`)),
      para(text('Where: '), hidden(SECRET)),
    ])
    const ctx = buildDocumentContext(editor)
    expect(ctx).not.toContain('SECRE')
    expect(ctx).toContain(`${lead}{{`)
  })
})

describe('A. a skill template "as is" is refused for a document that hides words', () => {
  it('A19 the template gate reports a hidden span, and fails closed without an editor', () => {
    expect(templateWithholds(docWithHiddenSpan())).toBe(true)
    expect(templateWithholds(createEditor([para(text('plain'))]))).toBe(false)
    expect(templateWithholds(null)).toBe(true)
  })
})

describe('A. AI panel: add_comment finds hidden words only by their marker', () => {
  it('A16 text matching the original hidden words is refused (no probing)', async () => {
    const editor = docWithHiddenSpan()
    const r = await run(
      editor,
      'add_comment',
      { blockIndex: 0, text: SECRET, comment: 'Check.' },
      { comments: commentsAccess(editor, []) },
    )
    expect(r.isError).toBe(true)
    expect(r.output).not.toContain(SECRET)
  })

  it('A17 text quoting the marker anchors the comment over the hidden span', async () => {
    const editor = docWithHiddenSpan()
    const comments: CommentInfo[] = []
    const r = await run(
      editor,
      'add_comment',
      { blockIndex: 0, text: `Call ${MARKER}`, comment: 'Check.' },
      { comments: commentsAccess(editor, comments) },
    )
    expect(r.isError).toBeFalsy()
    expect(r.output).not.toContain(SECRET)
    // the comment covers "Call " and the hidden words, not " now"
    let covered = ''
    editor.state.doc.descendants((node) => {
      if (node.isText && node.marks.some((m) => m.type.name === 'comment')) covered += node.text
    })
    expect(covered).toBe(`Call ${SECRET}`)
  })

  it('A18 text cutting through a marker is refused', async () => {
    const editor = docWithHiddenSpan()
    const r = await run(
      editor,
      'add_comment',
      { blockIndex: 0, text: 'Call {{client', comment: 'Check.' },
      { comments: commentsAccess(editor, []) },
    )
    expect(r.isError).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// B. save and reopen, C. read the saved file as another file's material
// ---------------------------------------------------------------------------

async function openBytes(bytes: Uint8Array): Promise<Editor> {
  const parsed = await parseDocx(bytes)
  return createEditor(blocksToPmDoc(parsed.blocks).content as JsonNode[])
}

function selectText(editor: Editor, needle: string) {
  let start = -1
  editor.state.doc.descendants((node, pos) => {
    if (start >= 0) return
    const at = node.textContent.indexOf(needle)
    if (node.isTextblock && at >= 0) start = pos + 1 + at
  })
  expect(start).toBeGreaterThan(0)
  editor.view.dispatch(
    editor.state.tr.setSelection(
      TextSelection.create(editor.state.doc, start, start + needle.length),
    ),
  )
}

/** the bytes of a .docx hidden in the editor and saved */
async function savedWithHiddenSpan(): Promise<Uint8Array> {
  const from = await buildDocx({
    bodyXml:
      `<w:p><w:r><w:t xml:space="preserve">Call ${SECRET} now please.</w:t></w:r></w:p>` +
      '<w:p><w:r><w:t>Closing paragraph.</w:t></w:r></w:p>',
  })
  const editor = await openBytes(from)
  selectText(editor, SECRET)
  editor.commands.setRedaction(LABEL)
  const parsed = await parseDocx(from)
  const plan = pmDocToSavePlan(editor.getJSON() as PmNode, parsed.blocks)
  return saveDocx(parsed, plan.saveBlocks)
}

describe('B. the hiding survives save and reopen', () => {
  it('B1 the reopened document gives the model only the marker', async () => {
    const reopened = await openBytes(await savedWithHiddenSpan())
    expect(reopened.state.doc.textContent).toContain(SECRET)
    const ctx = buildDocContext(reopened)
    expect(ctx).toContain(MARKER)
    expect(ctx).not.toContain(SECRET)
  })
})

describe('C. the saved .docx read through parseFileToText', () => {
  it('C1 attachments, Ask, the index and Create get only the marker', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'redact-docx-'))
    const path = join(dir, 'hidden.docx')
    writeFileSync(path, await savedWithHiddenSpan())
    const r = await parseFileToText(path)
    expect(r.ok).toBe(true)
    if (!r.ok || r.kind !== 'text') return
    expect(r.text).toContain('Closing paragraph.')
    expect(r.text).toContain(MARKER)
    expect(r.text).not.toContain(SECRET)
  })
})

describe('B/C. a table of contents built from a hidden heading, saved', () => {
  // The TOC copies heading text into its field result without the mark.
  // Reopened, the line is a protected block whose "visible text" preview
  // quotes it; read as a file it is plain text. Both reads scrub copies.
  it('B2 neither the reopened context nor a file read quotes the hidden heading', async () => {
    const from = await buildDocx({
      bodyXml:
        `<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t xml:space="preserve">Plan for ${SECRET}</w:t></w:r></w:p>` +
        '<w:p><w:r><w:t>Body.</w:t></w:r></w:p>',
    })
    const editor = await openBytes(from)
    selectText(editor, SECRET)
    editor.commands.setRedaction(LABEL)
    await run(editor, 'apply_ops', { ops: [{ op: 'insertToc', afterBlockIndex: -1 }] })
    const parsed = await parseDocx(from)
    const plan = pmDocToSavePlan(editor.getJSON() as PmNode, parsed.blocks)
    const saved = await saveDocx(parsed, plan.saveBlocks)

    const reopened = await openBytes(saved)
    const ctx = buildDocContext(reopened)
    const dir = mkdtempSync(join(tmpdir(), 'redact-toc-'))
    const path = join(dir, 'toc.docx')
    writeFileSync(path, saved)
    const read = await parseFileToText(path)
    expect({ ctx: ctx.includes(SECRET), file: read.text?.includes(SECRET) }).toEqual({
      ctx: false,
      file: false,
    })
  })

  it('B3 a REF field copy, saved: neither the reopened context nor a file read quotes it', async () => {
    const from = await buildDocx({
      bodyXml:
        `<w:p><w:bookmarkStart w:id="0" w:name="Phone"/><w:r><w:t>${SECRET}</w:t></w:r><w:bookmarkEnd w:id="0"/></w:p>` +
        '<w:p><w:r><w:t xml:space="preserve">Call </w:t></w:r></w:p>',
    })
    const editor = await openBytes(from)
    selectText(editor, SECRET)
    editor.commands.setRedaction(LABEL)
    const r = await run(editor, 'apply_ops', {
      ops: [{ op: 'insertField', target: { blockIndexes: [1] }, type: 'REF', args: 'Phone' }],
    })
    expect(r.isError).toBeFalsy()
    const parsed = await parseDocx(from)
    const plan = pmDocToSavePlan(editor.getJSON() as PmNode, parsed.blocks)
    const saved = await saveDocx(parsed, plan.saveBlocks)

    const reopened = await openBytes(saved)
    expect(reopened.state.doc.child(1).textContent).toContain(SECRET)
    const ctx = buildDocContext(reopened)
    const dir = mkdtempSync(join(tmpdir(), 'redact-ref-'))
    const path = join(dir, 'ref.docx')
    writeFileSync(path, saved)
    const read = await parseFileToText(path)
    expect(read.ok).toBe(true)
    expect({ ctx: ctx.includes(SECRET), file: read.text?.includes(SECRET) }).toEqual({
      ctx: false,
      file: false,
    })
  })
})

// ---------------------------------------------------------------------------
// Review cases: copies the string scrub alone could not catch
// ---------------------------------------------------------------------------

describe('R. copies are hidden on the document model, before anything is serialised', () => {
  const LONG = 'SECRETPROJECTALPHA'
  const readAll = async (editor: Editor) =>
    (
      await run(editor, 'read_blocks', {
        startBlockIndex: 0,
        endBlockIndex: editor.state.doc.childCount - 1,
      })
    ).output

  it('R1 a copy split by formatting (bold) is hidden in read_blocks and the context', async () => {
    const bold = [{ type: 'bold' }]
    const editor = createEditor([
      para(text('A '), hidden('HONG GILDONG '), hidden('0101234', bold)),
      para(text('copy '), text('HONG GILDONG '), text('0101234', bold)),
    ])
    const html = await readAll(editor)
    expect(html).not.toContain('0101234')
    expect(html).not.toContain('GILDONG')
    const ctx = buildDocContext(editor)
    expect(ctx).not.toContain('0101234')
    expect(ctx).not.toContain('GILDONG')
  })

  it('R2 a TOC line preview is scrubbed before it is clipped', async () => {
    const pad = 'x'.repeat(290)
    const editor = createEditor([
      para(hidden(LONG)),
      {
        type: 'docProtected',
        attrs: { blockType: 'toc', label: 'TOC', previewText: `${pad} ${LONG} 3` },
      },
    ])
    expect(await readAll(editor)).not.toContain('SECRET')
    expect(buildDocContext(editor)).not.toContain('SECRET')
  })

  it('R3 replace_selection quotes the replaced text scrubbed before its 200-character clip', async () => {
    const editor = createEditor([para(hidden(LONG)), para(text(`${'x'.repeat(195)} ${LONG} tail`))])
    const start = editor.state.doc.child(0).nodeSize + 1
    const end = start + editor.state.doc.child(1).content.size
    editor.view.dispatch(
      editor.state.tr.setSelection(TextSelection.create(editor.state.doc, start, end)),
    )
    const r = await run(editor, 'replace_selection', { html: 'Replaced' })
    expect(r.output).not.toContain('SEC')
  })

  it('R4 add_comment quotes its anchor scrubbed before the 80-character clip', async () => {
    const editor = createEditor([para(hidden(LONG)), para(text(`${'x'.repeat(75)} ${LONG} tail`))])
    const r = await run(
      editor,
      'add_comment',
      { blockIndex: 1, comment: 'Check.' },
      { comments: commentsAccess(editor, []) },
    )
    expect(r.isError).toBeFalsy()
    expect(r.output).not.toContain('SEC')
  })

  it('R5 a hidden text with quotes and an ampersand is hidden in its HTML copy', async () => {
    const editor = createEditor([para(hidden('"A&B" Corp')), para(text('copy "A&B" Corp'))])
    const html = await readAll(editor)
    expect(html).not.toContain('A&amp;B')
    expect(html).not.toContain('A&B')
  })

  it('R6 a selection that starts or ends inside a copy quotes none of it', () => {
    const editor = createEditor([para(hidden(LONG)), para(text(`copy ${LONG} end`))])
    const start = editor.state.doc.child(0).nodeSize + 1
    editor.view.dispatch(
      editor.state.tr.setSelection(TextSelection.create(editor.state.doc, start + 11, start + 20)),
    )
    const ctx = buildDocContext(editor)
    for (const piece of ['SECRET', 'PROJECT', 'ALPHA', 'ROJECTAL']) expect(ctx).not.toContain(piece)
    // the cut selection selects the whole marker
    expect(ctx).toContain('<p>copy <sel>{{client phone}}</sel> end</p>')
  })

  it("R7 a copy inside braces is hidden; only this document's own markers are left alone", () => {
    const editor = createEditor([
      para(hidden('홍길동')),
      para(text('담당: {{담당 홍길동}} and {{client phone}}')),
    ])
    const ctx = buildDocContext(editor)
    expect(ctx).not.toContain('홍길동')
    expect(ctx).toContain(MARKER)
  })

  it('R8 a hidden span quoted by the selection chip (redactTextBetween) is whole even when cut', () => {
    const editor = createEditor([para(hidden(LONG)), para(text(`copy ${LONG} end`))])
    const start = editor.state.doc.child(0).nodeSize + 1
    selectionOnly(editor, start + 11, start + 20)
    const ctx = buildDocContext(editor)
    expect(ctx).toMatch(/Selected text \(\d+ characters\): "[^"]*\{\{client phone\}\}/)
  })
})

function selectionOnly(editor: Editor, from: number, to: number) {
  editor.view.dispatch(
    editor.state.tr.setSelection(TextSelection.create(editor.state.doc, from, to)),
  )
}
