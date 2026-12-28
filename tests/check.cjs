const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const { version, tests, assets } = require('../src/game.json')
const root = path.resolve(__dirname, '..')
const stem = path.join(root, 'outputs', 'Rift-Engine-V' + version)
if (!fs.existsSync(stem + '-web.html') || !fs.existsSync(stem + '.html')) throw Error('Run node src/build.cjs first')
const web = fs.readFileSync(stem + '-web.html')
// Inlining the declared remote assets must reproduce the offline edition exactly.
const urls = new Map()
for (const [marker, file] of Object.entries(assets)) {
  if (marker === '__SOUND__') continue
  if (!/^[a-z][a-z0-9_-]*\.(mp3|webp)$/i.test(file)) throw Error('Invalid external asset')
  const prefix = file.endsWith('.webp') ? 'data:image/webp;base64,' : ''
  urls.set('./src/' + file, prefix + fs.readFileSync(path.join(root, 'src', file)).toString('base64'))
}
const standalone = web.toString('utf8').replace(/\.\/src\/[a-z0-9_-]+\.(mp3|webp)/gi, url => {
  if (!urls.has(url)) throw Error('Unexpected or duplicate web asset ' + url)
  const value = urls.get(url)
  urls.delete(url)
  return value
})
if (urls.size || !Buffer.from(standalone).equals(fs.readFileSync(stem + '.html'))) {
  throw Error('Web assets and offline build do not match')
}
console.log('Web build with external assets inlined matches the offline build.')
if (process.argv[2] === '--compare') {
  if (!web.equals(fs.readFileSync(path.join(root, 'index.html')))) {
    throw Error('The web build differs from index.html')
  }
  console.log('V' + version + ' web build matches index.html byte for byte.')
} else {
  for (const file of Object.values(tests)) {
    if (!/^[a-z0-9-]+\.cjs$/i.test(file)) throw Error('Invalid test name')
    execFileSync(process.execPath, [path.join(__dirname, file)], { cwd: root, stdio: 'inherit' })
  }
}
