// Hanpan decision 0103: the PDF document jobs (page reading, translation,
// highlights, the reading aids) are sent by the app in many calls, so they
// never run on Antigravity, even when it is the only connection or the selection.
import { describe, expect, it } from 'vitest'
import { defaultAiSettings, type AiSubscriptionStatuses } from '@genoffice/ai-provider'
import { documentJobRoute } from '../src/renderer/doc-jobs/route'

const antigravityOnly: AiSubscriptionStatuses = {
  'claude-code': { provider: 'claude-code', state: 'signed-out', meteredAccepted: false },
  chatgpt: { provider: 'chatgpt', state: 'signed-out', meteredAccepted: false },
  codex: { provider: 'codex', state: 'signed-out', meteredAccepted: false },
  antigravity: {
    provider: 'antigravity',
    state: 'ready',
    loginMethod: 'subscription',
    meteredAccepted: false,
  },
}

describe('documentJobRoute and Antigravity', () => {
  it('is not connected under auto when only Antigravity is', () => {
    expect(documentJobRoute(defaultAiSettings(), antigravityOnly).state).toBe('not-connected')
  })

  it('is not connected when Antigravity is the selection', () => {
    const settings = { ...defaultAiSettings(), provider: 'antigravity' as const }
    expect(documentJobRoute(settings, antigravityOnly).state).toBe('not-connected')
  })

  it('still runs on an earlier subscription', () => {
    const route = documentJobRoute(defaultAiSettings(), {
      ...antigravityOnly,
      codex: { provider: 'codex', state: 'ready', meteredAccepted: false },
    })
    expect(route).toMatchObject({ state: 'ready', provider: 'codex' })
  })
})
