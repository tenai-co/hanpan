import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { buildDocx } from '../../docx-engine/tests/helpers/build-docx'
import { run, tempDir } from './helpers'

/**
 * Characterisation, not a promise: the terminal command (and the app MCP's
 * read_docx, which calls it) reads a .docx without applying the document
 * editor's "hide from AI" mark. docs/security.md documents this. If the CLI
 * starts honouring the mark, flip the expectation.
 */
describe('ieumoffice docs read: hidden spans', () => {
  it('returns the hidden words as written (hiding is not applied here)', async () => {
    const dir = tempDir()
    const docx = join(dir, 'hidden.docx')
    writeFileSync(
      docx,
      await buildDocx({
        bodyXml:
          '<w:p><w:r><w:t xml:space="preserve">Call </w:t></w:r>' +
          '<w:r><w:rPr><w:bdr w:val="single" w:sz="6" w:color="6B4FC0"/>' +
          '<go:redact w:label="client phone"/></w:rPr><w:t>SECRET-1234</w:t></w:r></w:p>',
      }),
    )
    const r = await run(['docs', 'read', docx, '--full', '--json'])
    expect(r.code).toBe(0)
    expect(r.json().detail.items[0].text).toBe('Call SECRET-1234')
  })
})
