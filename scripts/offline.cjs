// Direct file opens cannot reliably fetch a neighboring JSON file.
const ts = require('typescript')
const fs = require('node:fs')
const read = path => fs.readFileSync(path, 'utf8')
const bank = JSON.stringify(JSON.parse(read('src/data/prompts/ai-prompts.json'))).replace(/</g, '\\u003c')
let script = `const mods = {"../data/prompts/ai-prompts.json":[]}
function require(path) { return mods[path] }
`
for (const name of ['audio', 'matching', 'network', 'game']) {
  const code = ts.transpile(read('src/lib/' + name + '.ts'), {
    esModuleInterop: true, target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS
  })
  script += `(function(exports){${code}})(mods["./${name}"]={});\n`
}
script += read('scripts/load-bank.js')
const css = read('src/app/globals.css').replace(/@tailwind .*;/g, '')
fs.writeFileSync('OneInAParameter.html', `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>One in a Parameter</title>
<style>${css}</style><body>
<main class="intro" style="text-align:center;padding-top:15vh">
  <h2>One in a Parameter</h2>
  <p id="message" role="status" style="margin:1.5rem 0">Loading questions…</p>
  <input hidden type="file" accept=".json,application/json" aria-label="Choose prompt bank">
</main>
<script type="application/json" id="offline-bank">${bank}</script>
<script>${script}</script></body></html>`)
