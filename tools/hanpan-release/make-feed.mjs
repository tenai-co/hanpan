#!/usr/bin/env node
/**
 * Writes site/updates/: the update feed files the app reads and release.json, which
 * the site's download buttons read. Merging them is what publishes a version.
 *
 *   node tools/hanpan-release/make-feed.mjs --version 0.23.6
 *
 * The GitHub release stays the source: its feed files give the sizes and
 * fingerprints, its text the release notes. Run after publish-storage.yml; nothing is
 * written unless every file can be downloaded from the storage the site points at.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { formatFeed, parseFeed } from './feed-yaml.mjs'
import { publicUrl, releaseFiles, sha512Of } from './storage.mjs'

const REPO = 'tenai-co/hanpan'
const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const MAX_NOTES = 12
const PLATFORMS = { windows: '', mac: '-mac', linux: '-linux' }

/** Semver order, prereleases included. */
export function compareVersions(a, b) {
  const [coreA, preA] = split(a)
  const [coreB, preB] = split(b)
  if (preA.length === 0 || preB.length === 0)
    return compareParts(coreA, coreB) || preB.length - preA.length
  return compareParts(coreA, coreB) || compareParts(preA, preB)
}

function split(version) {
  const [core, ...pre] = version.split('-')
  return [core.split('.'), pre.length ? pre.join('-').split('.') : []]
}

function compareParts(a, b) {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] === b[i]) continue
    const [numA, numB] = [/^\d+$/.test(a[i]), /^\d+$/.test(b[i])]
    if (numA && numB) return Number(a[i]) - Number(b[i])
    if (numA !== numB) return numA ? -1 : 1
    return a[i] < b[i] ? -1 : 1
  }
  return a.length - b.length
}

/** One feed file for the site: only the files we serve, at /dl/, with the notes. */
export function buildFeed({ yml, version, keep, notes }) {
  const feed = parseFeed(yml)
  if (feed.version !== version) throw new Error(`the feed is for ${feed.version}, not ${version}`)
  const files = feed.files
    .filter((f) => keep.includes(f.url))
    .map((f) => ({ ...f, url: `/dl/${version}/${f.url}` }))
  if (!files.length) throw new Error(`the ${version} feed has no file we serve`)
  const releaseNotes = [...notes]
    .sort((a, b) => compareVersions(b.version, a.version))
    .slice(0, MAX_NOTES)
  return formatFeed({ ...feed, files, path: files[0].url, sha512: files[0].sha512, releaseNotes })
}

/** Every file to write under site/updates/. A stable version also serves the beta channel. */
export function buildFiles({ version, ymls, notes, previousBeta }) {
  const names = releaseFiles(version)
  const keep = Object.values(names)
  const stable = !version.includes('-')
  const upTo = notes.filter((n) => compareVersions(n.version, version) <= 0)
  const beta = !previousBeta || compareVersions(version, previousBeta) >= 0
  if (!stable && !beta) throw new Error(`the beta channel already serves a newer ${previousBeta}`)
  const channels = []
  if (stable) channels.push(['latest', upTo.filter((n) => !n.version.includes('-'))])
  if (beta) channels.push(['beta', upTo])
  const out = {}
  for (const [channel, channelNotes] of channels)
    for (const [platform, suffix] of Object.entries(PLATFORMS))
      out[`${channel}${suffix}.yml`] = buildFeed({
        yml: ymls[platform],
        version,
        keep,
        notes: channelNotes,
      })
  if (stable) {
    const { windows, macArm64, macX64 } = names
    out['release.json'] = JSON.stringify({ version, windows, macArm64, macX64 }, null, 2) + '\n'
  }
  return out
}

/** Asks for every file; the Windows installer is downloaded whole and fingerprinted. */
export async function verifyFiles({ base, version, files, fetchImpl = fetch }) {
  await Promise.all(
    files.map(async ({ name, size, sha512 }) => {
      const whole = name.endsWith('.exe')
      const res = await fetchImpl(publicUrl(base, version, name), {
        method: whole ? 'GET' : 'HEAD',
      })
      if (res.status !== 200) throw new Error(`${name}: the storage answered ${res.status}`)
      const length = Number(res.headers.get('content-length'))
      if (size !== undefined && length !== size)
        throw new Error(`${name}: size ${length}, the feed says ${size}`)
      if (whole && (await sha512Of(res.body)) !== sha512)
        throw new Error(`${name}: sha512 is not the one in the feed`)
    }),
  )
}

/** The storage the site's /dl/ addresses lead to: the one place that names it. */
export function storageOf(config) {
  const rule = (config.redirects ?? []).find((r) => r.source === '/dl/:path*')
  if (!rule) throw new Error('site/vercel.json has no /dl/ redirect')
  return new URL(rule.destination).origin
}

const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 1 << 26 })

async function main() {
  const { values } = parseArgs({ options: { version: { type: 'string' } } })
  const { version } = values
  const names = Object.values(releaseFiles(version))
  const tag = `v${version}`
  const assets = JSON.parse(gh('release', 'view', tag, '-R', REPO, '--json', 'assets')).assets
  const ymls = {}
  for (const [platform, suffix] of Object.entries(PLATFORMS)) {
    const name = [`latest${suffix}.yml`, `beta${suffix}.yml`].find((n) =>
      assets.some((a) => a.name === n),
    )
    if (!name) throw new Error(`release ${tag} has no latest${suffix}.yml`)
    ymls[platform] = gh('release', 'download', tag, '-R', REPO, '-p', name, '-O', '-')
  }
  const releases = JSON.parse(
    gh(
      'api',
      `repos/${REPO}/releases?per_page=50`,
      '-H',
      'Accept: application/vnd.github.html+json',
    ),
  )
  const notes = releases
    .filter((r) => !r.draft && r.body_html)
    .map((r) => ({ version: r.tag_name.replace(/^v/, ''), note: r.body_html }))

  const dir = join(ROOT, 'site/updates')
  const beta = join(dir, 'beta.yml')
  const previousBeta = existsSync(beta) ? parseFeed(readFileSync(beta, 'utf8')).version : null
  const out = buildFiles({ version, ymls, notes, previousBeta })

  const known = new Map(
    Object.values(ymls)
      .flatMap((yml) => parseFeed(yml).files)
      .map((f) => [f.url, f]),
  )
  const base = storageOf(JSON.parse(readFileSync(join(ROOT, 'site/vercel.json'), 'utf8')))
  const files = names.map((name) => ({
    name,
    size: known.get(name)?.size ?? assets.find((a) => a.name === name)?.size,
    sha512: known.get(name)?.sha512,
  }))
  await verifyFiles({ base, version, files })

  mkdirSync(dir, { recursive: true })
  for (const [name, text] of Object.entries(out)) writeFileSync(join(dir, name), text)
  console.log(`site/updates: ${Object.keys(out).join(', ')}`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    console.error(e.message)
    process.exitCode = 1
  })
}
