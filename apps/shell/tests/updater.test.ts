import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { HttpError } from 'builder-util-runtime'
// deep import on purpose: 'electron-updater' itself is mocked below, the
// provider that reads the feed is the dependency's real code
import { GenericProvider } from 'electron-updater/out/providers/GenericProvider'
import { GITHUB_LATEST_RELEASE_URL, githubReleaseTagUrl } from '@genoffice/electron-utils'
import { PRODUCT_SITE_URL, PRODUCT_UPDATE_FEED_URL } from '@genoffice/i18n'
import type { UpdateUiState } from '../src/shared/update-api'

/**
 * Main-process auto-updater flow (src/main/updater.ts): manual-download policy
 * driven by the strong-guidance update window — the renderer's Download /
 * Install / Later actions come back through update-window.ts callbacks.
 *
 * The feed is the product site's update files. Where a test is about what that
 * feed answers, the mocked `checkForUpdates` runs electron-updater's real
 * GenericProvider over canned responses, so the errors and the version it reads
 * are the dependency's own.
 */

const appState = { isPackaged: true, dataDir: '', version: '0.1.0' }
const appListeners = new Map<string, () => void>()
const appQuit = vi.hoisted(() => vi.fn())
// whether this user may write into the install folder (an "all users" install
// under Program Files may not)
const installDir = { writable: true }

const openExternal = vi.hoisted(() => vi.fn())
const showMessageBox = vi.hoisted(() =>
  vi.fn<(opts: unknown) => Promise<{ response: number }>>(() => Promise.resolve({ response: 0 })),
)
vi.mock('electron', () => ({
  app: {
    get isPackaged() {
      return appState.isPackaged
    },
    getVersion: () => appState.version,
    getPath: () => appState.dataDir,
    on: (event: string, listener: () => void) => {
      appListeners.set(event, listener)
    },
    quit: () => appQuit(),
  },
  shell: {
    openExternal: (url: string) => openExternal(url),
  },
  dialog: {
    showMessageBox: (opts: unknown) => showMessageBox(opts),
  },
}))

type Listener = (...args: unknown[]) => unknown

const updaterState = {
  listeners: new Map<string, Listener>(),
  autoDownload: true,
  autoInstallOnAppQuit: false,
  disableDifferentialDownload: false,
  channel: null as string | null,
  allowDowngrade: false,
  requestHeaders: null as Record<string, string> | null,
}
const checkForUpdates = vi.fn(() => Promise.resolve(null))
const downloadUpdate = vi.fn<(token?: FakeCancellationToken) => Promise<unknown>>(() =>
  Promise.resolve([]),
)
class FakeCancellationToken {
  cancelled = false
  cancel(): void {
    this.cancelled = true
  }
}
const quitAndInstall = vi.fn()
const install = vi.fn<(isSilent: boolean, isForceRunAfter: boolean) => boolean>(() => true)

vi.mock('electron-updater', () => ({
  CancellationToken: FakeCancellationToken,
  autoUpdater: {
    on: (event: string, listener: Listener) => {
      updaterState.listeners.set(event, listener)
    },
    checkForUpdates: () => checkForUpdates(),
    downloadUpdate: (token?: FakeCancellationToken) => downloadUpdate(token),
    quitAndInstall: (...args: unknown[]) => quitAndInstall(...(args as [boolean, boolean])),
    install: (isSilent: boolean, isForceRunAfter: boolean) => install(isSilent, isForceRunAfter),
    logger: null as unknown,
    set autoDownload(v: boolean) {
      updaterState.autoDownload = v
    },
    set autoInstallOnAppQuit(v: boolean) {
      updaterState.autoInstallOnAppQuit = v
    },
    set disableDifferentialDownload(v: boolean) {
      updaterState.disableDifferentialDownload = v
    },
    set requestHeaders(v: Record<string, string> | null) {
      updaterState.requestHeaders = v
    },
    set channel(v: string | null) {
      updaterState.channel = v
      // mirrors electron-updater's real setter side effect: assigning
      // `channel` unconditionally flips allowDowngrade to true
      updaterState.allowDowngrade = true
    },
    get channel() {
      return updaterState.channel
    },
    set allowDowngrade(v: boolean) {
      updaterState.allowDowngrade = v
    },
    get allowDowngrade() {
      return updaterState.allowDowngrade
    },
  },
}))

interface UpdateActions {
  onDownload: () => void
  onInstall: () => void
  onLater: () => void
  onOpenDownload: () => void
  onOpenNotes: () => void
}

type ShowOptions = { inactive?: boolean }
// whether the (mocked) update window is on screen: shown until closed
const updateWindow = { open: false }
const showUpdateWindow = vi.fn<
  (parent: unknown, state: UpdateUiState, actions: UpdateActions, options?: ShowOptions) => void
>(() => {
  updateWindow.open = true
})
const pushUpdateState = vi.fn<(patch: Partial<UpdateUiState>) => void>()
const closeUpdateWindow = vi.fn(() => {
  updateWindow.open = false
})

vi.mock('../src/main/update-attempt', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../src/main/update-attempt')>()),
  installDirWritable: () => installDir.writable,
}))

vi.mock('../src/main/update-window', () => ({
  showUpdateWindow: (...args: [unknown, UpdateUiState, UpdateActions, ShowOptions?]) =>
    showUpdateWindow(...args),
  pushUpdateState: (patch: Partial<UpdateUiState>) => pushUpdateState(patch),
  closeUpdateWindow: () => closeUpdateWindow(),
  isUpdateWindowOpen: () => updateWindow.open,
  setUpdateParentWindow: () => {},
  clearUpdateState: () => closeUpdateWindow(),
}))

const FIRST_CHECK_DELAY_MS = 15_000
const RECHECK_INTERVAL_MS = 4 * 60 * 60 * 1000

let platformSpy: { restore: () => void } | null = null

function setPlatform(platform: string): void {
  const original = Object.getOwnPropertyDescriptor(process, 'platform')!
  Object.defineProperty(process, 'platform', { value: platform })
  platformSpy = {
    restore: () => Object.defineProperty(process, 'platform', original),
  }
}

async function loadUpdater() {
  return import('../src/main/updater')
}

async function flushAsync(): Promise<void> {
  // drain promise chains queued by download callbacks
  for (let i = 0; i < 10; i++) await Promise.resolve()
}

function lastShownState(): UpdateUiState {
  return showUpdateWindow.mock.calls.at(-1)![1]
}

function lastShownActions(): UpdateActions {
  return showUpdateWindow.mock.calls.at(-1)![2]
}

/** the version the mocked app reports (see the electron mock above) */
const CURRENT_VERSION = '0.1.0'
const FEED_PATH = new URL(PRODUCT_UPDATE_FEED_URL).pathname

/** A stand-in for the update files the product site serves. */
interface FakeFeed {
  /** channel file name → the version it announces and the notes it carries */
  files: Record<string, { version: string; notes?: { version: string; note: string }[] }>
  /** the site itself does not answer with a feed */
  answers?: 'server-error' | 'not-a-feed'
}

