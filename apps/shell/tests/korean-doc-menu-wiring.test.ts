// The app menus offer a new HWP document only while Hanpan's Korean document
// features are on (decision 0091); read from src/main/index.ts as text.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const readIndex = () => readFileSync(new URL('../src/main/index.ts', import.meta.url), 'utf8')

describe('New HWP menu items and the Korean document features switch', () => {
  it('every New HWP menu item sits behind the Korean switch', () => {
    const src = readIndex()
    expect(src.match(/tm\('menuNewHwp'\)/g)).toHaveLength(2)
    expect(src.match(/koreanDocsOn\(\)\s*\?\s*\[\s*\{\s*label: tm\('menuNewHwp'\)/g)).toHaveLength(
      2,
    )
  })

  it('the + menu offers the design board only behind the Korean switch', () => {
    const src = readIndex()
    expect(src.match(/tm\('menuNewDesign'\)/g)).toHaveLength(1)
    expect(src).toMatch(/koreanDocsOn\(\)\s*\?\s*\[\s*\{\s*label: tm\('menuNewDesign'\)/)
  })

  it('Save as My Form (한판 양식) follows the Korean switch in the app menu and the tab menu', () => {
    const src = readIndex()
    expect(src).toMatch(
      /front\.kind === 'hwp'\) && koreanDocsOn\(\)\s*\?\s*\[\s*\{\s*label: tm\('menuTabSaveMyForm'\)/,
    )
    expect(src).toMatch(/myForms: koreanDocsOn\(\),/)
  })
})
