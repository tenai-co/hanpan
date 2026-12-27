// The upload tool against a fake storage server on 127.0.0.1.
// Run: node --test tools/hanpan-release/storage.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash, randomBytes } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { CHUNK, checkGuard, objectPath, publicUrl, releaseFiles, uploadObject } from './storage.mjs'
import { checkAgainstFeeds, configFrom } from './upload-release.mjs'

const PASSWORD = 'pw-never-shown'
const TOKEN = 'token-never-shown'
const sha = (b) => createHash('sha512').update(b).digest('base64')
const PATH = 'releases/0.23.6/a.exe'

async function withServer(opts, run) {
  const seen = { patches: [], heads: 0, creates: [], guard: [] }
  const objects = new Map(Object.entries(opts.objects ?? {}))
  const uploads = new Map()
  const server = createServer(async (req, res) => {
    const chunks = []
    for await (const c of req) chunks.push(c)
    const body = Buffer.concat(chunks)
    const end = (status, headers = {}, data) => res.writeHead(status, headers).end(data)
    if (req.url.startsWith('/auth/v1/token')) {
      const ok = JSON.parse(body).password === PASSWORD
      return ok
        ? end(200, {}, JSON.stringify({ access_token: TOKEN, expires_in: 3600 }))
        : end(400, {}, `bad ${PASSWORD}`)
    }
    if (req.url.startsWith('/storage/v1/object/public/')) {
      const key = req.url.split('/hanpan-releases/')[1]
      return objects.has(key) ? end(200, {}, objects.get(key)) : end(400)
    }
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return end(401)
    if (req.url.startsWith('/storage/v1/object/')) {
      const key = req.url.split('/hanpan-releases/')[1]
      if (req.method === 'GET') return objects.has(key) ? end(200, {}, objects.get(key)) : end(400)
      seen.guard.push(req.method)
      if (req.method === 'POST' && !objects.has(key))
        return end(200, {}, objects.set(key, body) && '{}')
      if (req.method === 'PUT' && opts.mayReplace)
        return end(200, {}, objects.set(key, body) && '{}')
      if (req.method === 'DELETE' && opts.mayDelete)
        return end(200, {}, objects.delete(key) && '{}')
      return end(400)
    }
    if (req.method === 'POST') {
      if (opts.denied) return end(403, {}, `no ${TOKEN}`)
      const meta = Object.fromEntries(
        req.headers['upload-metadata'].split(',').map((p) => {
          const [k, v] = p.split(' ')
          return [k, Buffer.from(v, 'base64').toString()]
        }),
      )
      seen.creates.push({ ...meta, upsert: req.headers['x-upsert'] })
      if (objects.has(meta.objectName)) return end(409)
      uploads.set('u1', {
        data: Buffer.alloc(0),
        key: meta.objectName,
        size: +req.headers['upload-length'],
      })
      return end(201, { location: opts.location ?? '/storage/v1/upload/resumable/u1' })
    }
    const up = uploads.get(req.url.split('/').pop())
    if (req.method === 'HEAD') {
      seen.heads++
      return end(200, { 'upload-offset': String(up.data.length) })
    }
    seen.patches.push(body.length)
    if (+req.headers['upload-offset'] !== up.data.length) return end(409)
    if (opts.dropOnPatch === seen.patches.length) {
      up.data = Buffer.concat([up.data, body.subarray(0, 1000)])
      return req.socket.destroy()
    }
    up.data = Buffer.concat([up.data, body])
    if (up.data.length === up.size) objects.set(up.key, up.data)
    return end(204, { 'upload-offset': String(up.data.length) })
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const dir = mkdtempSync(join(tmpdir(), 'hanpan-upload-'))
  const url = `http://127.0.0.1:${server.address().port}`
  const cfg = { url, key: 'publishable', email: 'a@b.c', password: PASSWORD }
  const send = (data, over = {}) => {
    const file = join(dir, 'a.exe')
    writeFileSync(file, data)
    return uploadObject({
      cfg: { ...cfg, ...over },
      file,
      path: PATH,
      allowLoopback: true,
      retryDelaysMs: [1, 1, 1],
    })
  }
  try {
    const guard = () => checkGuard({ cfg, allowLoopback: true })
    await run({ send, seen, objects, guard })
  } finally {
    server.closeAllConnections()
    server.close()
    rmSync(dir, { recursive: true, force: true })
  }
}

test('names the six files of a release and where they go', () => {
  assert.deepEqual(releaseFiles('0.23.6'), {
    windows: 'Hanpan-Setup-0.23.6.exe',
    macArm64: 'Hanpan-0.23.6-arm64.dmg',
    macX64: 'Hanpan-0.23.6-x64.dmg',
    appImage: 'Hanpan-0.23.6.AppImage',
    deb: 'hanpan_0.23.6_amd64.deb',
    rpm: 'hanpan-0.23.6.x86_64.rpm',
  })
  for (const bad of ['../x', 'v0.23.6', '0.23', '']) assert.throws(() => releaseFiles(bad))
  assert.equal(objectPath('0.23.6', 'a.exe'), PATH)
  for (const bad of ['../a', 'a/b', '.', '..', '']) assert.throws(() => objectPath('0.23.6', bad))
  assert.equal(
    publicUrl('https://x.supabase.co', '0.23.6', 'a.exe'),
    'https://x.supabase.co/storage/v1/object/public/hanpan-releases/releases/0.23.6/a.exe',
  )
})

test('sends a large file in 6 MB pieces and never asks to overwrite', async () => {
  const data = randomBytes(13_000_000)
  await withServer({}, async ({ send, seen, objects }) => {
    assert.equal(await send(data), 'uploaded')
    assert.deepEqual(seen.patches, [CHUNK, CHUNK, 13_000_000 - 2 * CHUNK])
    assert.equal(CHUNK, 6_291_456)
    assert.equal(sha(objects.get(PATH)), sha(data))
    assert.equal(seen.creates[0].bucketName, 'hanpan-releases')
    assert.equal(seen.creates[0].upsert, 'false')
  })
})

test('goes on from where the server is after a dropped connection', async () => {
  const data = randomBytes(13_000_000)
  await withServer({ dropOnPatch: 2 }, async ({ send, seen, objects }) => {
    assert.equal(await send(data), 'uploaded')
    assert.equal(seen.heads, 1)
    assert.equal(sha(objects.get(PATH)), sha(data))
  })
})

test('a file already there passes only when it is the same file', async () => {
  const data = randomBytes(5000)
  await withServer({ objects: { [PATH]: data } }, async ({ send, seen }) => {
    assert.equal(await send(data), 'same')
    await assert.rejects(send(randomBytes(5000)), /already exists with different content/)
    assert.equal(seen.patches.length, 0)
  })
})

test('the account is refused when it can replace or delete a file', async () => {
  await withServer({}, async ({ guard, seen, objects }) => {
    await guard()
    await guard()
    assert.deepEqual(seen.guard, ['POST', 'PUT', 'DELETE', 'POST', 'PUT', 'DELETE'])
    assert.deepEqual([...objects.keys()], ['guard/check.txt'])
  })
  await withServer({ mayReplace: true }, async ({ guard }) => assert.rejects(guard(), /replace/))
  await withServer({ mayDelete: true }, async ({ guard }) => assert.rejects(guard(), /delete/))
})

test('does not follow an upload address on another host', async () => {
  await withServer(
    { location: 'https://evil.example/storage/v1/upload/resumable/u1' },
    async ({ send, seen }) => {
      await assert.rejects(send(randomBytes(100)), /upload address/)
      assert.equal(seen.patches.length, 0)
    },
  )
})

test('errors carry no password and no token', async () => {
  const clean = (e) => !`${e.stack}${e.cause ?? ''}`.includes('never-shown')
  await withServer({ denied: true }, async ({ send }) => {
    await assert.rejects(send(randomBytes(100)), (e) => clean(e) && /403/.test(e.message))
    await assert.rejects(send(randomBytes(100), { password: 'wrong-never-shown' }), clean)
  })
})

test('only https addresses are used outside the tests', async () => {
  for (const url of [
    'http://127.0.0.1:1',
    'http://x.supabase.co',
    'https://u:p@x.co',
    'https://x.co/rest',
  ])
    await assert.rejects(
      uploadObject({ cfg: { url }, file: 'none', path: PATH }),
      /storage address/,
    )
})

test('names every missing setting, never its value', () => {
  assert.throws(
    () =>
      configFrom({
        HANPAN_STORAGE_URL: 'https://x.supabase.co',
        HANPAN_STORAGE_PASSWORD: PASSWORD,
      }),
    (e) =>
      /HANPAN_STORAGE_KEY/.test(e.message) &&
      /HANPAN_STORAGE_EMAIL/.test(e.message) &&
      !/HANPAN_STORAGE_URL|never-shown/.test(e.message),
  )
})

test('a file that is not the one in the update feed stops the upload', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'hanpan-feeds-'))
  try {
    const good = Buffer.from('installer')
    const names = Object.values(releaseFiles('0.23.6'))
    for (const n of names) writeFileSync(join(dir, n), good)
    const feed = (list) =>
      `version: 0.23.6\nfiles:\n${list.map((n) => `  - url: ${n}\n    sha512: ${sha(good)}\n    size: ${good.length}\n`).join('')}path: ${list[0]}\nsha512: ${sha(good)}\nreleaseDate: '2026-12-08T02:23:19.503Z'\n`
    writeFileSync(join(dir, 'latest.yml'), feed([names[0]]))
    writeFileSync(join(dir, 'latest-mac.yml'), feed(['Hanpan-0.23.6-mac.zip', names[1], names[2]]))
    writeFileSync(join(dir, 'latest-linux.yml'), feed([names[3], names[4]]))
    await checkAgainstFeeds({ version: '0.23.6', dir })
    await assert.rejects(checkAgainstFeeds({ version: '0.23.7', dir }), /missing.*0\.23\.7\.exe/)
    const own = readFileSync(join(dir, 'latest.yml'), 'utf8')
    writeFileSync(join(dir, 'latest.yml'), own.replace('version: 0.23.6', 'version: 0.23.5'))
    await assert.rejects(
      checkAgainstFeeds({ version: '0.23.6', dir }),
      /latest\.yml is for 0\.23\.5/,
    )
    writeFileSync(join(dir, 'latest.yml'), own)
    writeFileSync(join(dir, names[4]), 'changed!!')
    await assert.rejects(checkAgainstFeeds({ version: '0.23.6', dir }), /amd64\.deb/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