const NO_FEED: FakeFeed = { files: {} }

function feedFile({ version, notes }: FakeFeed['files'][string]): string {
  const installer = `/dl/${version}/Hanpan-Setup-${version}.exe`
  return [
    `version: ${version}`,
    'files:',
    `  - url: ${installer}`,
    '    sha512: c2hhNTEy',
    '    size: 1',
    `path: ${installer}`,
    'sha512: c2hhNTEy',
    "releaseDate: '2026-10-13T00:00:00.000Z'",
    ...(notes ? [`releaseNotes: ${JSON.stringify(notes)}`] : []),
    '',
  ].join('\n')
}

const isNewer = (a: string, b: string): boolean =>
  a.localeCompare(b, undefined, { numeric: true }) > 0

/**
 * Routes the mocked `checkForUpdates` through electron-updater's real generic
 * provider, answering its requests from `feed`. The provider reads the channel
 * the code under test set on the updater, and — like AppUpdater.checkForUpdates
 * — an unreadable version or any other failure is both emitted as 'error' and
 * rejected, a newer version is announced through 'update-available'.
 * Returns the request paths in the order they were made.
 */
function checkAgainstFeed(feed: FakeFeed): string[] {
  const requested: string[] = []
  const answer = (path: string): string => {
    requested.push(path)
    if (feed.answers === 'server-error') throw new HttpError(500)
    if (feed.answers === 'not-a-feed') return '<!DOCTYPE html><html><body>Sign in</body>'
    const file = feed.files[path.slice(FEED_PATH.length)]
    if (file === undefined) throw new HttpError(404)
    return feedFile(file)
  }
  checkForUpdates.mockImplementation((async () => {
    const provider = new GenericProvider(
      { provider: 'generic', url: PRODUCT_UPDATE_FEED_URL },
      { channel: updaterState.channel, isAddNoCacheQuery: false } as never,
      {
        isUseMultipleRangeRequest: false,
        platform: 'win32',
        executor: { request: async (options: { path: string }) => answer(options.path) },
      } as never,
    )
    try {
      const updateInfo = await provider.getLatestVersion()
      if (typeof updateInfo.version !== 'string') {
        throw Object.assign(new Error('invalid version'), { code: 'ERR_UPDATER_INVALID_VERSION' })
      }
      const isUpdateAvailable = isNewer(updateInfo.version, CURRENT_VERSION)
      if (isUpdateAvailable) updaterState.listeners.get('update-available')?.(updateInfo)
      return { isUpdateAvailable, updateInfo }
    } catch (err) {
      updaterState.listeners.get('error')?.(err)
      throw err
    }
  }) as never)
  return requested
}

/** a check that cannot reach the network at all */
function checkOffline(): void {
  checkForUpdates.mockImplementation(() => {
    const err = new Error('net::ERR_INTERNET_DISCONNECTED')
    updaterState.listeners.get('error')?.(err)
    return Promise.reject(err)
  })
}

beforeEach(() => {
  vi.resetModules()
  vi.useFakeTimers()
  appState.isPackaged = true
  appState.dataDir = mkdtempSync(join(tmpdir(), 'ieum-updater-'))
  appState.version = CURRENT_VERSION
  appListeners.clear()
  appQuit.mockClear()
  install.mockClear()
  installDir.writable = true
  delete process.env.GENOFFICE_FAKE_UPDATE
  updaterState.listeners.clear()
  updaterState.autoDownload = true
  updaterState.autoInstallOnAppQuit = false
  updaterState.disableDifferentialDownload = false
  updaterState.channel = null
  updaterState.allowDowngrade = false
  checkForUpdates.mockReset()
  checkForUpdates.mockImplementation(() => Promise.resolve(null))
  downloadUpdate.mockReset()
  downloadUpdate.mockImplementation(() => Promise.resolve([]))
  quitAndInstall.mockClear()
  showUpdateWindow.mockClear()
  pushUpdateState.mockClear()
  closeUpdateWindow.mockClear()
  updateWindow.open = false
  openExternal.mockClear()
  showMessageBox.mockReset()
  showMessageBox.mockImplementation(() => Promise.resolve({ response: 0 }))
  // the platform that updates itself; a Mac install is pointed at the release page
  setPlatform('win32')
})

afterEach(() => {
  vi.useRealTimers()
  platformSpy?.restore()
  platformSpy = null
  delete process.env.GENOFFICE_FAKE_UPDATE
  rmSync(appState.dataDir, { recursive: true, force: true })
})

/** the app reaches will-quit: every window closed, no prompt cancelled */
function quitCompletes(): void {
  appListeners.get('will-quit')?.()
}

