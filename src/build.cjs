// Dependency-free build. The manifest order is the execution order in the browser.
const fs = require('node:fs')
const path = require('node:path')
const { version, modules, assets } = require('./game.json')

function source(name) {
  if (!/^[a-z][a-z0-9_-]*\.(js|css|html|webp|mp3|wav)$/i.test(name)) throw Error('Invalid input name')
  return fs.readFileSync(path.join(__dirname, name))
}

function build() {
  if (!Number.isSafeInteger(version) || version < 1) throw Error('Invalid version')
  const script = modules.map(n => '// ' + n + '\n' + source(n + '.js').toString('utf8')).join('\n')
  new Function(script)
  const template = source('stage.html').toString('utf8')
  if (!template.includes('<title>裂隙引擎 V' + version + ' · ')) throw Error('Title and manifest disagree')
  const css = ['mobile.css', 'panels.css'].map(file => source(file).toString('utf8')).join('\n')
  const offline = { __CODE__: script, __PHONE_CSS__: css }, web = { ...offline }
  for (const [marker, file] of Object.entries(assets)) {
    const prefix = file.endsWith('.webp') ? 'data:image/webp;base64,' : ''
    const token = prefix + marker
    offline[token] = prefix + source(file).toString('base64')
    // Pages can render before either backdrop loads. Fetch just the current
    // scene's score on demand. Keep effects inline for immediate response.
    web[token] = marker === '__SOUND__' ? offline[token] : './src/' + file
  }
  const stem = path.join(__dirname, '..', 'outputs', 'Rift-Engine-V' + version)
  fs.mkdirSync(path.dirname(stem), {recursive: true})
  function write(suffix, values) {
    const html = template.replace(/(?:data:image\/webp;base64,)?__[A-Z][A-Z0-9_]*__/g, marker => {
      if (!Object.hasOwn(values, marker)) throw Error('Unexpected placeholder ' + marker)
      const value = values[marker]
      delete values[marker]
      return value
    })
    if (Object.keys(values).length) throw Error('Missing placeholders ' + Object.keys(values).join(', '))
    const target = stem + suffix + '.html'
    fs.writeFileSync(target, html)
    console.log('Compiled', path.basename(target), Buffer.byteLength(html), 'bytes')
    return target
  }
  write('-web', web)
  return write('', offline)
}

module.exports = build
if (require.main === module) build()
