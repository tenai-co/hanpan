/**
 * Puts Hanpan's release files into the public Supabase bucket the site sends
 * downloads to (docs/superpowers/specs/2026-12-27-hanpan-download-host-design.md).
 *
 * Each version has its own folder and nothing is ever overwritten. The account
 * used here may only add files (tools/hanpan-release/storage-policy.sql). Uploads are
 * resumable (TUS): 6 MB pieces, going on from the server's offset after a drop.
 * Errors name the method, the host and the status only, never a key, a password,
 * a token or an upload address.
 */
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { open, stat } from 'node:fs/promises'
import { setTimeout as sleep } from 'node:timers/promises'

export const BUCKET = 'hanpan-releases'
/** The piece size Supabase requires. */
export const CHUNK = 6_291_456
export const VERSION_RE = /^\d+\.\d+\.\d+(-[0-9A-Za-z]+(\.[0-9A-Za-z]+)*)?$/

const UPLOADS = '/storage/v1/upload/resumable'

function checkVersion(version) {
  if (typeof version !== 'string' || !VERSION_RE.test(version))
    throw new Error(`not a version: ${version}`)
}

/** The file names of a release, as electron-builder names them. */
export function releaseFiles(version) {
  checkVersion(version)
  return {
    windows: `Hanpan-Setup-${version}.exe`,
    macArm64: `Hanpan-${version}-arm64.dmg`,
    macX64: `Hanpan-${version}-x64.dmg`,
    appImage: `Hanpan-${version}.AppImage`,
    deb: `hanpan_${version}_amd64.deb`,
    rpm: `hanpan-${version}.x86_64.rpm`,
  }
}

export function objectPath(version, name) {
  checkVersion(version)
  if (typeof name !== 'string' || !/^[A-Za-z0-9][\w.-]*$/.test(name))
    throw new Error(`not a release file name: ${name}`)
  return `releases/${version}/${name}`
}

export function publicUrl(base, version, name) {
  return publicObject(base, objectPath(version, name))
}

const publicObject = (base, path) => `${base}/storage/v1/object/public/${BUCKET}/${path}`

function storageBase(raw, allowLoopback) {
  const url = URL.canParse(raw ?? '') ? new URL(raw) : null
  const secure =
    url?.protocol === 'https:' ||
    (allowLoopback && url?.protocol === 'http:' && url.hostname === '127.0.0.1')
  if (!secure || url.username || url.password || url.pathname !== '/' || url.search || url.hash)
    throw new Error('the storage address must be https://<project>.supabase.co')
  return url.origin
}

export async function sha512Of(stream) {
  const hash = createHash('sha512')
  for await (const chunk of stream) hash.update(chunk)
  return hash.digest('base64')
}

/** A network failure: worth another try, unlike an answer that says no. */
class Dropped extends Error {}

/** The two requests every use of the storage shares: a plain one, and the sign-in. */
function connect(cfg, fetchImpl, allowLoopback) {
  const base = storageBase(cfg.url, allowLoopback)
  const host = new URL(base).host

  // redirect: 'error' — the key and the token never follow a redirect elsewhere
  async function send(method, url, init) {
    try {
      return await fetchImpl(url, { method, redirect: 'error', ...init })
    } catch {
      throw new Dropped(`${method} ${host}: no connection`)
    }
  }

  async function signIn() {
    const res = await send('POST', `${base}/auth/v1/token?grant_type=password`, {
      headers: { apikey: cfg.key, 'content-type': 'application/json' },
      body: JSON.stringify({ email: cfg.email, password: cfg.password }),
    })
    const answer = await res.json().catch(() => null)
    if (!res.ok || !answer?.access_token) throw new Error(`sign-in ${host}: ${res.status}`)
    return answer.access_token
  }

  return { base, host, send, signIn }
}

/**
 * Uploads one file. 'same' when the very same file is already there; a different
 * file under that name throws.
 * @returns {Promise<'uploaded' | 'same'>}
 */