describe('initAutoUpdater', () => {
  it('does nothing in unpacked (dev) runs without the fake-update env', async () => {
    appState.isPackaged = false
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    vi.advanceTimersByTime(FIRST_CHECK_DELAY_MS)
    expect(updaterState.listeners.size).toBe(0)
    expect(checkForUpdates).not.toHaveBeenCalled()
    expect(showUpdateWindow).not.toHaveBeenCalled()
  })

  it('does nothing on unsupported platforms', async () => {
    platformSpy?.restore()
    setPlatform('linux')
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    vi.advanceTimersByTime(FIRST_CHECK_DELAY_MS)
    expect(updaterState.listeners.size).toBe(0)
    expect(checkForUpdates).not.toHaveBeenCalled()
  })

  it('configures manual full-package download and checks after the initial delay', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    expect(updaterState.autoDownload).toBe(false)
    // the installer is started at will-quit by the updater itself
    expect(updaterState.autoInstallOnAppQuit).toBe(false)
    expect(updaterState.disableDifferentialDownload).toBe(true)
    // electron-updater would send this install's own id with every check
    expect(updaterState.requestHeaders).toEqual({ 'x-user-staging-id': 'none' })
    expect(checkForUpdates).not.toHaveBeenCalled()
    vi.advanceTimersByTime(FIRST_CHECK_DELAY_MS)
    expect(checkForUpdates).toHaveBeenCalledTimes(1)
  })

  it('re-checks on the periodic interval', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    vi.advanceTimersByTime(FIRST_CHECK_DELAY_MS)
    expect(checkForUpdates).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(RECHECK_INTERVAL_MS)
    expect(checkForUpdates).toHaveBeenCalledTimes(2)
  })

  it('skips background checks while automatic checking is off, and resumes when it is back on', async () => {
    let auto = false
    const { initAutoUpdater, checkForUpdatesNow } = await loadUpdater()
    initAutoUpdater(
      () => null,
      'stable',
      () => auto,
    )
    vi.advanceTimersByTime(FIRST_CHECK_DELAY_MS + RECHECK_INTERVAL_MS)
    expect(checkForUpdates).not.toHaveBeenCalled()
    // an explicit Help › Check for Updates… still asks the feed
    void checkForUpdatesNow()
    expect(checkForUpdates).toHaveBeenCalledTimes(1)
    auto = true
    vi.advanceTimersByTime(RECHECK_INTERVAL_MS)
    expect(checkForUpdates).toHaveBeenCalledTimes(2)
  })

  it('is idempotent across repeated init calls', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    initAutoUpdater(() => null)
    vi.advanceTimersByTime(FIRST_CHECK_DELAY_MS)
    expect(checkForUpdates).toHaveBeenCalledTimes(1)
  })

  it('opens the update window with the available state when an update is found', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    expect(showUpdateWindow).toHaveBeenCalledTimes(1)
    const state = lastShownState()
    expect(state.phase).toBe('available')
    expect(state.version).toBe('0.2.0')
    expect(state.currentVersion).toBe('0.1.0')
    expect(state.percent).toBe(0)
    // strings are localized main-side and pushed into the window state
    expect(state.strings.title.length).toBeGreaterThan(0)
    expect(state.strings.install.length).toBeGreaterThan(0)
  })

  it('starts the download and pushes progress when the user clicks download', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    lastShownActions().onDownload()
    expect(pushUpdateState).toHaveBeenCalledWith({ phase: 'downloading', percent: 0 })
    expect(downloadUpdate).toHaveBeenCalledTimes(1)

    updaterState.listeners.get('download-progress')!({ percent: 42 })
    expect(pushUpdateState).toHaveBeenCalledWith({ phase: 'downloading', percent: 42 })

    updaterState.listeners.get('update-downloaded')!({ version: '0.2.0' })
    expect(pushUpdateState).toHaveBeenCalledWith({
      phase: 'downloaded',
      percent: 100,
      visibleInstall: false,
    })
  })

  it('surfaces a failed download as the error phase', async () => {
    downloadUpdate.mockImplementation(() => Promise.reject(new Error('offline')))
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    lastShownActions().onDownload()
    await flushAsync()
    expect(pushUpdateState).toHaveBeenCalledWith({ phase: 'error' })
  })

  it('closes the window, quits, and starts the installer only once the quit is certain', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    lastShownActions().onDownload()
    updaterState.listeners.get('update-downloaded')!({ version: '0.2.0' })
    lastShownActions().onInstall()
    expect(closeUpdateWindow).toHaveBeenCalledTimes(1)
    // the quit is deferred so the window can finish closing first
    expect(appQuit).not.toHaveBeenCalled()
    vi.advanceTimersByTime(0)
    expect(appQuit).toHaveBeenCalledTimes(1)
    // save prompts may still be open: the installer must not close the app under them
    expect(install).not.toHaveBeenCalled()
    quitCompletes()
    // Windows: the installer's own window (progress only), which reopens the app
    expect(install).toHaveBeenCalledWith(false, true)
    expect(quitAndInstall).not.toHaveBeenCalled()
  })

  it('says before the restart that the installer window shows and the app comes back', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    expect(lastShownState().strings.restartDesc.length).toBeGreaterThan(0)
  })

  it('keeps the installer silent where no installer window exists (Linux AppImage)', async () => {
    setPlatform('linux')
    process.env.APPIMAGE = '/tmp/Hanpan.AppImage'
    try {
      const { initAutoUpdater } = await loadUpdater()
      initAutoUpdater(() => null)
      updaterState.listeners.get('update-available')!({ version: '0.2.0' })
      expect(lastShownState().strings.restartDesc).toBe('')
      lastShownActions().onDownload()
      updaterState.listeners.get('update-downloaded')!({ version: '0.2.0' })
      lastShownActions().onInstall()
      vi.advanceTimersByTime(0)
      quitCompletes()
      expect(install).toHaveBeenCalledWith(true, true)
    } finally {
      delete process.env.APPIMAGE
    }
  })

  it('records the installer start for the next launch to check', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    lastShownActions().onDownload()
    updaterState.listeners.get('update-downloaded')!({ version: '0.2.0' })
    lastShownActions().onInstall()
    vi.advanceTimersByTime(0)
    quitCompletes()
    const recorded = JSON.parse(
      readFileSync(join(appState.dataDir, 'update-install-attempt.json'), 'utf8'),
    )
    expect(recorded).toEqual({ version: '0.2.0', fromVersion: '0.1.0', visible: true, tries: 1 })
  })

  it('writes what it did to the update record in the data folder', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    expect(updaterState.logger).not.toBeNull()
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    const record = readFileSync(join(appState.dataDir, 'update-log.txt'), 'utf8')
    expect(record).toContain('running 0.1.0')
    expect(record).toContain('update available: 0.2.0')
  })

  it('a cancelled save prompt calls the restart off', async () => {
    const { initAutoUpdater } = await loadUpdater()
    const { cancelUpdateRestart } = await import('../src/main/update-restart')
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    lastShownActions().onDownload()
    updaterState.listeners.get('update-downloaded')!({ version: '0.2.0' })
    lastShownActions().onInstall()
    vi.advanceTimersByTime(0)
    // a dirty tab's prompt was answered Cancel: the app stays
    cancelUpdateRestart()
    expect(install).not.toHaveBeenCalled()
    // a later ordinary quit installs nothing
    quitCompletes()
    expect(install).not.toHaveBeenCalled()
  })

  it('never installs on an ordinary quit, where nobody would see it run', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    lastShownActions().onDownload()
    updaterState.listeners.get('update-downloaded')!({ version: '0.2.0' })
    lastShownActions().onLater()
    quitCompletes()
    expect(install).not.toHaveBeenCalled()
    expect(existsSync(join(appState.dataDir, 'update-install-attempt.json'))).toBe(false)
  })

  it('brings Restart & Install back, unfocused, when a minimized download finishes', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    lastShownActions().onDownload()
    lastShownActions().onLater()
    expect(showUpdateWindow).toHaveBeenCalledTimes(1)
    updaterState.listeners.get('update-downloaded')!({ version: '0.2.0' })
    expect(showUpdateWindow).toHaveBeenCalledTimes(2)
    expect(lastShownState().phase).toBe('downloaded')
    expect(showUpdateWindow.mock.calls.at(-1)![3]).toEqual({ inactive: true })
  })

  it('leaves an open window to show the finished download itself', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    lastShownActions().onDownload()
    updaterState.listeners.get('update-downloaded')!({ version: '0.2.0' })
    expect(showUpdateWindow).toHaveBeenCalledTimes(1)
  })

  it('notes in the update record when the installer reopened the app', async () => {
    const argv = process.argv
    process.argv = [...argv, '--updated']
    try {
      const { initAutoUpdater } = await loadUpdater()
      initAutoUpdater(() => null)
    } finally {
      process.argv = argv
    }
    const record = readFileSync(join(appState.dataDir, 'update-log.txt'), 'utf8')
    expect(record).toContain('running 0.1.0 on the stable channel, reopened by the installer')
  })

  it('starts no installer on quit while nothing is downloaded', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    lastShownActions().onInstall()
    vi.advanceTimersByTime(0)
    expect(appQuit).not.toHaveBeenCalled()
    quitCompletes()
    expect(install).not.toHaveBeenCalled()
  })

  it('does not re-prompt for a version the user dismissed this session', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    const available = updaterState.listeners.get('update-available')!
    available({ version: '0.2.0' })
    expect(showUpdateWindow).toHaveBeenCalledTimes(1)
    lastShownActions().onLater()
    expect(closeUpdateWindow).toHaveBeenCalledTimes(1)

    available({ version: '0.2.0' })
    expect(showUpdateWindow).toHaveBeenCalledTimes(1)

    // a newer version prompts again
    available({ version: '0.3.0' })
    expect(showUpdateWindow).toHaveBeenCalledTimes(2)
  })

  it('swallows background check failures', async () => {
    checkForUpdates.mockImplementation(() => Promise.reject(new Error('offline')))
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    vi.advanceTimersByTime(FIRST_CHECK_DELAY_MS)
    await flushAsync()
    expect(showUpdateWindow).not.toHaveBeenCalled()
  })

  it('defaults to the stable (latest) feed channel', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    expect(updaterState.channel).toBe('latest')
    // must never allow a downgrade, despite electron-updater's channel setter
    // side effect
    expect(updaterState.allowDowngrade).toBe(false)
  })

  it('starts on the beta feed when the beta channel is passed in', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null, 'beta')
    expect(updaterState.channel).toBe('beta')
    // must never allow a downgrade, despite electron-updater's channel setter
    // side effect
    expect(updaterState.allowDowngrade).toBe(false)
  })

  it('applyUpdateChannel switches the feed and re-checks immediately', async () => {
    const { initAutoUpdater, applyUpdateChannel } = await loadUpdater()
    initAutoUpdater(() => null)
    expect(checkForUpdates).not.toHaveBeenCalled()
    applyUpdateChannel('beta')
    expect(updaterState.channel).toBe('beta')
    expect(updaterState.allowDowngrade).toBe(false)
    expect(checkForUpdates).toHaveBeenCalledTimes(1)
    applyUpdateChannel('stable')
    expect(updaterState.channel).toBe('latest')
    expect(updaterState.allowDowngrade).toBe(false)
    expect(checkForUpdates).toHaveBeenCalledTimes(2)
  })

  it('applyUpdateChannel drops a downloaded package of the previous channel', async () => {
    const { initAutoUpdater, applyUpdateChannel } = await loadUpdater()
    initAutoUpdater(() => null)
    const available = updaterState.listeners.get('update-available')!
    available({ version: '0.2.0' })
    lastShownActions().onDownload()
    updaterState.listeners.get('update-downloaded')!({ version: '0.2.0' })
    lastShownActions().onLater()

    applyUpdateChannel('beta')
    // the stale package must not install on quit or via a stale window action
    lastShownActions().onInstall()
    vi.advanceTimersByTime(0)
    expect(appQuit).not.toHaveBeenCalled()
    quitCompletes()
    expect(install).not.toHaveBeenCalled()

    // the new channel's version is offered from scratch, not swallowed
    available({ version: '0.3.0-beta.1' })
    expect(showUpdateWindow).toHaveBeenCalledTimes(2)
    expect(lastShownState().phase).toBe('available')
    expect(lastShownState().version).toBe('0.3.0-beta.1')
    lastShownActions().onDownload()
    expect(downloadUpdate).toHaveBeenCalledTimes(2)
    // a late completion of the old channel's download is ignored
    updaterState.listeners.get('update-downloaded')!({ version: '0.2.0' })
    expect(pushUpdateState).not.toHaveBeenLastCalledWith(
      expect.objectContaining({ phase: 'downloaded' }),
    )
    updaterState.listeners.get('update-downloaded')!({ version: '0.3.0-beta.1' })
    expect(pushUpdateState).toHaveBeenLastCalledWith({
      phase: 'downloaded',
      percent: 100,
      visibleInstall: false,
    })
    lastShownActions().onInstall()
    vi.advanceTimersByTime(0)
    quitCompletes()
    expect(install).toHaveBeenCalledWith(false, true)
  })

  it('applyUpdateChannel cancels an in-flight download and shields the new one from its leftovers', async () => {
    let rejectOld: (err: Error) => void = () => {}
    downloadUpdate.mockImplementationOnce(() => new Promise((_, reject) => (rejectOld = reject)))
    downloadUpdate.mockImplementation(() => new Promise(() => {}))
    const { initAutoUpdater, applyUpdateChannel } = await loadUpdater()
    initAutoUpdater(() => null)
    const available = updaterState.listeners.get('update-available')!
    available({ version: '0.2.0' })
    lastShownActions().onDownload()
    updaterState.listeners.get('download-progress')!({ percent: 37 })
    const oldToken = downloadUpdate.mock.calls[0][0]!

    applyUpdateChannel('beta')
    expect(closeUpdateWindow).toHaveBeenCalledTimes(1)
    expect(oldToken.cancelled).toBe(true)
    // progress still trickling out of the dropped request is ignored
    updaterState.listeners.get('download-progress')!({ percent: 40 })
    expect(pushUpdateState).not.toHaveBeenCalledWith({ phase: 'downloading', percent: 40 })

    available({ version: '0.3.0-beta.1' })
    expect(showUpdateWindow).toHaveBeenCalledTimes(2)
    expect(lastShownState().phase).toBe('available')
    expect(lastShownState().percent).toBe(0)
    lastShownActions().onDownload()
    expect(downloadUpdate).toHaveBeenCalledTimes(2)
    expect(downloadUpdate.mock.calls[1][0]).not.toBe(oldToken)

    // the dropped request's late rejection must not fail the new download
    rejectOld(new Error('cancelled'))
    await flushAsync()
    expect(pushUpdateState).not.toHaveBeenCalledWith({ phase: 'error' })
    updaterState.listeners.get('download-progress')!({ percent: 5 })
    expect(pushUpdateState).toHaveBeenLastCalledWith({ phase: 'downloading', percent: 5 })
  })

  it('applyUpdateChannel is a no-op before the real updater is active', async () => {
    appState.isPackaged = false
    const { initAutoUpdater, applyUpdateChannel } = await loadUpdater()
    initAutoUpdater(() => null)
    applyUpdateChannel('beta')
    expect(updaterState.channel).toBeNull()
    expect(checkForUpdates).not.toHaveBeenCalled()
  })
})

