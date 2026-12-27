// The update feed the site serves, made from the real 0.23.6 feed files.
// Run: node --test tools/hanpan-release/make-feed.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { buildFeed, buildFiles, compareVersions, verifyFiles } from './make-feed.mjs'
import { parseFeed } from './feed-yaml.mjs'
import { releaseFiles } from './storage.mjs'

const fixture = (n) =>
  readFileSync(new URL(`fixtures/0.23.6-${n}.yml`, import.meta.url), 'utf8').replaceAll(
    '\r\n',
    '\n',
  )
const as = (v) => ({
  windows: fixture('latest').replaceAll('0.23.6', v),
  mac: fixture('latest-mac').replaceAll('0.23.6', v),
  linux: fixture('latest-linux').replaceAll('0.23.6', v),
})
const keep = Object.values(releaseFiles('0.23.6'))
const note = (version) => ({ version, note: `<p>${version} "quoted": yes # no\n<b>한글</b></p>` })

test('file addresses move to /dl/ and the fingerprints stay', () => {
  const before = parseFeed(fixture('latest'))
  const after = parseFeed(buildFeed({ yml: fixture('latest'), version: '0.23.6', keep, notes: [] }))
  assert.equal(after.files[0].url, '/dl/0.23.6/Hanpan-Setup-0.23.6.exe')
  assert.equal(after.path, '/dl/0.23.6/Hanpan-Setup-0.23.6.exe')
  assert.equal(after.version, '0.23.6')
  assert.equal(after.files[0].sha512, before.files[0].sha512)
  assert.equal(after.files[0].size, 246217944)
  assert.equal(after.sha512, before.sha512)
  assert.equal(after.releaseDate, before.releaseDate)
})

test('Mac keeps the two dmg files, Linux its block map size', () => {
  const mac = parseFeed(
    buildFeed({ yml: fixture('latest-mac'), version: '0.23.6', keep, notes: [] }),
  )
  assert.deepEqual(
    mac.files.map((f) => f.url),
    ['/dl/0.23.6/Hanpan-0.23.6-x64.dmg', '/dl/0.23.6/Hanpan-0.23.6-arm64.dmg'],
  )
  assert.equal(mac.path, mac.files[0].url)
  assert.equal(mac.sha512, mac.files[0].sha512)
  const linux = parseFeed(
    buildFeed({ yml: fixture('latest-linux'), version: '0.23.6', keep, notes: [] }),
  )
  assert.equal(linux.files[0].blockMapSize, 311136)
})

test('the updater reads the same feed back, notes newest first and at most twelve', () => {
  // js-yaml comes with the installed tree; CI's docs job and a developer both have it
  const yaml = createRequire(import.meta.url)('js-yaml')
  const notes = Array.from({ length: 15 }, (_, i) => note(`0.22.${i}`))
  const feed = yaml.load(buildFeed({ yml: fixture('latest'), version: '0.23.6', keep, notes }))
  assert.equal(feed.releaseNotes.length, 12)
  assert.deepEqual(feed.releaseNotes[0], note('0.22.14'))
  assert.equal(feed.files[0].size, 246217944)
  assert.equal(feed.releaseDate, '2026-12-08T02:23:19.503Z')
})

test('versions are ordered as the updater orders them', () => {
  const order = ['0.9.0', '0.23.6', '0.24.0-beta.1', '0.24.0-beta.2', '0.24.0-beta.10', '0.24.0']
  assert.deepEqual([...order].reverse().sort(compareVersions), order)
})

const SIX = [
  'beta-linux.yml',
  'beta-mac.yml',
  'beta.yml',
  'latest-linux.yml',
  'latest-mac.yml',
  'latest.yml',
]

test('a stable release is written to both channels', () => {
  const notes = [note('0.23.7'), note('0.23.6'), note('0.24.0-beta.1'), note('0.23.7-beta.1')]
  for (const previousBeta of [null, '0.23.6', '0.23.7-beta.1', '0.23.7']) {
    const out = buildFiles({ version: '0.23.7', ymls: as('0.23.7'), notes, previousBeta })
    assert.deepEqual(Object.keys(out).sort(), [...SIX, 'release.json'].sort())
    assert.equal(parseFeed(out['beta.yml']).version, '0.23.7')
    assert.deepEqual(JSON.parse(out['release.json']), {
      version: '0.23.7',
      windows: 'Hanpan-Setup-0.23.7.exe',
      macArm64: 'Hanpan-0.23.7-arm64.dmg',
      macX64: 'Hanpan-0.23.7-x64.dmg',
    })
    assert.doesNotMatch(out['latest.yml'], /beta/)
    assert.match(out['beta.yml'], /0\.23\.7-beta\.1/)
    assert.doesNotMatch(out['beta.yml'], /0\.24\.0/)
  }
})

test('a stable release leaves a newer beta alone, a beta leaves the stable channel alone', () => {
  const stable = buildFiles({
    version: '0.23.7',
    ymls: as('0.23.7'),
    notes: [],
    previousBeta: '0.24.0-beta.1',
  })
  assert.ok(Object.keys(stable).every((n) => !n.startsWith('beta')))
  const beta = buildFiles({
    version: '0.24.0-beta.1',
    ymls: as('0.24.0-beta.1'),
    notes: [],
    previousBeta: '0.23.7',
  })
  assert.deepEqual(Object.keys(beta).sort(), ['beta-linux.yml', 'beta-mac.yml', 'beta.yml'])
})

test('an older beta never replaces a newer one', () => {
  const beta = (previousBeta) =>
    buildFiles({ version: '0.24.0-beta.1', ymls: as('0.24.0-beta.1'), notes: [], previousBeta })
  for (const newer of ['0.24.0-beta.2', '0.24.0']) assert.throws(() => beta(newer), /newer/)
  assert.equal(Object.keys(beta('0.24.0-beta.1')).length, 3)
})

test('a feed of another version, or without a file we serve, is refused', () => {
  assert.throws(
    () => buildFeed({ yml: fixture('latest'), version: '0.23.7', keep, notes: [] }),
    /0\.23\.6/,
  )
  assert.throws(
    () => buildFeed({ yml: fixture('latest'), version: '0.23.6', keep: [], notes: [] }),
    /no file/,
  )
})

test('nothing is accepted that cannot be downloaded as the feed says', async () => {
  const body = Buffer.from('installer')
  const sha512 = createHash('sha512').update(body).digest('base64')
  const files = [
    { name: 'Hanpan-Setup-0.23.6.exe', size: body.length, sha512 },
    { name: 'hanpan-0.23.6.x86_64.rpm' },
  ]
  const answer =
    (over = {}) =>
    async (url, init) =>
      new Response(init?.method === 'HEAD' ? null : (over.body ?? body), {
        status: over.missing && url.includes(over.missing) ? 400 : 200,
        headers: { 'content-length': String(over.size ?? body.length) },
      })
  const check = (over) =>
    verifyFiles({
      base: 'https://x.supabase.co',
      version: '0.23.6',
      files,
      fetchImpl: answer(over),
    })
  await check()
  await assert.rejects(check({ missing: '.rpm' }), /rpm.*400/)
  await assert.rejects(check({ size: 3 }), /size/)
  await assert.rejects(check({ body: Buffer.from('INSTALLER') }), /sha512/)
})