export async function uploadObject({
  cfg,
  file,
  path,
  fetchImpl = fetch,
  allowLoopback = false,
  retryDelaysMs = [2000, 5000, 10_000],
}) {
  const { base, host, send, signIn } = connect(cfg, fetchImpl, allowLoopback)
  const { size } = await stat(file)
  let token = null

  async function call(method, url, headers, body) {
    for (let again = false; ; again = true) {
      token ??= await signIn()
      const res = await send(method, url, {
        headers: {
          apikey: cfg.key,
          authorization: `Bearer ${token}`,
          'tus-resumable': '1.0.0',
          ...headers,
        },
        body,
      })
      await res.arrayBuffer().catch(() => {})
      if (res.status !== 401 || again) return res
      token = null
    }
  }

  const refused = (method, res) => new Error(`${method} ${host}: ${res.status}`)

  async function retrying(work) {
    for (let tries = 0; ; tries++) {
      try {
        return await work(tries)
      } catch (e) {
        if (!(e instanceof Dropped) || tries >= retryDelaysMs.length) throw e
        await sleep(retryDelaysMs[tries])
      }
    }
  }

  async function sameAsPublic() {
    const [ours, theirs] = await Promise.all([
      sha512Of(createReadStream(file)),
      retrying(async () => {
        const res = await send('GET', publicObject(base, path))
        if (!res.ok) throw refused('GET', res)
        try {
          return await sha512Of(res.body)
        } catch {
          throw new Dropped(`GET ${host}: connection lost`)
        }
      }),
    ])
    if (ours !== theirs) throw new Error(`${path} already exists with different content`)
    return 'same'
  }

  const metadata = Object.entries({
    bucketName: BUCKET,
    objectName: path,
    contentType: 'application/octet-stream',
    cacheControl: '31536000',
  })
    .map(([k, v]) => `${k} ${Buffer.from(v).toString('base64')}`)
    .join(',')
  const created = await retrying(() =>
    call('POST', `${base}${UPLOADS}`, {
      'upload-length': String(size),
      'upload-metadata': metadata,
      'x-upsert': 'false',
    }),
  )
  if (created.status === 409) return sameAsPublic()
  if (created.status !== 201) throw refused('POST', created)
  const location = created.headers.get('location') ?? ''
  const target = URL.canParse(location, base) ? new URL(location, base) : null
  if (target?.origin !== base || !target.pathname.startsWith(`${UPLOADS}/`))
    throw new Error(`POST ${host}: the upload address is not on this storage`)

  const handle = await open(file, 'r')
  try {
    let offset = 0
    while (offset < size) {
      offset = await retrying(async (tries) => {
        let from = offset
        if (tries > 0) {
          const res = await call('HEAD', target.href)
          if (!res.ok) throw refused('HEAD', res)
          from = Number(res.headers.get('upload-offset') ?? NaN)
          if (!Number.isInteger(from) || from > size) throw new Error(`HEAD ${host}: bad offset`)
          if (from === size) return size
        }
        const piece = Buffer.alloc(Math.min(CHUNK, size - from))
        const { bytesRead } = await handle.read(piece, 0, piece.length, from)
        if (bytesRead !== piece.length) throw new Error(`${path}: the file changed while uploading`)
        const headers = {
          'upload-offset': String(from),
          'content-type': 'application/offset+octet-stream',
        }
        const res = await call('PATCH', target.href, headers, piece)
        // the server has another offset, or trouble of its own: ask where it is and go on
        if (res.status === 409 || res.status >= 500)
          throw new Dropped(refused('PATCH', res).message)
        if (!res.ok) throw refused('PATCH', res)
        return from + piece.length
      })
    }
  } finally {
    await handle.close()
  }
  return 'uploaded'
}

/**
 * Throws when the account could replace or delete a file: the promise that a leaked
 * password cannot change an installer rests on that. Tried for real on a small file.
 */
export async function checkGuard({ cfg, fetchImpl = fetch, allowLoopback = false }) {
  const { base, host, send, signIn } = connect(cfg, fetchImpl, allowLoopback)
  const auth = { apikey: cfg.key, authorization: `Bearer ${await signIn()}` }
  const text = { ...auth, 'content-type': 'text/plain' }
  const file = `${BUCKET}/guard/check.txt`
  const target = `${base}/storage/v1/object/${file}`
  // the answers do not matter (the first run adds the file, later ones find it there);
  // what the file holds afterwards does
  await send('POST', target, { headers: text, body: 'original' })
  await send('PUT', target, { headers: text, body: 'changed' })
  await send('DELETE', target, { headers: auth })
  const res = await send('GET', `${base}/storage/v1/object/authenticated/${file}`, {
    headers: auth,
  })
  if (res.status >= 500) throw new Error(`GET ${host}: ${res.status}`)
  const held = res.ok ? await res.text() : null
  if (held !== 'original')
    throw new Error(
      `the upload account can ${held === null ? 'delete' : 'replace'} files: run storage-policy.sql`,
    )
}