describe('an installer that did not update the app', () => {
  function previousAttempt(visible: boolean, version = '0.2.0', tries?: number): void {
    writeFileSync(
      join(appState.dataDir, 'update-install-attempt.json'),
      JSON.stringify({ version, fromVersion: CURRENT_VERSION, visible, tries }),
    )
  }

  async function downloaded(version = '0.2.0'): Promise<void> {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version })
    lastShownActions().onDownload()
    updaterState.listeners.get('update-downloaded')!({ version })
  }

  it('says so on the next launch and retries in the installer window', async () => {
    previousAttempt(false)
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    expect(lastShownState().phase).toBe('install-failed')
    expect(lastShownState().strings.installFailedDesc.length).toBeGreaterThan(0)

    lastShownActions().onDownload()
    expect(downloadUpdate).toHaveBeenCalledTimes(1)
    updaterState.listeners.get('update-downloaded')!({ version: '0.2.0' })
    expect(pushUpdateState).toHaveBeenLastCalledWith({
      phase: 'downloaded',
      percent: 100,
      visibleInstall: false,
    })
    lastShownActions().onInstall()
    vi.advanceTimersByTime(0)
    quitCompletes()
    // not silent: the installer shows its own window, prompts included
    expect(install).toHaveBeenCalledWith(false, true)
    const recorded = JSON.parse(
      readFileSync(join(appState.dataDir, 'update-install-attempt.json'), 'utf8'),
    )
    // the second start for this version: one more failure goes to the download page
    expect(recorded).toMatchObject({ visible: true, tries: 2 })
  })

  it('gives a failed installer window one more try', async () => {
    previousAttempt(true, '0.2.0', 1)
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    expect(lastShownState().phase).toBe('install-failed')
  })

  it('offers a newer release the same way', async () => {
    previousAttempt(false, '0.2.0')
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version: '0.3.0' })
    expect(lastShownState().phase).toBe('install-failed')
  })

  it('does not retry silently on an ordinary quit', async () => {
    previousAttempt(false)
    await downloaded()
    lastShownActions().onLater()
    quitCompletes()
    expect(install).not.toHaveBeenCalled()
    // the record stays, so the next launch still knows
    expect(existsSync(join(appState.dataDir, 'update-install-attempt.json'))).toBe(true)
  })

  it('points at the download page once the installer window failed too', async () => {
    previousAttempt(true, '0.2.0', 2)
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    expect(lastShownState().phase).toBe('manual')
    lastShownActions().onOpenDownload()
    expect(openExternal).toHaveBeenCalledWith(PRODUCT_SITE_URL)
  })

  it('forgets an attempt that did update the app', async () => {
    previousAttempt(false, '0.2.0')
    appState.version = '0.2.0'
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    expect(existsSync(join(appState.dataDir, 'update-install-attempt.json'))).toBe(false)
    updaterState.listeners.get('update-available')!({ version: '0.3.0' })
    expect(lastShownState().phase).toBe('available')
  })

  it('forgets an attempt from a version the app no longer runs', async () => {
    writeFileSync(
      join(appState.dataDir, 'update-install-attempt.json'),
      JSON.stringify({ version: '0.0.9', fromVersion: '0.0.8', visible: false }),
    )
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    expect(existsSync(join(appState.dataDir, 'update-install-attempt.json'))).toBe(false)
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    expect(lastShownState().phase).toBe('available')
  })

  it('ignores a record it cannot read', async () => {
    writeFileSync(join(appState.dataDir, 'update-install-attempt.json'), '{not json')
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    expect(lastShownState().phase).toBe('available')
  })
})

