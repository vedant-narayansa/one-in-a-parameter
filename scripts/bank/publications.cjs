// Example closed-set adapter. The fixed ledger defines eligibility for this
// question. Other catalogs can emit the same question + candidates format.
const { readFileSync, mkdirSync, writeFileSync } = require('node:fs')
const bank = require('../../src/data/prompts/ai-prompts.json')
const original = bank.find(p => p.id === 'ai-countries')
const aliases = new Map(original.answers.map(a => [a.name, a.aliases]))
const ledger = 'src/data/prompts/research-2026-12-27/ledger.tsv'
const answers = []
let checked = 0

for (const row of readFileSync(ledger, 'utf8').split(/\r?\n/)) {
  const [id, , name, , , , fact, type, url, date, decision] = row.split('\t')
  if (id !== original.id || type !== 'Dataset' || decision !== 'Included') continue
  checked++
  const match = /^(\d+) AI publications? in (\d{4})$/.exec(fact)
  if (!match) throw Error('Unexpected publication record for ' + name)
  const count = Number(match[1])
  if (count < 500) continue
  answers.push({
    name, aliases: aliases.get(name) ?? [], status: 'verified',
    source: ledger + ' | ' + url, date, fact, frequency: count,
    reason: 'Publication count is a rough proxy for visibility in AI research.',
    note: 'The research ledger lists ' + count.toLocaleString('en-US') + ' AI publications for ' + name + ' in ' + match[2] + '.'
  })
}

const question = {
  id: 'ai-publications-500', category: 'AI research',
  prompt: 'Name a country credited with at least 500 AI publications in one year.',
  constraint: 'Use the December 27, 2026 country ledger. Count a country if its listed annual total reaches 500. Exclude regional aggregates.',
  answers
}
mkdirSync('bank-output', { recursive: true })
writeFileSync('bank-output/publications.json', JSON.stringify(question, null, 2) + '\n')
console.log(answers.length + ' of ' + checked + ' countries passed the publication threshold.')
