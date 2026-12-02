// The HWP editor offers Gongu pictures on its Picture button and Insert menu only while
// Hanpan's Korean document features are on (decision 0091), and follows the switch live.
// Read from src/renderer/App.tsx as text: App needs the whole editor to render.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const readApp = () => readFileSync(new URL('../src/renderer/App.tsx', import.meta.url), 'utf8')

describe('the Gongu picture choice and the Korean document features switch', () => {
  it('reads the switch with the shared hook', () => {
    expect(readApp()).toMatch(/const koreanDocs = useKoreanDocFeatures\(lang\)/)
  })

  it('installs the choice only while on, takes it off while off', () => {
    const src = readApp()
    expect(src).toMatch(
      /koreanDocs\s*\?\s*agentBridge\.installPictureChoice\([\s\S]*?\)\s*:\s*agentBridge\.removePictureChoice\(\)/,
    )
    expect(src.match(/installPictureChoice\(/g)).toHaveLength(1)
    expect(src).toMatch(/\[phase, agentBridge, t, lang, koreanDocs\]/)
  })

  it('does not show the picker while off', () => {
    expect(readApp()).toMatch(/\{gonguOpen && koreanDocs && \(\s*<GonguPicker/)
  })
})
