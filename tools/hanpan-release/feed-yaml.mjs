// electron-builder's update feed files (latest.yml and its Mac/Linux siblings), read and
// written without a YAML package: the upload workflow runs on a bare checkout. Only the
// shape electron-builder writes is accepted; anything else throws.

const scalar = (raw) => raw.trim().replace(/^(['"])(.*)\1$/, '$2')

/** @returns {{version: string, files: {url: string, sha512: string, size: number, blockMapSize?: number}[], path: string, sha512: string, releaseDate: string}} */
export function parseFeed(yml) {
  const feed = { files: [] }
  for (const line of String(yml).split(/\r?\n/)) {
    const top = line.match(/^(version|path|sha512|releaseDate): *(\S.*)$/)
    const item = line.match(/^ {2}(- | {2})(url|sha512|size|blockMapSize): *(\S.*)$/)
    if (top) feed[top[1]] = scalar(top[2])
    else if (item) {
      if (item[1] === '- ') feed.files.push({})
      const file = feed.files.at(-1)
      if (!file) throw new Error('update feed: a file entry without its start')
      const value = scalar(item[3])
      file[item[2]] = item[2] === 'size' || item[2] === 'blockMapSize' ? Number(value) : value
    } else if (/^releaseNotes:/.test(line)) break
    else if (line.trim() && line.trim() !== 'files:') throw new Error(`update feed: ${line}`)
  }
  const whole = feed.version && feed.path && feed.sha512 && feed.releaseDate && feed.files.length
  if (!whole || feed.files.some((f) => !f.url || !f.sha512 || !Number.isInteger(f.size)))
    throw new Error('update feed: not the shape electron-builder writes')
  return feed
}

/** The feed as YAML. Strings are JSON strings, which YAML reads as they are. */
export function formatFeed({ version, files, path, sha512, releaseDate, releaseNotes = [] }) {
  const q = JSON.stringify
  const out = [`version: ${version}`, 'files:']
  for (const f of files) {
    out.push(`  - url: ${f.url}`, `    sha512: ${f.sha512}`, `    size: ${f.size}`)
    if (f.blockMapSize) out.push(`    blockMapSize: ${f.blockMapSize}`)
  }
  out.push(`path: ${path}`, `sha512: ${sha512}`, `releaseDate: ${q(releaseDate)}`)
  if (releaseNotes.length) out.push('releaseNotes:')
  for (const n of releaseNotes) out.push(`  - version: ${q(n.version)}`, `    note: ${q(n.note)}`)
  return out.join('\n') + '\n'
}
