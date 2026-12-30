import { normalize, points, tiers, type Answer, type Prompt, type RarityTier } from '../../src/lib/matching'

export const scoring = tiers.slice(1)
export type Candidate = {
  name: string
  aliases?: string[]
  status?: 'review' | 'verified' | 'rejected'
  source?: string
  date?: string
  fact?: string
  tier?: RarityTier
  frequency?: number
  reason?: string
  note?: string
}

export function candidate(input: Candidate | string): Candidate {
  const row = typeof input === 'string' ? { name: input } : input
  if (!row || typeof row.name !== 'string' || !row.name.trim()) throw Error('Missing candidate name')
  const { name, aliases = [], status = 'review', tier, frequency } = row
  if (!Array.isArray(aliases) || aliases.some(a => typeof a !== 'string')) throw Error('Invalid aliases for ' + name)
  if (!['review', 'verified', 'rejected'].includes(status)) throw Error('Invalid status for ' + name)
  if (tier !== undefined && !scoring.includes(tier)) throw Error('Invalid tier for ' + name)
  if (frequency !== undefined && (!Number.isFinite(frequency) || frequency < 0)) throw Error('Invalid frequency for ' + name)
  for (const field of ['source', 'date', 'fact', 'note', 'reason'] as const) {
    if (row[field] !== undefined && typeof row[field] !== 'string') throw Error('Invalid ' + field + ' for ' + name)
  }
  return { ...row, name: name.trim(), aliases: aliases.map(a => a.trim()), status }
}

function counts(answers: Answer[]) {
  return {
    answers: answers.length,
    aliases: answers.reduce((n, a) => n + a.aliases.length, 0),
    tiers: Object.fromEntries(scoring.map(t => [t, answers.filter(a => a.tier === t).length]))
  }
}

function validDate(date = '') {
  const time = Date.parse(date)
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === date
}

function validForm(s: string) {
  return s.length <= 100 && !!normalize(s)
}

// Case, accents and separators can vary. Keep potentially meaningful symbols
// distinct here so C++, C# and C cannot silently merge into one entity.
function identity(s: string) {
  return s.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '').replace(/[\s._-]+/g, '')
}

function byFrequency(values: Map<string, number>) {
  const sorted = [...values.values()].sort((a, b) => b - a)
  const ranks = new Map<number, RarityTier>()
  sorted.forEach((value, index) => {
    if (!ranks.has(value)) ranks.set(value, scoring[Math.floor(index * scoring.length / sorted.length)])
  })
  return ranks
}

