import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import type { Prompt } from '../src/lib/matching'
import { candidate, compile, type Candidate } from './bank/compile'
import { discover, related, suggest } from './bank/discover'

const directory = 'src/data/prompts'
const bankPath = directory + '/ai-prompts.json'
const read = (path: string) => readFileSync(path, 'utf8').replace(/^\uFEFF/, '')
const json = (data: unknown) => JSON.stringify(data, null, 2) + '\n'

const usage = `npm run bank -- <question-id|question.json> [options]
  --from ID        Suggest entries from another question (repeatable)
  --source FILE    Import a reviewed JSON candidate file (repeatable)
  --ai             Request unverified suggestions via OpenAI (may cost money)
  --rerank         Apply verified tier recommendations to existing answers
  --apply          Save the eligible proposal to ai-prompts.json if valid
  --list           Show all question IDs

Without sources, suggests entries from up to three related questions.
Every run writes review.json, question.json and report.json under bank-output/.
Example: npm run bank -- ai-models --source scripts/bank/example.json`

function loadSource(file: string, target: Prompt): Candidate[] {
  const data = JSON.parse(read(file))
  if (data?.promptId !== target.id || !Array.isArray(data.candidates)) {
    throw Error('Expected promptId "' + target.id + '" and candidates array in ' + file)
  }
  if (data.constraint !== undefined && data.constraint !== target.constraint ||
      data.prompt !== undefined && data.prompt !== target.prompt) {
    throw Error('Question changed since review: ' + file)
  }
  return data.candidates.map(candidate)
}

function save(original: string, bank: Prompt[]) {
  const next = json(bank)
  if (next === original) return console.log('No changes to write.')
  const temp = bankPath + '.' + process.pid + '.tmp'
  writeFileSync(temp, next, { flag: 'wx' })
  try {
    if (read(bankPath) !== original) throw Error('Bank changed during generation. Run again.')
    renameSync(temp, bankPath)
  } finally {
    rmSync(temp, { force: true })
  }
  console.log('Updated ' + bankPath + '. Run npm test and npm run offline to refresh the portable game.')
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      source: { type: 'string', multiple: true }, from: { type: 'string', multiple: true },
      ai: { type: 'boolean' }, apply: { type: 'boolean' }, rerank: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' }, list: { type: 'boolean' }
    }
  })
  const original = read(bankPath)
  const bank: Prompt[] = JSON.parse(original)
  if (values.list) return console.log(bank.map(p => p.id + '  ' + p.prompt).join('\n'))
  if (values.help || !positionals.length) return console.log(usage)
  if (positionals.length !== 1) throw Error(usage)
  const find = (id: string) => {
    const prompt = bank.find(q => q.id === id)
    if (!prompt) throw Error('Unknown question "' + id + '". Use --list to see IDs.')
    return prompt
  }
  const input = positionals[0]
  const fromFile = input.toLowerCase().endsWith('.json')
  const data = fromFile ? JSON.parse(read(input)) : find(input)
  for (const field of ['id', 'category', 'prompt', 'constraint']) {
    if (typeof data?.[field] !== 'string' || !data[field].trim()) throw Error('Missing question field: ' + field)
  }
  const { id, category, prompt, constraint } = data
  if (!/^[\w-]+$/.test(id)) throw Error('Use letters, digits, underscores or hyphens in the question ID.')
  if (fromFile && bank.some(q => q.id === id)) throw Error('ID already exists. Use the ID directly to preserve existing answers.')
  if (!Array.isArray(data.answers ?? [])) throw Error('Expected an array of answers.')
  const target: Prompt = { id, category, prompt, constraint, answers: fromFile ? [] : data.answers }
  const rows: Candidate[] = (values.source ?? []).flatMap(file => loadSource(file, target))
  if (fromFile) {
    // A reviewed row supersedes its original seed, including a rejection.
    const reviewed = new Set(rows.map(r => r.name))
    for (const seed of data.answers ?? []) {
      const row = candidate(seed)
      if (!reviewed.has(row.name)) rows.push(row)
    }
  }
  const sources = values.from?.map(find) ?? (values.source || values.ai || rows.length ? [] : related(target, bank))
  if (sources.some(p => p.id === id)) throw Error('Choose a different question for --from.')
  if (sources.length) {
    console.log('Looking for candidates in ' + sources.map(p => p.id).join(', '))
    rows.push(...discover(target, sources, directory))
  }
  if (values.ai) rows.push(...await suggest(target, process.env.OPENAI_API_KEY))
  if (!rows.length) console.log('No candidates found. Try --from ID, --source FILE or --ai.')

  const { question, report } = compile(target, rows, values.rerank)
  mkdirSync('bank-output', { recursive: true })
  const out = mkdtempSync(join('bank-output', id + '-'))
  writeFileSync(join(out, 'review.json'), json({ promptId: id, prompt, constraint, candidates: rows }))
  writeFileSync(join(out, 'question.json'), json(question))
  writeFileSync(join(out, 'report.json'), json(report))
  console.log(prompt + '\n' + constraint)
  console.log('Answers: ' + report.before.answers + ' -> ' + report.after.answers +
    ', aliases: ' + report.before.aliases + ' -> ' + report.after.aliases)
  console.log('Pending: ' + report.pending + ', rejected: ' + report.rejected + ', withheld aliases: ' + report.withheld.length)
  console.log((report.ready ? 'Eligible bank passes structural checks' : 'Draft') + ' | ' + out)
  if (report.issues.length) console.log(report.issues.slice(0, 10).join('\n'))
  if (report.pending) console.log('Review candidates, then rerun with --source "' + join(out, 'review.json') + '".')
  if (values.apply) {
    if (!report.ready) throw Error('Resolve issues in report.json before applying.')
    if (fromFile) bank.push(question)
    else bank[bank.indexOf(data)] = question
    save(original, bank)
  }
}

main().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