describe('an install folder only an administrator can write', () => {
  beforeEach(() => {
    installDir.writable = false
  })

  it('restarts into the installer window, where the administrator prompt belongs', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    expect(lastShownState().phase).toBe('available')
    lastShownActions().onDownload()
    updaterState.listeners.get('update-downloaded')!({ version: '0.2.0' })
    expect(pushUpdateState).toHaveBeenLastCalledWith({
      phase: 'downloaded',
      percent: 100,
      visibleInstall: true,
    })
    lastShownActions().onInstall()
    vi.advanceTimersByTime(0)
    quitCompletes()
    expect(install).toHaveBeenCalledWith(false, true)
  })

  it('reopens a downloaded update with the installer-window wording', async () => {
    const { initAutoUpdater, checkForUpdatesNow } = await loadUpdater()
    initAutoUpdater(() => null)
    const available = updaterState.listeners.get('update-available')!
    available({ version: '0.2.0' })
    lastShownActions().onDownload()
    updaterState.listeners.get('update-downloaded')!({ version: '0.2.0' })
    lastShownActions().onLater()
    checkForUpdates.mockImplementation(() => {
      available({ version: '0.2.0' })
      return Promise.resolve({ isUpdateAvailable: true } as never)
    })
    await checkForUpdatesNow()
    expect(lastShownState().phase).toBe('downloaded')
    expect(lastShownState().visibleInstall).toBe(true)
  })
})

describe('manual download fallback', () => {
  async function failTwiceIntoManual(info: {
    version: string
    files?: { url: string }[]
  }): Promise<UpdateActions> {
    downloadUpdate.mockImplementation(() => Promise.reject(new Error('team id changed')))
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!(info)
    const actions = lastShownActions()
    actions.onDownload()
    await flushAsync()
    expect(pushUpdateState).toHaveBeenCalledWith({ phase: 'error' })
    actions.onDownload()
    await flushAsync()
    expect(pushUpdateState).toHaveBeenCalledWith({ phase: 'manual' })
    return actions
  }

  it('opens the product site', async () => {
    const actions = await failTwiceIntoManual({ version: '0.2.0' })
    actions.onOpenDownload()
    expect(openExternal).toHaveBeenCalledTimes(1)
    expect(openExternal).toHaveBeenCalledWith(PRODUCT_SITE_URL)
    expect(PRODUCT_SITE_URL).toBe('https://hanpan.tenai.kr/')
  })

  it('opens the GitHub release page on Linux, which the site offers no file for', async () => {
    platformSpy?.restore()
    setPlatform('linux')
    vi.stubEnv('APPIMAGE', '/opt/Hanpan.AppImage')
    const actions = await failTwiceIntoManual({ version: '0.2.0' })
    actions.onOpenDownload()
    expect(openExternal).toHaveBeenCalledWith(GITHUB_LATEST_RELEASE_URL)
    vi.unstubAllEnvs()
  })

  it('opens the notes of the version on GitHub, not the download page', async () => {
    const actions = await failTwiceIntoManual({ version: '0.2.0' })
    actions.onOpenNotes()
    expect(openExternal).toHaveBeenCalledTimes(1)
    expect(openExternal).toHaveBeenCalledWith(githubReleaseTagUrl('0.2.0'))
  })

  it('never follows a download URL supplied by the update metadata', async () => {
    const actions = await failTwiceIntoManual({
      version: '0.2.0',
      files: [
        { url: 'https://attacker.example/Hanpan-Setup-0.2.0.exe' },
        { url: 'Hanpan-Setup-0.2.0.exe' },
      ],
    })
    actions.onOpenDownload()
    expect(openExternal).toHaveBeenCalledWith(PRODUCT_SITE_URL)
  })

  it('opens the release page of a pre-release, which the site never offers', async () => {
    const actions = await failTwiceIntoManual({ version: '0.3.0-beta.1' })
    actions.onOpenDownload()
    expect(openExternal).toHaveBeenCalledWith(githubReleaseTagUrl('0.3.0-beta.1'))
    expect(githubReleaseTagUrl('0.3.0-beta.1')).toBe(
      'https://github.com/tenai-co/hanpan/releases/tag/v0.3.0-beta.1',
    )
  })
})

