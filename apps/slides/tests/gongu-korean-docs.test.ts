// 공유마당 그림 단추는 한국 문서 기능의 하나다. 스위치가 꺼지면 삽입 탭에서 사라지고,
// 켜고 끄는 대로 열린 창에 바로 반영된다(결정 0091). 삽입 탭은 리본 전체가 있어야 그려지므로
// 원본 글로 확인한다.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const here = dirname(fileURLToPath(import.meta.url))
const read = (rel: string) => readFileSync(join(here, '..', rel), 'utf8')

describe('Insert → Gongu pictures and the Korean document features switch', () => {
  it('the button and the picker sit behind the switch', () => {
    const src = read('src/renderer/components/RibbonInsertTab.tsx')
    expect(src).toMatch(/const koreanDocs = useKoreanDocFeatures\(lang\)/)
    expect(src).toMatch(/\{koreanDocs && \(\s*<button[^>]*?[\s\S]*?data-action="insert-gongu"/)
    expect(src).toMatch(/\{gonguOpen && koreanDocs && \(\s*<GonguPicker/)
  })

  it("the window takes the shell's value before its first render and follows changes", () => {
    const main = read('src/renderer/main.tsx')
    expect(main).toMatch(/getKoreanDocFeatures\?\.\(\)\s*\.then\(applyKoreanDocFeatures\)/)
    expect(main).toMatch(/onKoreanDocFeaturesChanged\?\.\(applyKoreanDocFeatures\)/)
    expect(main.indexOf('applyKoreanDocFeatures)')).toBeLessThan(main.indexOf('createRoot('))
  })

  it('the preload asks the shell on the shared channels', () => {
    const preload = read('src/preload/index.ts')
    expect(preload).toMatch(/ipcRenderer\s*\.invoke\('app:get-korean-doc-features'\)/)
    expect(preload).toContain("ipcRenderer.on('app:korean-doc-features-changed', listener)")
  })
})
