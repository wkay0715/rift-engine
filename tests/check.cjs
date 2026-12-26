const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const { version, tests } = require('../src/game.json')
const root = path.resolve(__dirname, '..')
const output = path.join(root, 'outputs', 'Rift-Engine-V' + version + '.html')
if (!fs.existsSync(output)) throw Error('Run node src/build.cjs first')
if (process.argv[2] === '--compare') {
  if (!fs.readFileSync(output).equals(fs.readFileSync(path.join(root, 'index.html')))) {
    throw Error('The build differs from index.html')
  }
  console.log('V' + version + ' matches index.html byte for byte.')
} else {
  for (const file of Object.values(tests)) {
    if (!/^[a-z0-9-]+\.cjs$/i.test(file)) throw Error('Invalid test name')
    execFileSync(process.execPath, [path.join(__dirname, file)], { cwd: root, stdio: 'inherit' })
  }
}