describe('macOS: no self-update for an ad hoc signed app', () => {
  beforeEach(() => {
    platformSpy?.restore()
    setPlatform('darwin')
  })

  it('still checks the feed, but never installs on quit', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    expect(updaterState.autoDownload).toBe(false)
    expect(updaterState.autoInstallOnAppQuit).toBe(false)
    vi.advanceTimersByTime(FIRST_CHECK_DELAY_MS)
    expect(checkForUpdates).toHaveBeenCalledTimes(1)
    quitCompletes()
    expect(install).not.toHaveBeenCalled()
  })

  it('opens a found update straight in the manual phase, with the Mac wording', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    const state = lastShownState()
    expect(state.phase).toBe('manual')
    expect(state.version).toBe('0.2.0')
    expect(state.strings.manualDesc).toContain('Mac')
  })

  it('sends the user to the release page instead of downloading', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version: '0.3.0-beta.1' })
    const actions = lastShownActions()
    actions.onOpenDownload()
    // Settings → About re-opens the window through onDownload
    actions.onDownload()
    expect(downloadUpdate).not.toHaveBeenCalled()
    expect(pushUpdateState).not.toHaveBeenCalledWith({ phase: 'downloading', percent: 0 })
    expect(openExternal).toHaveBeenCalledTimes(2)
    expect(openExternal).toHaveBeenNthCalledWith(1, githubReleaseTagUrl('0.3.0-beta.1'))
    expect(openExternal).toHaveBeenNthCalledWith(2, githubReleaseTagUrl('0.3.0-beta.1'))
  })

  it('keeps the manual phase when a periodic recheck finds the same version', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    expect(showUpdateWindow.mock.calls.every((call) => call[1].phase === 'manual')).toBe(true)
  })
})

describe('the update files on the product site', () => {
  const STABLE_ONLY: FakeFeed = {
    files: { 'latest.yml': { version: '0.2.0' }, 'beta.yml': { version: '0.2.0' } },
  }
  const BETA_AHEAD: FakeFeed = {
    files: { 'latest.yml': { version: '0.2.0' }, 'beta.yml': { version: '0.3.0-beta.1' } },
  }

  async function firstCheck(feed: FakeFeed, channel?: 'stable' | 'beta'): Promise<string[]> {
    const requested = checkAgainstFeed(feed)
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null, channel)
    vi.advanceTimersByTime(FIRST_CHECK_DELAY_MS)
    await flushAsync()
    return requested
  }

  it('offers the stable version with a single request for latest.yml', async () => {
    expect(await firstCheck(STABLE_ONLY)).toEqual(['/updates/latest.yml'])
    expect(showUpdateWindow).toHaveBeenCalledTimes(1)
    expect(lastShownState().phase).toBe('available')
    expect(lastShownState().version).toBe('0.2.0')
    expect(showMessageBox).not.toHaveBeenCalled()
  })

  it('keeps a pre-release away from the stable channel', async () => {
    await firstCheck(BETA_AHEAD)
    expect(showUpdateWindow).toHaveBeenCalledTimes(1)
    expect(lastShownState().version).toBe('0.2.0')
  })

  it('offers a pre-release on the beta channel, from beta.yml', async () => {
    expect(await firstCheck(BETA_AHEAD, 'beta')).toEqual(['/updates/beta.yml'])
    expect(showUpdateWindow).toHaveBeenCalledTimes(1)
    expect(lastShownState().version).toBe('0.3.0-beta.1')
  })

  it('still follows full releases on the beta channel', async () => {
    await firstCheck(STABLE_ONLY, 'beta')
    expect(lastShownState().version).toBe('0.2.0')
  })

  it('drives the download phases for a version found in the feed', async () => {
    await firstCheck(STABLE_ONLY)
    lastShownActions().onDownload()
    expect(pushUpdateState).toHaveBeenLastCalledWith({ phase: 'downloading', percent: 0 })
    updaterState.listeners.get('download-progress')!({ percent: 64 })
    expect(pushUpdateState).toHaveBeenLastCalledWith({ phase: 'downloading', percent: 64 })
    updaterState.listeners.get('update-downloaded')!({ version: '0.2.0' })
    expect(pushUpdateState).toHaveBeenLastCalledWith({
      phase: 'downloaded',
      percent: 100,
      visibleInstall: false,
    })
    lastShownActions().onInstall()
    vi.advanceTimersByTime(0)
    quitCompletes()
    expect(install).toHaveBeenCalledWith(false, true)
  })

  it('shows the notes of every skipped version, never those already installed', async () => {
    await firstCheck({
      files: {
        'latest.yml': {
          version: '0.3.0',
          notes: [
            {
              version: '0.3.0',
              note: '<p>새 기능</p><ul><li><strong>하나</strong></li><li>둘</li></ul><script>alert(1)</script>',
            },
            { version: '0.2.0', note: '<p>건너뛴 버전</p>' },
            { version: CURRENT_VERSION, note: '<p>이미 쓰는 버전</p>' },
          ],
        },
      },
    })
    expect(lastShownState().releaseNotes).toEqual({
      sections: [
        {
          version: '0.3.0',
          blocks: [
            { kind: 'paragraph', runs: [{ text: '새 기능' }] },
            {
              kind: 'list',
              ordered: false,
              items: [[{ text: '하나', strong: true }], [{ text: '둘' }]],
            },
          ],
        },
        {
          version: '0.2.0',
          blocks: [{ kind: 'paragraph', runs: [{ text: '건너뛴 버전' }] }],
        },
      ],
      truncated: false,
    })
  })

  it('filters the notes of a periodic recheck the same way', async () => {
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    const available = updaterState.listeners.get('update-available')!
    available({ version: '0.2.0' })
    updateWindow.open = false
    available({
      version: '0.2.0',
      releaseNotes: [
        { version: '0.2.0', note: '<p>new</p>' },
        { version: CURRENT_VERSION, note: '<p>old</p>' },
      ],
    })
    expect(lastShownState().releaseNotes?.sections.map((s) => s.version)).toEqual(['0.2.0'])
  })

  it('shows no notes when the feed carries none', async () => {
    await firstCheck(STABLE_ONLY)
    expect(lastShownState().releaseNotes).toBeNull()
  })
})

/**
 * spec 4.13: a missing release or a failed check is passed over quietly and
 * never gets in the way of using the app. Each case names what the update
 * feed did and what a user who asked for the check is told: "you're up to
 * date" only when a feed said so, "couldn't check" for everything else. The
 * site always has a file for every channel, so a missing one is a fault.
 */
