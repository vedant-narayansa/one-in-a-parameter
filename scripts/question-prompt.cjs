const fs = require('node:fs')
const path = require('node:path')
const bank = require('../src/data/prompts/ai-prompts.json')
const guide = fs.readFileSync(path.join(__dirname, '../src/data/prompts/GENERATION.md'), 'utf8')

function main(input) {
  if (!input) throw Error('Supply a question ID or a .json file containing one question. IDs: ' + bank.map(p => p.id).join(', '))
  const fromFile = input.toLowerCase().endsWith('.json')
  const p = fromFile ? JSON.parse(fs.readFileSync(input, 'utf8').replace(/^\uFEFF/, '')) : bank.find(p => p.id === input)
  if (!p) throw Error('Unknown question. Run without arguments to list IDs.')
  for (const key of ['id', 'category', 'prompt', 'constraint']) {
    if (typeof p[key] !== 'string' || !p[key].trim()) throw Error('Missing question field: ' + key)
  }
  if (fromFile && bank.some(q => q.id === p.id)) throw Error('That ID already exists. Use the bank ID directly to include all existing answers.')
  p.answers ??= []
  if (!Array.isArray(p.answers)) throw Error('Expected an array of answers.')
  console.log(guide.trim() + '\n\n## Actual question to process\n\n' + JSON.stringify(p, null, 2))
}

try {
  main(process.argv[2])
} catch (err) {
  console.error(err.message)
  process.exitCode = 1
}
