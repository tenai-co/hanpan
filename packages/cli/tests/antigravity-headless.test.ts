// Hanpan decision 0103: the command line and MCP are not a person typing in the
// app, so they never check, start or use Antigravity.
import { describe, expect, it } from 'vitest'
import {
  HEADLESS_SUBSCRIPTION_CONSENT_VERSION,
  defaultAiSettings,
  type AiSubscriptionStatuses,
} from '@genoffice/ai-provider'
import { subscriptionProvidersInPlay } from '../src/cloud'
import { resolvePdfAiRoute } from '../src/pdf-ai'

const on = {
  ...defaultAiSettings(),
  headlessSubscriptionEnabled: true,
  headlessSubscriptionConsentVersion: HEADLESS_SUBSCRIPTION_CONSENT_VERSION,
}

describe('Antigravity on the command line', () => {
  it('is never among the subscriptions a command checks', () => {
    expect(subscriptionProvidersInPlay(on, 'pdf', '/data')).not.toContain('antigravity')
    expect(subscriptionProvidersInPlay({ ...on, provider: 'antigravity' }, 'pdf', '/data')).toEqual(
      [],
    )
  })

  it('gives a PDF job no route on it, even as the selection', () => {
    const statuses: AiSubscriptionStatuses = {
      antigravity: {
        provider: 'antigravity',
        state: 'ready',
        loginMethod: 'subscription',
        meteredAccepted: false,
      },
    }
    const route = resolvePdfAiRoute(
      { ...on, provider: 'antigravity' },
      { path: 'screen', statuses },
      'translate',
    )
    expect(route.available).toBe(false)
  })
})