describe('quiet failure', () => {
  const cases: {
    name: string
    arrange: () => void
    manualAnswer: 'up-to-date' | 'could-not-check'
  }[] = [
    {
      name: 'the site has no file for this channel',
      arrange: () => checkAgainstFeed(NO_FEED),
      manualAnswer: 'could-not-check',
    },
    {
      name: 'the feed names the installed version',
      arrange: () => checkAgainstFeed({ files: { 'latest.yml': { version: CURRENT_VERSION } } }),
      manualAnswer: 'up-to-date',
    },
    {
      name: 'there is no network',
      arrange: checkOffline,
      manualAnswer: 'could-not-check',
    },
    {
      name: 'the site answers with a server error',
      arrange: () => checkAgainstFeed({ ...NO_FEED, answers: 'server-error' }),
      manualAnswer: 'could-not-check',
    },
    {
      // e.g. a captive portal's page
      name: 'an HTML page answers instead of the feed',
      arrange: () => checkAgainstFeed({ ...NO_FEED, answers: 'not-a-feed' }),
      manualAnswer: 'could-not-check',
    },
  ]

  beforeEach(() => {
    platformSpy?.restore()
    setPlatform('win32')
  })

  for (const { name, arrange, manualAnswer } of cases) {
    it(`background check shows nothing when ${name}`, async () => {
      arrange()
      const { initAutoUpdater } = await loadUpdater()
      initAutoUpdater(() => null)
      vi.advanceTimersByTime(FIRST_CHECK_DELAY_MS)
      await flushAsync()

      expect(checkForUpdates).toHaveBeenCalledTimes(1)
      expect(showMessageBox).not.toHaveBeenCalled()
      expect(showUpdateWindow).not.toHaveBeenCalled()
      expect(pushUpdateState).not.toHaveBeenCalled()
      expect(openExternal).not.toHaveBeenCalled()

      // the app goes on, and so does checking: a release published later is
      // picked up by the next periodic check
      checkAgainstFeed({ files: { 'latest.yml': { version: '0.2.0' } } })
      vi.advanceTimersByTime(RECHECK_INTERVAL_MS)
      await flushAsync()
      expect(showUpdateWindow).toHaveBeenCalledTimes(1)
      expect(lastShownState().version).toBe('0.2.0')
      expect(showMessageBox).not.toHaveBeenCalled()
    })

    it(`a requested check answers "${manualAnswer}" when ${name}`, async () => {
      arrange()
      const { initAutoUpdater, checkForUpdatesNow } = await loadUpdater()
      initAutoUpdater(() => null)

      await expect(checkForUpdatesNow()).resolves.toBeUndefined()

      expect(showUpdateWindow).not.toHaveBeenCalled()
      expect(showMessageBox).toHaveBeenCalledTimes(1)
      const opts = showMessageBox.mock.calls[0][0] as { type: string; message: string }
      if (manualAnswer === 'up-to-date') {
        expect(opts.type).toBe('info')
        expect(opts.message).toContain(CURRENT_VERSION)
      } else {
        expect(opts.type).toBe('warning')
        expect(opts.message).not.toContain(CURRENT_VERSION)
      }
      // never an error box, and nothing that has to be answered to keep working
      expect(opts.type).not.toBe('error')
      expect(openExternal).not.toHaveBeenCalled()
    })
  }
})

describe('initAutoUpdater (fake update preview)', () => {
  it('runs a simulated download to completion in unpacked runs', async () => {
    appState.isPackaged = false
    process.env.GENOFFICE_FAKE_UPDATE = '9.9.9'
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)

    // the fake flow never touches the real updater
    expect(updaterState.listeners.size).toBe(0)

    vi.advanceTimersByTime(1500)
    expect(showUpdateWindow).toHaveBeenCalledTimes(1)
    expect(lastShownState().version).toBe('9.9.9')
    // two canned sections so the skipped-versions layout is visible
    expect(lastShownState().releaseNotes?.sections).toHaveLength(2)

    lastShownActions().onDownload()
    expect(pushUpdateState).toHaveBeenCalledWith({ phase: 'downloading', percent: 0 })
    vi.advanceTimersByTime(3000)
    expect(pushUpdateState).toHaveBeenCalledWith({ phase: 'downloaded', percent: 100 })
    expect(checkForUpdates).not.toHaveBeenCalled()
    expect(downloadUpdate).not.toHaveBeenCalled()
  })

  it('closes the window on later and install without touching electron-updater', async () => {
    appState.isPackaged = false
    process.env.GENOFFICE_FAKE_UPDATE = '9.9.9'
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    vi.advanceTimersByTime(1500)

    lastShownActions().onLater()
    expect(closeUpdateWindow).toHaveBeenCalledTimes(1)
    lastShownActions().onInstall()
    expect(closeUpdateWindow).toHaveBeenCalledTimes(2)
    expect(quitAndInstall).not.toHaveBeenCalled()
  })
})

