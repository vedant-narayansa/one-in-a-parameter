import { afterEach, describe, expect, it, vi } from 'vitest'
import { bank, match, type Prompt } from '../src/lib/matching'
import { candidate, compile, scoring, type Candidate } from '../scripts/bank/compile'
import { discover, related, suggest } from '../scripts/bank/discover'
import example from '../scripts/bank/example.json'

const blank: Prompt = { ...bank[0], id: 'new', answers: [] }
const verified: Candidate = {
  name: 'Alpha', status: 'verified', source: 'Test catalog', date: '2026-12-29',
  fact: 'Listed as eligible.', note: 'Appears in the catalog.', tier: 'Common'
}

describe('answer bank generation', () => {
  it('preserves every existing bank when no candidates are verified', () => {
    for (const p of bank) {
      const { question, report } = compile(p, [{ name: 'Unknown', aliases: ['LLM'] }])
      expect(question).toEqual(p)
      expect(report.issues).toEqual([])
      expect(report.pending).toBe(1)
    }
  })

  it('merges a sourced expansion once, with the expected gameplay score', () => {
    const published = bank.find(p => p.id === example.promptId)!
    // Recreate the pre-import state even after the example is in the game.
    const old = { ...published, answers: published.answers.filter(a => a.name !== example.candidates[0].name) }
    const rows = example.candidates as Candidate[]
    const { question, report } = compile(old, rows)
    expect(report.ready).toBe(true)
    expect(question.answers.slice(0, -1)).toEqual(old.answers)
    expect(match(question, 'XGLM 564M')).toMatchObject({ name: 'XGLM', tier: 'Deep' })
    expect(compile(question, rows).question).toEqual(question)
  })

  it('merges aliases by identity, reserving canonical keys and withholding shared names', () => {
    const rows = [
      { ...verified, aliases: ['XY', 'The Beta', 'Alpha-1', '!!!', 'x'.repeat(101)] },
      { ...verified, name: 'ÁLPHA', aliases: ['Alpha 1', 'First'] },
      { ...verified, name: 'Beta', aliases: ['X.Y.'] }
    ]
    const { question, report } = compile(blank, rows)
    expect(question.answers.map(a => a.aliases)).toEqual([['Alpha-1', 'First'], []])
    expect(report.withheld).toHaveLength(4)
    expect(match(question, 'XY')).toBeNull()
    expect(match(question, 'Beta')?.name).toBe('Beta')
    expect(compile(blank, [...rows].reverse()).question.answers.every(a => !a.aliases.includes('X.Y.'))).toBe(true)
  })

  it('holds canonical collisions and conflicting source decisions for review', () => {
    const original = { ...blank, answers: [{ ...bank[0].answers[0], name: 'C', aliases: ['Lang'] }] }
    const { question, report } = compile(original, [
      { ...verified, name: 'C++' }, { ...verified, name: 'Lang' },
      verified, { ...verified, status: 'rejected' }
    ])
    expect(question).toEqual(original)
    expect(report.issues.join(' ')).toMatch(/C\+\+.*Lang.*Conflicting/)
    expect(report.ready).toBe(false)
  })

  it('requires evidence, a real lookup date, playable tiers and high-tier notes', () => {
    const { question, report } = compile(blank, [
      { ...verified, source: '' }, { ...verified, date: '2026-02-30' },
      { ...verified, fact: '' }, { ...verified, name: 'Beta', tier: 'Deep', note: '' },
      { ...verified, name: 'Gamma', status: 'rejected' }
    ])
    expect(question.answers.map(a => a.name)).toEqual(['Beta'])
    expect(report.ready).toBe(false)
    expect(report.issues.filter(i => i.includes('lookup date'))).toHaveLength(3)
    expect(report.issues).toContain('Beta needs a factual note ending in a period')
    expect(report.issues).toContain('Deep needs 5 more answers')
    expect(() => candidate({ name: 'Gamma', tier: 'Miss' })).toThrow(/tier/)
    expect(() => candidate({ name: 'Gamma', frequency: -1 })).toThrow(/frequency/)
  })

  it('uses relative frequency, ties, and editorial overrides independently of verification', () => {
    const rows = Array.from({ length: 30 }, (_, i) =>
      ({ ...verified, name: 'Record ' + i, tier: undefined, frequency: Math.floor(i / 6) }))
    const { question, report } = compile(blank, [...rows, { ...rows[0], frequency: 0 }])
    expect(report.ready).toBe(true)
    expect(report.after.answers).toBe(30)
    expect(question.answers.filter((_, i) => i % 6 === 0).map(a => a.tier)).toEqual(scoring)
    const override = { ...verified, name: 'Record 0', reason: 'Familiar in this context' }
    const proposed = compile(question, [override])
    expect(proposed.question).toEqual(question)
    expect(proposed.report.ranking.find(r => r.name === override.name)).toMatchObject({
      tier: 'Common', awarded: 'One in a Parameter', reason: override.reason
    })
    expect(compile(question, [override], true).report.issues).toContain('One in a Parameter needs 1 more answers')
  })

  it('treats related questions and their evidence ledgers as unverified leads', () => {
    const sources = related(bank[0], bank)
    expect(sources[0].id).toBe('ai-models')
    const rows = discover(bank[0], sources, 'src/data/prompts')
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.every(r => r.status === 'review' && r.source)).toBe(true)
    expect(compile(bank[0], rows).question).toEqual(bank[0])
  })
})

describe('optional AI discovery', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('never accepts AI-provided approval or citations', async () => {
    const content = JSON.stringify({ answers: [verified] })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ choices: [{ finish_reason: 'stop', message: { content } }] })))
    const rows = await suggest(blank, 'test-key')
    expect(rows[0]).toMatchObject({ status: 'review', source: '', date: '' })
    expect(compile(blank, rows).question.answers).toEqual([])
  })

  it('reports missing credentials and incomplete generations', async () => {
    await expect(suggest(blank, undefined)).rejects.toThrow(/OPENAI_API_KEY/)
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ choices: [{ finish_reason: 'length' }] })))
    await expect(suggest(blank, 'test-key')).rejects.toThrow(/incomplete/)
  })
})
