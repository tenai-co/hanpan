import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { describe, expect, it, vi } from 'vitest'
import { parseDn } from 'builder-util-runtime'
import { NsisUpdater } from 'electron-updater/out/NsisUpdater'

/**
 * The Windows release is signed with Microsoft Azure Artifact Signing when the
 * build sets HANPAN_AZURE_SIGN=1 (decision 0104), and only then. These tests
 * load electron-builder.cjs as a build host with that environment would, and
 * run the dependencies' own code on the result where it decides what is
 * signed and which publisher future updates must carry.
 */

const require = createRequire(import.meta.url)
// app-builder-lib's modules import each other in a cycle that only resolves
// when its index loads first
const { WinPackager } = require('app-builder-lib') as typeof import('app-builder-lib')
const { WindowsSignAzureManager } =
  require('app-builder-lib/out/codeSign/windowsSignAzureManager') as typeof import('app-builder-lib/out/codeSign/windowsSignAzureManager')
const SHELL = join(dirname(fileURLToPath(import.meta.url)), '..')

const PUBLISHER = 'TEN AI Co., Ltd.'
const FAKE_ENV = {
  HANPAN_AZURE_SIGN: '1',
  AZURE_SIGNING_ENDPOINT: 'https://eus.codesigning.azure.net/',
  AZURE_TENANT_ID: '00000000-0000-0000-0000-00000000aaaa',
  AZURE_CLIENT_ID: '00000000-0000-0000-0000-00000000bbbb',
}

function loadBuilderConfig(
  env: Record<string, string> = {},
  childProcess?: Partial<typeof import('node:child_process')>,
) {
  const configModule = { exports: {} as ReturnType<typeof require> }
  runInNewContext(readFileSync(join(SHELL, 'electron-builder.cjs'), 'utf8'), {
    module: configModule,
    __dirname: SHELL,
    process: { platform: 'win32', arch: 'x64', env: { ...env } },
    require: (id: string) => {
      if (id === 'node:fs') return { ...require(id), existsSync: () => true }
      if (id === 'node:child_process' && childProcess) return { ...require(id), ...childProcess }
      return require(id)
    },
  })
  return configModule.exports
}

/** Runs the signed build's beforePack with `az account show` answering
 * `account` (or failing when it is an Error); returns the rejection. */
async function beforePackWithAzLogin(account: unknown, env: Record<string, string> = FAKE_ENV) {
  const execSync = vi.fn(() => {
    if (account instanceof Error) throw account
    return JSON.stringify(account)
  })
  // the unsigned beforePack after the login check must not run in these tests
  const execFileSync = vi.fn(() => {
    throw new Error('unexpected execFileSync')
  })
  const config = loadBuilderConfig(env, { execSync, execFileSync } as never)
  const error = await config.beforePack({ electronPlatformName: 'win32' }).then(
    () => null,
    (err: Error) => err,
  )
  return { error, execSync }
}

