// The language the bare address of the Hanpan site shows for a visitor's country.
// site/vercel.json rewrites "/" by the x-vercel-ip-country header Vercel's edge sets:
// Korea -> /ko/, Vietnam -> /vi/, anything else -> /en/. The bare address has no file
// of its own (a file would win over every rewrite), so these rules alone decide it.
// Also the downloads: /download/<platform> leads to the newest installer and /dl/ to the
// storage that holds it, so no page depends on GitHub, which some offices block.
// Run: node --test tools/site-routing.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { parseFeed } from './hanpan-release/feed-yaml.mjs'

const site = new URL('../site/', import.meta.url)
const config = JSON.parse(readFileSync(new URL('vercel.json', site), 'utf8'))

/** Vercel's order: the first rewrite whose source and `has` conditions match wins. */
function destinationFor(path, country) {
  for (const rule of config.rewrites ?? []) {
    if (rule.source !== path) continue
    const ok = (rule.has ?? []).every(
      (h) => h.type === 'header' && h.key === 'x-vercel-ip-country' && h.value === country,
    )
    if (ok) return rule.destination
  }
  return null
}

test('Korea gets Korean, Vietnam Vietnamese, every other country English', () => {
  assert.equal(destinationFor('/', 'KR'), '/ko/')
  assert.equal(destinationFor('/', 'VN'), '/vi/')
  for (const c of ['US', 'JP', 'DE', 'TH', undefined]) assert.equal(destinationFor('/', c), '/en/')
})

test('the bare address has no file of its own, and each language page exists', () => {
  assert.equal(existsSync(new URL('index.html', site)), false)
  for (const lang of ['ko', 'en', 'vi']) {
    const page = readFileSync(new URL(`${lang}/index.html`, site), 'utf8')
    assert.match(page, new RegExp(`<html lang="${lang}">`))
  }
})

test('the language pages are reached by rewrite, never by redirect, and nothing is stored', () => {
  for (const r of config.redirects ?? []) assert.match(r.source, /^\/dl\//)
  const headers = JSON.stringify(config.headers ?? [])
  assert.doesNotMatch(headers, /set-cookie/i)
})

const release = () => JSON.parse(readFileSync(new URL('updates/release.json', site), 'utf8'))

function askDownload(platform) {
  const answer = { headers: {} }
  const res = {
    setHeader: (k, v) => (answer.headers[k.toLowerCase()] = v),
    status: (code) => ((answer.status = code), res),
    end: () => res,
  }
  createRequire(import.meta.url)('../site/api/download.js')({ query: { platform } }, res)
  return answer
}

test('a download button leads to the newest installer of its platform', () => {
  const { version, windows, macArm64, macX64 } = release()
  assert.equal(windows, `Hanpan-Setup-${version}.exe`)
  for (const [platform, name] of Object.entries({
    windows,
    'mac-arm64': macArm64,
    'mac-x64': macX64,
  })) {
    const { status, headers } = askDownload(platform)
    assert.equal(status, 307)
    assert.equal(headers.location, `/dl/${version}/${name}`)
    assert.equal(headers['cache-control'], 'no-store')
  }
  for (const other of ['linux', 'version', 'constructor', undefined, ['windows', 'x']])
    assert.equal(askDownload(other).status, 404)
})

test('the short addresses are wired to the function and to the storage', () => {
  assert.equal(destinationFor('/download/:platform'), '/api/download?platform=:platform')
  const [dl, ...rest] = config.redirects
  assert.equal(rest.length, 0)
  assert.equal(dl.source, '/dl/:path*')
  assert.equal(dl.permanent, false)
  assert.match(
    dl.destination,
    /^https:\/\/[a-z]+\.supabase\.co\/storage\/v1\/object\/public\/hanpan-releases\/releases\/:path\*$/,
  )
})

test('every download link on every page works without script and without GitHub', () => {
  for (const lang of ['ko', 'en', 'vi']) {
    const page = readFileSync(new URL(`${lang}/index.html`, site), 'utf8')
    const links = [...page.matchAll(/<a\s[^>]*class="[^"]*(download-link|mac-link)[^"]*"[^>]*>/g)]
    assert.equal(links.length, 9)
    for (const [tag, kind] of links) {
      const platform = kind === 'mac-link' ? `mac-${tag.match(/data-arch="(\w+)"/)[1]}` : 'windows'
      assert.ok(tag.includes(`href="/download/${platform}"`), tag)
    }
  }
  assert.doesNotMatch(readFileSync(new URL('assets/site.js', site), 'utf8'), /api\.github\.com/)
})

test('the update feed points only at files of its own version on this site', () => {
  const feeds = readdirSync(new URL('updates/', site)).filter((n) => n.endsWith('.yml'))
  assert.equal(feeds.length, 6)
  for (const name of feeds) {
    const feed = parseFeed(readFileSync(new URL(`updates/${name}`, site), 'utf8'))
    for (const url of [feed.path, ...feed.files.map((f) => f.url)])
      assert.ok(url.startsWith(`/dl/${feed.version}/`), `${name}: ${url}`)
    if (name.startsWith('latest')) assert.equal(feed.version, release().version)
  }
})