describe('checkForUpdatesNow (r148 manual check)', () => {
  function lastDialogOpts(): { type: string; message: string; buttons: string[] } {
    return showMessageBox.mock.calls.at(-1)![0] as never
  }

  it('points installs without a self-update mechanism at the download page', async () => {
    appState.isPackaged = false
    const { initAutoUpdater, checkForUpdatesNow } = await loadUpdater()
    initAutoUpdater(() => null)
    showMessageBox.mockImplementation(() => Promise.resolve({ response: 1 }))

    await checkForUpdatesNow()

    expect(showMessageBox).toHaveBeenCalledTimes(1)
    expect(lastDialogOpts().buttons.length).toBe(2)
    expect(openExternal).toHaveBeenCalledWith(PRODUCT_SITE_URL)
    expect(checkForUpdates).not.toHaveBeenCalled()
  })

  it("shows you're-up-to-date (with the current version) when nothing newer exists", async () => {
    const { initAutoUpdater, checkForUpdatesNow } = await loadUpdater()
    initAutoUpdater(() => null)
    checkForUpdates.mockImplementation(() => Promise.resolve({ isUpdateAvailable: false } as never))

    await checkForUpdatesNow()

    expect(showMessageBox).toHaveBeenCalledTimes(1)
    expect(lastDialogOpts().type).toBe('info')
    expect(lastDialogOpts().message).toContain('0.1.0')
    expect(showUpdateWindow).not.toHaveBeenCalled()
  })

  it('titles the result with the product name in every UI language (0.17 review v2 shell #33)', async () => {
    const { LANGS, getUiLang, productName, setUiLang } = await import('@genoffice/i18n')
    const { initAutoUpdater, checkForUpdatesNow } = await loadUpdater()
    initAutoUpdater(() => null)
    checkForUpdates.mockImplementation(() => Promise.resolve({ isUpdateAvailable: false } as never))
    const before = getUiLang()
    try {
      for (const lang of LANGS) {
        setUiLang(lang)
        await checkForUpdatesNow()
        const title = (showMessageBox.mock.calls.at(-1)![0] as { title: string }).title
        expect(title, lang).toContain(productName(lang))
      }
    } finally {
      setUiLang(before)
    }
  })

  it('does not report up-to-date when the updater skips the check', async () => {
    const { initAutoUpdater, checkForUpdatesNow } = await loadUpdater()
    initAutoUpdater(() => null)
    checkForUpdates.mockImplementation(() => Promise.resolve(null))
    await checkForUpdatesNow()
    expect(lastDialogOpts().type).toBe('warning')
    expect(showUpdateWindow).not.toHaveBeenCalled()
    expect(downloadUpdate).not.toHaveBeenCalled()
  })

  it('ignores duplicate clicks while checking and allows a retry afterwards', async () => {
    const { initAutoUpdater, checkForUpdatesNow } = await loadUpdater()
    initAutoUpdater(() => null)
    let resolveCheck!: (value: null) => void
    checkForUpdates.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveCheck = resolve
        }),
    )
    const pending = checkForUpdatesNow()
    await checkForUpdatesNow()
    expect(checkForUpdates).toHaveBeenCalledTimes(1)
    expect(showMessageBox).not.toHaveBeenCalled()
    resolveCheck(null)
    await pending
    await checkForUpdatesNow()
    expect(checkForUpdates).toHaveBeenCalledTimes(2)
    expect(downloadUpdate).not.toHaveBeenCalled()
  })

  it('re-offers a version the user dismissed with "later" this session', async () => {
    const { initAutoUpdater, checkForUpdatesNow } = await loadUpdater()
    initAutoUpdater(() => null)
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    expect(showUpdateWindow).toHaveBeenCalledTimes(1)
    lastShownActions().onLater()
    // background recheck stays quiet for the dismissed version…
    updaterState.listeners.get('update-available')!({ version: '0.2.0' })
    expect(showUpdateWindow).toHaveBeenCalledTimes(1)
    // …but an explicit user check offers it again, with no extra dialog
    checkForUpdates.mockImplementation(() => {
      updaterState.listeners.get('update-available')!({ version: '0.2.0' })
      return Promise.resolve({ isUpdateAvailable: true } as never)
    })

    await checkForUpdatesNow()

    expect(showUpdateWindow).toHaveBeenCalledTimes(2)
    expect(showMessageBox).not.toHaveBeenCalled()
  })

  it('resumes a downloaded update at Restart & Install instead of re-offering the download', async () => {
    const { initAutoUpdater, checkForUpdatesNow } = await loadUpdater()
    initAutoUpdater(() => null)
    const available = updaterState.listeners.get('update-available')!
    available({ version: '0.2.0' })
    lastShownActions().onDownload()
    updaterState.listeners.get('update-downloaded')!({ version: '0.2.0' })
    lastShownActions().onLater()
    checkForUpdates.mockImplementation(() => {
      available({ version: '0.2.0' })
      return Promise.resolve({ isUpdateAvailable: true } as never)
    })

    await checkForUpdatesNow()

    expect(showUpdateWindow).toHaveBeenCalledTimes(2)
    expect(lastShownState().phase).toBe('downloaded')
    expect(lastShownState().percent).toBe(100)
    lastShownActions().onDownload()
    expect(downloadUpdate).toHaveBeenCalledTimes(1)
  })

  it('resumes an in-flight download with its progress and does not start a second one', async () => {
    downloadUpdate.mockImplementation(() => new Promise(() => {}))
    const { initAutoUpdater, checkForUpdatesNow } = await loadUpdater()
    initAutoUpdater(() => null)
    const available = updaterState.listeners.get('update-available')!
    available({ version: '0.2.0' })
    lastShownActions().onDownload()
    updaterState.listeners.get('download-progress')!({ percent: 37 })
    lastShownActions().onLater()
    checkForUpdates.mockImplementation(() => {
      available({ version: '0.2.0' })
      return Promise.resolve({ isUpdateAvailable: true } as never)
    })

    await checkForUpdatesNow()

    expect(lastShownState().phase).toBe('downloading')
    expect(lastShownState().percent).toBe(37)
    lastShownActions().onDownload()
    expect(downloadUpdate).toHaveBeenCalledTimes(1)
  })

  it('leaves a newer version alone while the previous one is downloading or downloaded', async () => {
    downloadUpdate.mockImplementation(() => new Promise(() => {}))
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    const available = updaterState.listeners.get('update-available')!
    available({ version: '0.2.0' })
    lastShownActions().onDownload()
    available({ version: '0.3.0' })
    expect(showUpdateWindow).toHaveBeenCalledTimes(1)
    updaterState.listeners.get('update-downloaded')!({ version: '0.2.0' })
    available({ version: '0.3.0' })
    expect(showUpdateWindow).toHaveBeenCalledTimes(1)
    lastShownActions().onDownload()
    expect(downloadUpdate).toHaveBeenCalledTimes(1)
  })

  it('brings back the in-progress flow when a manual check finds a newer version mid-download', async () => {
    downloadUpdate.mockImplementation(() => new Promise(() => {}))
    const { initAutoUpdater, checkForUpdatesNow } = await loadUpdater()
    initAutoUpdater(() => null)
    const available = updaterState.listeners.get('update-available')!
    available({ version: '0.2.0' })
    lastShownActions().onDownload()
    updaterState.listeners.get('download-progress')!({ percent: 58 })
    lastShownActions().onLater()
    // background recheck with a newer version stays quiet…
    available({ version: '0.3.0' })
    expect(showUpdateWindow).toHaveBeenCalledTimes(1)
    // …an explicit check re-opens the download that is already running
    checkForUpdates.mockImplementation(() => {
      available({ version: '0.3.0' })
      return Promise.resolve({ isUpdateAvailable: true } as never)
    })

    await checkForUpdatesNow()

    expect(showUpdateWindow).toHaveBeenCalledTimes(2)
    expect(lastShownState().version).toBe('0.2.0')
    expect(lastShownState().phase).toBe('downloading')
    expect(lastShownState().percent).toBe(58)
    expect(showMessageBox).not.toHaveBeenCalled()
  })

  it('offers a newer version from scratch after the previous download failed', async () => {
    downloadUpdate.mockImplementation(() => Promise.reject(new Error('offline')))
    const { initAutoUpdater } = await loadUpdater()
    initAutoUpdater(() => null)
    const available = updaterState.listeners.get('update-available')!
    available({ version: '0.2.0' })
    lastShownActions().onDownload()
    await flushAsync()
    expect(pushUpdateState).toHaveBeenCalledWith({ phase: 'error' })
    available({ version: '0.3.0' })
    expect(showUpdateWindow).toHaveBeenCalledTimes(2)
    expect(lastShownState().version).toBe('0.3.0')
    expect(lastShownState().phase).toBe('available')
    expect(lastShownState().percent).toBe(0)
  })

  it('shows the failure dialog when the check itself fails', async () => {
    const { initAutoUpdater, checkForUpdatesNow } = await loadUpdater()
    initAutoUpdater(() => null)
    checkForUpdates.mockImplementation(() => Promise.reject(new Error('offline')))

    await checkForUpdatesNow()

    expect(showMessageBox).toHaveBeenCalledTimes(1)
    expect(lastDialogOpts().type).toBe('warning')
    expect(showUpdateWindow).not.toHaveBeenCalled()
  })

  it('re-shows the simulated update window in GENOFFICE_FAKE_UPDATE runs', async () => {
    appState.isPackaged = false
    process.env.GENOFFICE_FAKE_UPDATE = '9.9.9'
    const { initAutoUpdater, checkForUpdatesNow } = await loadUpdater()
    initAutoUpdater(() => null)

    await checkForUpdatesNow()

    expect(showUpdateWindow).toHaveBeenCalledTimes(1)
    expect(lastShownState().version).toBe('9.9.9')
    expect(showMessageBox).not.toHaveBeenCalled()
  })
})
