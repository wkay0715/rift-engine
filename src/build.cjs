// Dependency-free build. The manifest order is the execution order in the browser.
const fs = require('node:fs')
const path = require('node:path')
const { version, modules, assets } = require('./game.json')

function source(name) {
  if (!/^[a-z][a-z0-9_-]*\.(js|html|webp|mp3|wav)$/i.test(name)) throw Error('Invalid input name')
  return fs.readFileSync(path.join(__dirname, name))
}

function build() {
  if (!Number.isSafeInteger(version) || version < 1) throw Error('Invalid version')
  const script = modules.map(n => '// ' + n + '\n' + source(n + '.js').toString('utf8')).join('\n')
  new Function(script)
  let html = source('stage.html').toString('utf8')
  if (!html.includes('<title>裂隙引擎 V' + version + ' · ')) throw Error('Title and manifest disagree')
  function embed(marker, data) {
    if (html.split(marker).length !== 2) throw Error('Expected one ' + marker)
    html = html.replace(marker, () => data)
  }
  embed('__CODE__', script)
  for (const [marker, file] of Object.entries(assets)) embed(marker, source(file).toString('base64'))
  if (/__[A-Z][A-Z0-9_]*__/.test(html)) throw Error('Unresolved placeholder')
  const target = path.join(__dirname, '..', 'outputs', 'Rift-Engine-V' + version + '.html')
  fs.mkdirSync(path.dirname(target), {recursive: true})
  fs.writeFileSync(target, html)
  console.log('Compiled V' + version, Buffer.byteLength(html), 'bytes')
  return target
}

module.exports = build
if (require.main === module) build()