describe('HANPAN_AZURE_SIGN=1 configures Azure Artifact Signing', () => {
  it('names the account, profile, endpoint, publisher, SHA256 and the Microsoft timestamp server', () => {
    const config = loadBuilderConfig(FAKE_ENV)
    expect(config.win.azureSignOptions).toEqual({
      publisherName: PUBLISHER,
      endpoint: 'https://eus.codesigning.azure.net/',
      codeSigningAccountName: 'tenai-signing',
      certificateProfileName: 'tenai-public-cert',
      fileDigest: 'SHA256',
      timestampRfc3161: 'http://timestamp.acs.microsoft.com',
      timestampDigest: 'SHA256',
    })
    expect(config.win.signtoolOptions).toBeUndefined()
    expect(config.win.forceCodeSigning).toBe(true)
    // the update lock stays on: verification is not switched off
    expect(config.win.verifyUpdateCodeSignature).not.toBe(false)
    expect(typeof config.afterPack).toBe('function')
  })

  it('accepts a client secret as the fallback login and needs it nowhere else', () => {
    const config = loadBuilderConfig({ ...FAKE_ENV, AZURE_CLIENT_SECRET: 'not-a-real-secret' })
    expect(config.win.azureSignOptions.endpoint).toBe(FAKE_ENV.AZURE_SIGNING_ENDPOINT)
    // the secret is read by the signer from the environment, never copied into the config
    expect(JSON.stringify(config)).not.toContain('not-a-real-secret')
  })

  it.each(['AZURE_SIGNING_ENDPOINT', 'AZURE_TENANT_ID', 'AZURE_CLIENT_ID'])(
    'fails loudly without %s',
    (name) => {
      const env: Record<string, string> = { ...FAKE_ENV }
      delete env[name]
      expect(() => loadBuilderConfig(env)).toThrow(new RegExp(`${name} is not set`))
    },
  )

  it('names every missing value at once', () => {
    expect(() => loadBuilderConfig({ HANPAN_AZURE_SIGN: '1' })).toThrow(
      /AZURE_SIGNING_ENDPOINT, AZURE_TENANT_ID, AZURE_CLIENT_ID are not set/,
    )
  })

  it('rejects an endpoint that is not an https origin, and a flag other than 1', () => {
    expect(() =>
      loadBuilderConfig({ ...FAKE_ENV, AZURE_SIGNING_ENDPOINT: 'eus.codesigning.azure.net' }),
    ).toThrow(/AZURE_SIGNING_ENDPOINT must be/)
    expect(() => loadBuilderConfig({ ...FAKE_ENV, HANPAN_AZURE_SIGN: 'true' })).toThrow(
      /HANPAN_AZURE_SIGN must be "1"/,
    )
  })

  it('cannot be combined with the upstream signing mode', () => {
    expect(() => loadBuilderConfig({ ...FAKE_ENV, GENOFFICE_WIN_SIGN_MODE: 'production' })).toThrow(
      /cannot be combined/,
    )
  })

  it('afterPack signs the four helper programs with electron-builder’s own signer', async () => {
    const config = loadBuilderConfig(FAKE_ENV)
    const signIf = vi.fn(() => Promise.resolve(true))
    await config.afterPack({
      electronPlatformName: 'win32',
      appOutDir: 'C:\\release\\win-unpacked',
      packager: { signIf },
    })
    expect(signIf.mock.calls.map(([file]) => file)).toEqual([
      join('C:\\release\\win-unpacked', 'resources', 'native', 'xlsx-sidecar.exe'),
      join('C:\\release\\win-unpacked', 'resources', 'ocr', 'win-ocr.exe'),
      join('C:\\release\\win-unpacked', 'resources', 'quicklook', 'win-quicklook.exe'),
      join('C:\\release\\win-unpacked', 'resources', 'share', 'win-share.exe'),
    ])
  })

  it('afterPack stops the build when a helper was not signed, and skips other platforms', async () => {
    const config = loadBuilderConfig(FAKE_ENV)
    await expect(
      config.afterPack({
        electronPlatformName: 'win32',
        appOutDir: 'C:\\release\\win-unpacked',
        packager: { signIf: () => Promise.resolve(false) },
      }),
    ).rejects.toThrow(/did not happen/)
    const signIf = vi.fn()
    await config.afterPack({
      electronPlatformName: 'darwin',
      appOutDir: '/x',
      packager: { signIf },
    })
    expect(signIf).not.toHaveBeenCalled()
  })
})

describe('the Azure CLI login the signer will use is checked before packaging', () => {
  it('stops when the CLI is not logged in', async () => {
    const { error, execSync } = await beforePackWithAzLogin(new Error('Please run az login'))
    expect(execSync).toHaveBeenCalledWith('az account show --output json', expect.anything())
    expect(error?.message).toMatch(/"az account show" failed/)
  })

  it('stops when the login is in another tenant', async () => {
    const { error } = await beforePackWithAzLogin({
      tenantId: '00000000-0000-0000-0000-00000000ffff',
      user: { name: FAKE_ENV.AZURE_CLIENT_ID, type: 'servicePrincipal' },
    })
    expect(error?.message).toMatch(/logged in to tenant .*ffff, not AZURE_TENANT_ID/)
  })

  it('stops when the login is another service principal, comparing IDs without case', async () => {
    const { error } = await beforePackWithAzLogin(
      {
        tenantId: FAKE_ENV.AZURE_TENANT_ID,
        user: { name: 'someone-else', type: 'servicePrincipal' },
      },
      { ...FAKE_ENV, AZURE_TENANT_ID: FAKE_ENV.AZURE_TENANT_ID.toUpperCase() },
    )
    expect(error?.message).toMatch(/service principal someone-else, not AZURE_CLIENT_ID/)
  })

  it('passes a matching login on to the unsigned beforePack', async () => {
    const { error } = await beforePackWithAzLogin({
      tenantId: FAKE_ENV.AZURE_TENANT_ID,
      user: { name: FAKE_ENV.AZURE_CLIENT_ID.toUpperCase(), type: 'servicePrincipal' },
    })
    // the login check passed; what stops the test build is the unsigned
    // beforePack's first own step, the stubbed helper compile
    expect(error?.message).toMatch(/unexpected execFileSync/)
    expect(error?.message).not.toMatch(/Azure CLI|az account show/)
  })

  it('does not ask the CLI when the fallback client secret is set', async () => {
    const { execSync } = await beforePackWithAzLogin(new Error('not logged in'), {
      ...FAKE_ENV,
      AZURE_CLIENT_SECRET: 'not-a-real-secret',
    })
    expect(execSync).not.toHaveBeenCalled()
  })
})

