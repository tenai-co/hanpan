// Hanpan decision 0103: image analysis by the chat provider is a one-shot call
// the app makes for a tool, so it never runs on Antigravity.
import { describe, expect, it } from 'vitest'
import { defaultAiSettings, type AiSubscriptionStatuses } from '@genoffice/ai-provider'
import { resolveImageAnalysisRoute } from '../src/tool-routing'

const statuses: AiSubscriptionStatuses = {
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

describe('resolveImageAnalysisRoute and Antigravity', () => {
  it('finds no route when Antigravity is the only connection or the selection', () => {
    const context = { path: 'screen' as const, statuses }
    expect(resolveImageAnalysisRoute(defaultAiSettings(), context).kind).toBe('none')
    expect(
      resolveImageAnalysisRoute({ ...defaultAiSettings(), provider: 'antigravity' }, context).kind,
    ).toBe('none')
  })
})