export function compile(base: Prompt, input: Candidate[], rerank = false) {
  const question = structuredClone(base)
  const rows = input.map(candidate)
  const issues: string[] = [], withheld: string[] = []
  const owners = new Map<string, Answer>()
  const existing = new Map<string, Answer>()
  for (const answer of question.answers) {
    const key = normalize(answer.name)
    existing.set(key, answer)
    for (const form of [answer.name, ...answer.aliases]) {
      const owner = owners.get(normalize(form))
      if (!validForm(form) || (owner && owner !== answer)) issues.push('Invalid or ambiguous existing form: ' + form)
      owners.set(normalize(form), answer)
    }
  }

  const groups = new Map<string, Candidate[]>()
  const rejected = new Set(rows.filter(r => r.status === 'rejected').map(r => normalize(r.name)))
  for (const key of rejected) {
    if (owners.has(key)) issues.push('Rejected form already accepted for ' + owners.get(key)!.name)
  }
  for (const row of rows) {
    if (row.status !== 'verified') continue
    if (!row.source?.trim() || !row.fact?.trim() || !validDate(row.date)) {
      issues.push(row.name + ' needs a reference, eligibility fact and YYYY-MM-DD lookup date')
      continue
    }
    const key = normalize(row.name)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(row)
  }

  const frequencies = new Map<string, number>()
  for (const [key, group] of groups) {
    const name = group[0].name
    const prior = owners.get(key)
    const names = new Set(group.map(r => identity(r.name)))
    if (prior) names.add(identity(prior.name))
    if (!validForm(name) || group.some(r => !validForm(r.name)) || names.size > 1 || (prior && !existing.has(key))) {
      issues.push('Invalid or colliding canonical name: ' + [...new Set([prior?.name, ...group.map(r => r.name)].filter(Boolean))].join(' / '))
      groups.delete(key)
      continue
    }
    if (rejected.has(key) || new Set(group.map(r => r.tier).filter(Boolean)).size > 1) {
      issues.push('Conflicting decisions or tiers for ' + name)
      groups.delete(key)
      continue
    }
    for (const { frequency } of group) {
      if (frequency !== undefined) frequencies.set(key, Math.max(frequency, frequencies.get(key) ?? 0))
    }
  }

  const ranks = byFrequency(frequencies)
  const recommendations = new Map<string, { tier: RarityTier, reason: string, frequency?: number }>()
  const additions: Answer[] = []
  // Reserve every canonical name before considering aliases.
  for (const [key, group] of groups) {
    const old = existing.get(key)
    const name = old?.name ?? group[0].name
    const editorial = group.find(r => r.tier)
    const frequency = frequencies.get(key)
    const tier = editorial?.tier ?? (frequency === undefined ? old?.tier : ranks.get(frequency))
    if (!tier) {
      issues.push(name + ' needs a tier or frequency')
      continue
    }
    const reason = (editorial ?? group[0]).reason?.trim() || (editorial ? 'Editorial tier' : frequency === undefined
      ? 'Existing tier' : 'Relative frequency among ' + frequencies.size + ' measured answers')
    recommendations.set(key, { tier, reason, frequency })
    const answer: Answer = old ?? { name, aliases: [], tier }
    if (rerank) answer.tier = tier
    const note = group.find(r => r.note?.trim())?.note?.trim()
    if (!answer.note && note) answer.note = note
    if (!old) additions.push(answer)
    owners.set(key, answer)
  }

  // Withhold shared aliases for all new claimants, independent of source order.
  const claims = new Map<string, Map<Answer, string>>()
  for (const [key, group] of groups) {
    const answer = owners.get(key)
    if (!answer) continue
    for (const row of group) for (const alias of row.aliases ?? []) {
      const k = normalize(alias)
      if (!validForm(alias)) {
        withheld.push('Invalid alias for ' + answer.name + ': ' + alias)
        continue
      }
      if (owners.get(k) === answer) continue
      if (!claims.has(k)) claims.set(k, new Map())
      if (!claims.get(k)!.has(answer)) claims.get(k)!.set(answer, alias)
    }
  }
  for (const [key, entries] of claims) {
    const owner = owners.get(key)
    const [answer, alias] = entries.entries().next().value!
    if (owner || entries.size > 1 || rejected.has(key)) {
      const names = [...entries.keys()].map(a => a.name)
      if (owner) names.push(owner.name)
      withheld.push('Withheld alias ' + alias + ' for ' + names.join(' / '))
    } else answer.aliases.push(alias)
  }

  type Ranked = Pick<Answer, 'name' | 'tier'>
  const compare = (a: Ranked, b: Ranked) =>
    scoring.indexOf(a.tier) - scoring.indexOf(b.tier) ||
    (frequencies.get(normalize(b.name)) ?? -1) - (frequencies.get(normalize(a.name)) ?? -1) ||
    a.name.localeCompare(b.name, 'en')
  question.answers.push(...additions.sort(compare))
  for (const a of question.answers) {
    if (!scoring.includes(a.tier)) issues.push('Invalid tier for ' + a.name)
    if (tiers.indexOf(a.tier) >= 4 && !a.note?.trim().match(/\S.*\.$/)) issues.push(a.name + ' needs a factual note ending in a period')
  }
  const after = counts(question.answers)
  for (const t of scoring) {
    if (after.tiers[t] < 6) issues.push(t + ' needs ' + (6 - after.tiers[t]) + ' more answers')
  }
  const ranking = question.answers.map((a, index) => ({
    name: a.name, previous: base.answers[index]?.tier, awarded: a.tier, points: points[tiers.indexOf(a.tier)],
    ...(recommendations.get(normalize(a.name)) ?? { tier: a.tier, reason: 'Existing tier' })
  })).sort(compare)
  const report = {
    ready: !issues.length, before: counts(base.answers), after,
    pending: rows.filter(r => r.status === 'review').length,
    rejected: rows.filter(r => r.status === 'rejected').length,
    issues, withheld, ranking
  }
  return { question, report }
}