describe('every helper program the app ships is signed', () => {
  it('each .exe placed by extraResources as a single file is in the afterPack list', async () => {
    const config = loadBuilderConfig(FAKE_ENV)
    const shipped = [...config.extraResources, ...config.win.extraResources]
      .filter((entry: { to?: string }) => entry.to?.endsWith('.exe'))
      .map((entry: { to: string }) => join('C:\\out', 'resources', ...entry.to.split('/')))
      .sort()
    const signIf = vi.fn(() => Promise.resolve(true))
    await config.afterPack({
      electronPlatformName: 'win32',
      appOutDir: 'C:\\out',
      packager: { signIf },
    })
    expect(signIf.mock.calls.map(([file]) => file).sort()).toEqual(shipped)
  })
})

describe('without HANPAN_AZURE_SIGN nothing is signed', () => {
  it('has no signing config and no afterPack, even with Azure values in the environment', () => {
    const { HANPAN_AZURE_SIGN: _flag, ...rest } = FAKE_ENV
    for (const config of [loadBuilderConfig(), loadBuilderConfig(rest)]) {
      expect(config.win.azureSignOptions).toBeUndefined()
      expect(config.win.signtoolOptions).toBeUndefined()
      expect(config.win.forceCodeSigning).toBeUndefined()
      expect(config.afterPack).toBeUndefined()
    }
  })
})

describe('the update lock a signed build writes', () => {
  it('app-update.yml gets publisherName from azureSignOptions (app-builder-lib 26.15)', async () => {
    const config = loadBuilderConfig(FAKE_ENV)
    // PublishManager.getAppUpdatePublishConfiguration adds publisherName when
    // isForceCodeSigningVerification holds, from computedPublisherName
    const force = Object.getOwnPropertyDescriptor(
      WinPackager.prototype,
      'isForceCodeSigningVerification',
    )!.get!.call({ platformSpecificBuildOptions: config.win })
    expect(force).toBe(true)
    const manager = new WindowsSignAzureManager({
      platformSpecificBuildOptions: config.win,
    } as unknown as ConstructorParameters<typeof WindowsSignAzureManager>[0])
    await expect(manager.computedPublisherName.value).resolves.toEqual([PUBLISHER])
    // an unsigned build has no publisher to write
    const unsigned = new WindowsSignAzureManager({
      platformSpecificBuildOptions: loadBuilderConfig().win,
    } as unknown as ConstructorParameters<typeof WindowsSignAzureManager>[0])
    await expect(unsigned.computedPublisherName.value).resolves.toBeNull()
  })

  it('an update signed by the publisher matches by CN; others are refused', () => {
    // windowsExecutableCodeSignatureVerifier: a name that parses to no DN is
    // compared with the certificate subject's CN. Windows prints a value with
    // a comma quoted, e.g. CN="TEN AI Co., Ltd.", O="TEN AI Co., Ltd.", C=KR
    expect(parseDn(PUBLISHER).size).toBe(0)
    expect(parseDn('CN="TEN AI Co., Ltd.", O="TEN AI Co., Ltd.", C=KR').get('CN')).toBe(PUBLISHER)
    expect(parseDn('CN=Someone Else, C=KR').get('CN')).not.toBe(PUBLISHER)
  })

  it('a signed install checks the publisher; an unsigned install accepts the first signed update', async () => {
    const verifySignature = (appUpdateYml: Record<string, unknown>) => {
      const verify = vi.fn(() => Promise.resolve<string | null>(null))
      const outcome = (
        NsisUpdater.prototype as unknown as {
          verifySignature(this: unknown, file: string): Promise<string | null>
        }
      ).verifySignature.call(
        {
          configOnDisk: { value: Promise.resolve(appUpdateYml) },
          _verifyUpdateCodeSignature: verify,
        },
        'C:\\cache\\pending\\Hanpan-Setup-0.24.0.exe',
      )
      return { outcome, verify }
    }
    const signed = verifySignature({ provider: 'github', publisherName: [PUBLISHER] })
    await expect(signed.outcome).resolves.toBeNull()
    expect(signed.verify).toHaveBeenCalledWith([PUBLISHER], expect.any(String))
    // 0.23.3 and older: app-update.yml without publisherName, nothing checked
    const old = verifySignature({ provider: 'github' })
    await expect(old.outcome).resolves.toBeNull()
    expect(old.verify).not.toHaveBeenCalled()
  })
})
