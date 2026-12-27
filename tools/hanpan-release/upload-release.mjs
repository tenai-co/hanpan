#!/usr/bin/env node
/**
 * Uploads the six files of a release from a folder to the storage bucket.
 *
 *   node tools/hanpan-release/upload-release.mjs --version 0.23.6 --dir release-files
 *
 * The folder also holds the release's update feed files; every file they list has to
 * match its size and SHA-512 before anything is sent. Run by
 * .github/workflows/publish-storage.yml, which holds the HANPAN_STORAGE_* settings.
 */
import { createReadStream, existsSync, readFileSync } from 'node:fs'
import { stat } from 'node:fs/promises'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { pathToFileURL } from 'node:url'
import { parseFeed } from './feed-yaml.mjs'
import { checkGuard, objectPath, releaseFiles, sha512Of, uploadObject } from './storage.mjs'

const SETTINGS = { url: 'URL', key: 'KEY', email: 'EMAIL', password: 'PASSWORD' }

export function configFrom(env) {
  const missing = Object.values(SETTINGS)
    .map((n) => `HANPAN_STORAGE_${n}`)
    .filter((n) => !env[n])
  if (missing.length) throw new Error(`not set in the repository settings: ${missing.join(', ')}`)
  return Object.fromEntries(
    Object.entries(SETTINGS).map(([k, n]) => [k, env[`HANPAN_STORAGE_${n}`].trim()]),
  )
}

/** Throws unless the folder has the six files and they are the ones the feeds describe. */
export async function checkAgainstFeeds({ version, dir }) {
  const names = Object.values(releaseFiles(version))
  const absent = names.filter((n) => !existsSync(join(dir, n)))
  if (absent.length) throw new Error(`missing in the release: ${absent.join(', ')}`)
  for (const platform of ['', '-mac', '-linux']) {
    // a beta build may name its feed after its channel
    const feedName = [`latest${platform}.yml`, `beta${platform}.yml`].find((n) =>
      existsSync(join(dir, n)),
    )
    if (!feedName) throw new Error(`missing in the release: latest${platform}.yml`)
    const feed = parseFeed(readFileSync(join(dir, feedName), 'utf8'))
    if (feed.version !== version) throw new Error(`${feedName} is for ${feed.version}`)
    for (const f of feed.files.filter((f) => names.includes(f.url))) {
      const file = join(dir, f.url)
      const same =
        (await stat(file)).size === f.size && (await sha512Of(createReadStream(file))) === f.sha512
      if (!same) throw new Error(`${f.url} is not the file ${feedName} describes`)
    }
  }
}

async function main() {
  const { values } = parseArgs({
    options: { version: { type: 'string' }, dir: { type: 'string' } },
  })
  if (!values.version || !values.dir) throw new Error('usage: --version <version> --dir <folder>')
  const cfg = configFrom(process.env)
  await checkAgainstFeeds(values)
  await checkGuard({ cfg })
  console.log('guard     the account can neither replace nor delete')
  for (const name of Object.values(releaseFiles(values.version))) {
    const result = await uploadObject({
      cfg,
      file: join(values.dir, name),
      path: objectPath(values.version, name),
    })
    console.log(`${result}  ${name}`)
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    console.error(e.message)
    process.exitCode = 1
  })
}
