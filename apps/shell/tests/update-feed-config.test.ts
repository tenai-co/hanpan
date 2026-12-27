import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { NsisUpdater } from 'electron-updater/out/NsisUpdater'
import { GenericProvider } from 'electron-updater/out/providers/GenericProvider'
import { PRODUCT_UPDATE_FEED_URL } from '@genoffice/i18n'

/**
 * What the update feed is configured to be, as opposed to how the updater
 * behaves on it (updater.test.ts): the installer is built unsigned and must
 * still be able to update itself from the product's own site, and
 * nothing of the upstream vendor's update service is left in the updater.
 */

const require = createRequire(import.meta.url)
const SHELL = join(dirname(fileURLToPath(import.meta.url)), '..')
const ROOT = join(SHELL, '../..')

/** The packaging config as a build host with this environment would load it
 * (same approach as product-identity.test.ts). */
function loadBuilderConfig(env: Record<string, string> = {}) {
  const configModule = { exports: {} as ReturnType<typeof require> }
  runInNewContext(readFileSync(join(SHELL, 'electron-builder.cjs'), 'utf8'), {
    module: configModule,
    __dirname: SHELL,
    process: { platform: 'win32', arch: 'x64', env: { ...env } },
    require: (id: string) =>
      id === 'node:fs' ? { ...require(id), existsSync: () => true } : require(id),
  })
  return configModule.exports
}

describe('unsigned Windows builds can update', () => {
  /**
   * electron-updater 6.8.9, NsisUpdater.verifySignature: the downloaded
   * installer's Authenticode signature is compared against `publisherName`
   * from the installed app's app-update.yml — and only when that key exists.
   * This runs the dependency's own method on the two shapes of that file.
   */
  const verifySignature = (appUpdateYml: Record<string, unknown>) => {
    const verify = vi.fn(() => Promise.resolve<string | null>('not signed by the publisher'))
    const outcome = (
      NsisUpdater.prototype as unknown as {
        verifySignature(this: unknown, file: string): Promise<string | null>
      }
    ).verifySignature.call(
      {
        configOnDisk: { value: Promise.resolve(appUpdateYml) },
        _verifyUpdateCodeSignature: verify,
      },
      'C:\\cache\\pending\\IeumOffice-Setup-0.2.0.exe',
    )
    return { outcome, verify }
  }

  it('skips the signature check when app-update.yml names no publisher', async () => {
    const { outcome, verify } = verifySignature({
      provider: 'generic',
      url: PRODUCT_UPDATE_FEED_URL,
      updaterCacheDirName: 'ieumoffice-updater',
    })
    // null is "nothing wrong": NsisUpdater goes on to install the download
    await expect(outcome).resolves.toBeNull()
    expect(verify).not.toHaveBeenCalled()
  })

  it('would enforce it as soon as a publisher is baked in', async () => {
    const { outcome, verify } = verifySignature({
      provider: 'generic',
      url: PRODUCT_UPDATE_FEED_URL,
      publisherName: ['Some Publisher'],
    })
    await expect(outcome).resolves.toBe('not signed by the publisher')
    expect(verify).toHaveBeenCalledWith(['Some Publisher'], expect.any(String))
  })

  it('the packaging config bakes in no publisher and configures no signing', () => {
    // electron-builder 26 writes app-update.yml from publish[0] and adds
    // publisherName only from a signing certificate it was configured with
    // (app-builder-lib PublishManager.getAppUpdatePublishConfiguration)
    const config = loadBuilderConfig()
    // channel: a pre-release build would otherwise write beta.yml, which the
    // release workflows do not look for
    expect(config.publish).toEqual([
      { provider: 'generic', url: PRODUCT_UPDATE_FEED_URL, channel: 'latest' },
    ])
    expect(PRODUCT_UPDATE_FEED_URL).toBe('https://hanpan.tenai.kr/updates/')
    expect(config.win.signtoolOptions).toBeUndefined()
    expect(config.win.azureSignOptions).toBeUndefined()
    expect(config.win.verifyUpdateCodeSignature).not.toBe(true)
    // the vendor's feed variable no longer selects anything
    expect(
      loadBuilderConfig({ GENOFFICE_UPDATE_URL: 'https://updates.example.test/x' }).publish,
    ).toEqual(config.publish)
  })
})

