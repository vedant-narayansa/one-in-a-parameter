// Bundle the same local game engine in a single file that works on file://.
const ts = require('typescript')
const fs = require('node:fs')
const read = path => fs.readFileSync(path, 'utf8')
const bank = read('src/data/prompts/ai-prompts.json').replaceAll('<', '\\u003c')
let script = `const mods = {"../data/prompts/ai-prompts.json":${bank}}
function require(path) { return mods[path] }
`
for (const name of ['audio', 'matching', 'network', 'game']) {
  const code = ts.transpile(read('src/lib/' + name + '.ts'), {
    esModuleInterop: true, target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS
  })
  script += `(function(exports){${code}})(mods["./${name}"]={});\n`
}
script += 'mods["./game"].mount(document.body,false)'
const css = read('src/app/globals.css').replace(/@tailwind .*;/g, '')
fs.writeFileSync('OneInAParameter.html', `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>One in a Parameter</title>
<style>${css}</style><body><script>${script}</script></body></html>`)
