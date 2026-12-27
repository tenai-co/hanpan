// Sends a download button to the newest installer: /download/<platform> (site/vercel.json)
// -> /dl/<version>/<file>, which leads to the storage. The version is the one in
// site/updates/release.json, so merging a new feed moves the buttons too.
const release = require('../updates/release.json')

const FILES = new Map([
  ['windows', release.windows],
  ['mac-arm64', release.macArm64],
  ['mac-x64', release.macX64],
])

module.exports = (req, res) => {
  const file = FILES.get(req.query.platform)
  if (!file) {
    res.status(404).end()
    return
  }
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Location', `/dl/${release.version}/${file}`)
  res.status(307).end()
}
