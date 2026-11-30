import { describe, expect, it } from 'vitest'
import { createAcpToolBroker } from '../src/acp-tool-channels'

describe('createAcpToolBroker (Hanpan decision 0103)', () => {
  it('settles a pending call only for the tab and the stream that started it', async () => {
    const broker = createAcpToolBroker()
    const signal = new AbortController().signal
    const pending = broker.waitForResult({ senderId: 7, requestId: 'r1', callId: 'c1', signal })
    // another tab, or the right tab naming another stream, cannot answer
    expect(broker.resolve(8, { requestId: 'r1', callId: 'c1', output: 'spoof' })).toBe(false)
    expect(broker.resolve(7, { requestId: 'r2', callId: 'c1', output: 'spoof' })).toBe(false)
    expect(broker.resolve(7, { requestId: 'r1', callId: 'c1', output: 42 })).toBe(false)
    expect(broker.resolve(7, { requestId: 'r1', callId: 'c1', output: 'done' })).toBe(true)
    await expect(pending).resolves.toEqual({ output: 'done' })
    // answered once: a second answer finds nothing
    expect(broker.resolve(7, { requestId: 'r1', callId: 'c1', output: 'again' })).toBe(false)
  })

  it('ends what is still pending when the stream ends or is stopped', async () => {
    const broker = createAcpToolBroker()
    const controller = new AbortController()
    const a = broker.waitForResult({
      senderId: 1,
      requestId: 'r',
      callId: 'a',
      signal: controller.signal,
    })
    const b = broker.waitForResult({
      senderId: 1,
      requestId: 'other',
      callId: 'b',
      signal: new AbortController().signal,
    })
    controller.abort()
    await expect(a).resolves.toEqual({ output: 'Cancelled', isError: true })
    broker.cancelRequest('other')
    await expect(b).resolves.toEqual({ output: 'Cancelled', isError: true })
  })
})