describe('the update files in this repository', () => {
  let close: (() => void) | null = null
  afterEach(() => close?.())

  /** serves site/ the way hanpan.tenai.kr does */
  async function serveSite(): Promise<string> {
    const server = createServer((req, res) => {
      try {
        res.end(readFileSync(join(ROOT, 'site', new URL(req.url!, 'http://site').pathname)))
      } catch {
        res.writeHead(404).end()
      }
    })
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    close = () => server.close()
    return `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  }

  // the updater's own file per channel and platform
  it.each([
    ['latest', 'win32', '.exe'],
    ['beta', 'win32', '.exe'],
    ['latest', 'darwin', '.dmg'],
    ['beta', 'darwin', '.dmg'],
    ['latest', 'linux', '.AppImage'],
    ['beta', 'linux', '.AppImage'],
  ])(
    'electron-updater reads %s on %s and finds the file at /dl/',
    async (channel, platform, ext) => {
      const site = await serveSite()
      const provider = new GenericProvider(
        { provider: 'generic', url: `${site}/updates/` },
        { channel, isAddNoCacheQuery: true } as never,
        {
          isUseMultipleRangeRequest: false,
          platform,
          executor: {
            request: async (options: { path: string }) => {
              const answer = await fetch(site + options.path)
              if (!answer.ok) throw new Error(`HTTP ${answer.status} ${options.path}`)
              return answer.text()
            },
          },
        } as never,
      )
      const info = await provider.getLatestVersion()
      expect(info.version).toMatch(/^\d+\.\d+\.\d+/)
      const urls = provider.resolveFiles(info).map((file) => file.url.href)
      expect(urls.length).toBeGreaterThan(0)
      for (const url of urls) expect(url.startsWith(`${site}/dl/${info.version}/`), url).toBe(true)
      expect(urls.some((url) => url.endsWith(ext))).toBe(true)
      const notes = info.releaseNotes as { version: string }[]
      expect(notes[0]!.version).toBe(info.version)
    },
  )
})

describe('macOS builds carry no Apple Developer ID', () => {
  it('signs ad hoc, notarizes nothing and keeps hardened runtime off', () => {
    // ad hoc ('-'), not null: Apple Silicon refuses to run an unsigned binary,
    // and without the setting electron-builder would pick a keychain identity
    const config = loadBuilderConfig({
      APPLE_ID: 'someone@example.test',
      CSC_NAME: 'Developer ID Application: Someone',
    })
    expect(config.mac.identity).toBe('-')
    expect(config.mac.notarize).toBe(false)
    // signed ad hoc, library validation would reject the Electron frameworks
    expect(config.mac.hardenedRuntime).toBe(false)
    expect(config.dmg.sign).toBe(false)
  })

  it('still ships the zip and its feed beside the dmg, arm64 only', () => {
    // the zip is what electron-builder writes latest-mac.yml from; the updater
    // reads that file to tell a Mac install a new version is out
    const config = loadBuilderConfig()
    expect(config.mac.target).toEqual([
      { target: 'dmg', arch: ['arm64'] },
      { target: 'zip', arch: ['arm64'] },
    ])
  })

  it('adds the Intel package when the release build asks for it, each dmg named by CPU', () => {
    // decision 0065: the Mac runner sets GENOFFICE_MAC_X64=1 for a release
    const config = loadBuilderConfig({ GENOFFICE_MAC_X64: '1' })
    expect(config.mac.target).toEqual([
      { target: 'dmg', arch: ['arm64', 'x64'] },
      { target: 'zip', arch: ['arm64', 'x64'] },
    ])
    // the arm64 dmg keeps its old name; the x64 one is not left without a label
    expect(config.dmg.artifactName).toBe('${productName}-${version}-${arch}.${ext}')
    expect(config.mac.identity).toBe('-')
  })
})

describe('no trace of the upstream update service', () => {
  const sources = [
    'apps/shell/src/main/updater.ts',
    'apps/shell/src/main/update-window.ts',
    'apps/shell/src/main/update-resume.ts',
    'apps/shell/src/shared/update-api.ts',
    'apps/shell/src/preload/update.ts',
    'apps/shell/src/renderer/src/update.ts',
    'apps/shell/src/renderer/update.html',
  ]

  it.each(sources)('%s names no vendor feed, CDN or URL', (file) => {
    const text = readFileSync(join(ROOT, file), 'utf8')
    expect(text).not.toMatch(/azure/i)
    expect(text).not.toContain('GENOFFICE_UPDATE_URL')
    // no literal address at all: every link comes from the shared constants
    expect(text).not.toMatch(/https?:\/\//)
  })

  it('the updater takes its download links from the shared constants', () => {
    const text = readFileSync(join(ROOT, 'apps/shell/src/main/updater.ts'), 'utf8')
    expect(text).toContain('PRODUCT_SITE_URL')
    expect(text).toContain('githubReleaseTagUrl')
    // and no longer derives one from the feed file on disk
    expect(text).not.toContain("from 'node:fs'")
  })
})
