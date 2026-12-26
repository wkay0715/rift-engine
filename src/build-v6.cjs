// Backwards-compatible local command for the V6 build.
if (require('./game.json').version !== 6) throw Error('Use the archived V6 source for this version')
require('./build.cjs')()
