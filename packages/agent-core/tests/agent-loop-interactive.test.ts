/**
 * Hanpan decision 0103: only the turns of a run a person typed in an AI panel
 * carry `interactive`, which is what lets the main process offer Google
 * Antigravity. Loops without the option, runs the app hands in, and the
 * transport's own start request without the flag stay unmarked.
 */
import { describe, expect, it } from 'vitest'
import {
  AgentLoop,
  createIpcTransport,
  streamText,
  type AgentSkill,
  type AgentStreamRequest,
  type AgentTransport,
  type IpcStreamChunk,
  type IpcStreamStart,
} from '../src'

const skill: AgentSkill = {
  id: 'test',
  systemPrompt: 'Answer.',
  tools: [],
  executeTool: () => ({ output: 'unused', summary: 'unused' }),
}

function recordingTransport(seen: AgentStreamRequest[]): AgentTransport {
  return {
    stream(request, cb) {
      seen.push(request)
      queueMicrotask(() => {
        cb.onDelta('ok')
        cb.onDone()
      })
      return { cancel: () => undefined }
    },
  }
}

function runOnce(loop: AgentLoop, options?: { interactive?: boolean }): Promise<void> {
  return new Promise((resolve) => {
    ;(loop as unknown as { options: { events: object } }).options.events = {
      onDone: () => resolve(),
      onError: () => resolve(),
    }
    loop.run('hello', undefined, options)
  })
}

describe('interactive turns (Hanpan decision 0103)', () => {
  it('marks the turns of a panel loop, and not those of a run the app hands in', async () => {
    const seen: AgentStreamRequest[] = []
    const loop = new AgentLoop({ transport: recordingTransport(seen), skill, interactive: true })
    await runOnce(loop)
    expect(seen.at(-1)?.interactive).toBe(true)
    await runOnce(loop, { interactive: false })
    expect(seen.at(-1)?.interactive).toBeUndefined()
  })

  it('leaves a loop without the option, and streamText, unmarked', async () => {
    const seen: AgentStreamRequest[] = []
    const loop = new AgentLoop({ transport: recordingTransport(seen), skill })
    await runOnce(loop)
    expect(seen.at(-1)?.interactive).toBeUndefined()
    await streamText({
      transport: recordingTransport(seen),
      system: 's',
      user: 'u',
      maxChars: 1000,
      extract: (raw) => ({ text: raw }),
    })
    expect(seen.at(-1)?.interactive).toBeUndefined()
  })

  it('forwards the flag to the main process only when the request carries it', () => {
    const starts: IpcStreamStart<object>[] = []
    const transport = createIpcTransport<object>({
      onStream: (_listener: (chunk: IpcStreamChunk) => void) => () => undefined,
      start: (request) => {
        starts.push(request)
      },
      cancel: () => undefined,
      getSettings: () => ({}),
      unknownErrorText: () => 'error',
    })
    const cb = {
      onDelta: () => undefined,
      onToolCall: () => undefined,
      onDone: () => undefined,
      onError: () => undefined,
    }
    transport.stream({ system: 's', messages: [], tools: [], interactive: true }, cb).cancel()
    transport.stream({ system: 's', messages: [], tools: [] }, cb).cancel()
    expect(starts[0]?.interactive).toBe(true)
    expect('interactive' in starts[1]!).toBe(false)
  })
})
