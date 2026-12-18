import { describe, expect, it } from 'vitest'
import { bank, codes, distance, draw, match, normalize, points, tiers, type Prompt } from '../src/lib/matching'

describe('prompt integrity', () => {
  it('has fifteen or more unique prompts and the prescribed tiers', () => {
    expect(bank.length).toBeGreaterThanOrEqual(15)
    expect(new Set(bank.map(p => p.id)).size).toBe(bank.length)
    expect(points).toEqual([0, 1, 2, 4, 7, 15])
    expect(codes).toEqual(['00','L1','L2','L4','L7','1T'])
  })
  for (const prompt of bank) it(prompt.id, () => {
    for (const key of [prompt.id, prompt.prompt, prompt.category, prompt.constraint]) expect(key.trim()).toBeTruthy()
    for (const tier of tiers.slice(1)) {
      expect(prompt.answers.filter(a => a.tier === tier).length).toBeGreaterThanOrEqual(6)
    }
    for (const a of prompt.answers) {
      expect(tiers.slice(1)).toContain(a.tier)
      if (tiers.indexOf(a.tier) >= 4) expect(a.note).toMatch(/\.$/)
      for (const name of [a.name, ...a.aliases]) {
        expect(normalize(name)).toBeTruthy()
        expect(match(prompt, name)).toBe(a)
      }
    }
  })
})

it('avoids repeats across run boundaries and within a crossing run', () => {
  let queue:string[] = []
  const sequence:Prompt[] = []
  for (let i = 0; i < bank.length; i++) {
    const result = draw(queue)
    queue = result.queue
    expect(new Set(result.run).size).toBe(7)
    sequence.push(...result.run)
  }
  while (sequence.length) expect(new Set(sequence.splice(0, bank.length)).size).toBe(bank.length)
})

it('normalizes aliases and scores transpositions as single edits', () => {
  expect(normalize('  The Rôtary/Position-Embedding! ')).toBe('rotarypositionembedding')
  expect(distance('ca','abc')).toBe(2)
  expect(match(bank.find(p => p.id === 'tuning')!, 'low rank/adaptation')?.name).toBe('LoRA')
  expect(match(bank.find(p => p.id === 'tokens')!, 'Rotary Position Embedding')?.name).toBe('RoPE')
})
it('rejects tied guesses and short typos, preferring exact names', () => {
  const p:Prompt = {...bank[0],answers:['Adam','Adan','CNN','Longmodel'].map(name=>({name,tier:'Common',aliases:[]}))}
  expect(match(p,'Adas')).toBeNull()
  expect(match(p,'Adan')?.name).toBe('Adan')
  expect(match(p,'RNN')).toBeNull()
  expect(match(p,'Aadm')?.name).toBe('Adam')
  expect(match(p,'Lnogmodle')?.name).toBe('Longmodel')
  expect(match(p,'Lnogmodxx')).toBeNull()
})
