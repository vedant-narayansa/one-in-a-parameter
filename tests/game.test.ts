// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { fireEvent, screen } from '@testing-library/react'
import { mount } from '../src/lib/game'
import { dailyRun, schedule } from '../src/lib/daily'
import { bank } from '../src/lib/matching'

let dispose: (()=>void)|undefined
afterEach(() => {
  dispose?.()
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  localStorage.clear()
})
function setup() {
  let now = 0
  let frame:FrameRequestCallback
  vi.spyOn(performance,'now').mockImplementation(()=>now)
  vi.stubGlobal('requestAnimationFrame',(f:FrameRequestCallback)=>{ frame=f; return 1 })
  vi.stubGlobal('cancelAnimationFrame',vi.fn())
  vi.stubGlobal('scrollTo',vi.fn())
  vi.stubGlobal('ResizeObserver',class {observe(){} disconnect(){}})
  vi.stubGlobal('matchMedia',()=>({matches:true}))
  vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(null)
  const advance=(ms:number)=>{now+=ms;frame(now)}
  dispose=mount(document.body,false)
  return advance
}
it('retries, evaluates on timeout, locks review for five seconds and persists the run', () => {
  const advance = setup()
  fireEvent.click(screen.getByText('Unlimited'))
  for(let i=0;i<7;i++){
    const box=screen.getByRole('textbox') as HTMLInputElement
    expect(document.activeElement).toBe(box)
    advance(1000)
    fireEvent.input(box,{target:{value:'zzzzzzzzzz'}})
    fireEvent.submit(box.form!)
    expect(screen.getByRole('status').textContent).toContain('keep going')
    const p=bank.find(p=>p.prompt===screen.getByRole('heading').textContent)!
    const jackpot = p.answers.findLast(a => a.tier === 'One in a Parameter')!
    fireEvent.input(box,{target:{value:jackpot.name}})
    if(i===0) advance(25000)
    else fireEvent.submit(box.form!)
    expect(screen.getAllByRole('article')).toHaveLength(5)
    const expand=screen.getAllByText(/Expand all/)[0]
    fireEvent.click(expand)
    expect(expand.textContent).toBe('Show fewer')
    advance(4999)
    fireEvent.keyDown(document,{key:'Enter'})
    fireEvent.keyDown(document,{key:' '})
    expect((document.querySelector('#next') as HTMLButtonElement).disabled).toBe(true)
    advance(1)
    fireEvent.keyDown(document,{key:'Enter'})
  }
  expect(screen.getByText('105 Layers')).toBeTruthy()
  expect(JSON.parse(localStorage.getItem('tn.stats')!)).toMatchObject({runs:1,best:105,total:105})
  expect(document.querySelectorAll('details')).toHaveLength(7)
  fireEvent.click(screen.getByText('Play Unlimited'))
  expect(screen.getByRole('textbox')).toBeTruthy()
})

const dailyButton = () => document.querySelector<HTMLButtonElement>('#daily')!

it.each(['Daily', 'Unlimited'])('swaps the GitHub link for progress when %s starts', mode => {
  vi.useFakeTimers().setSystemTime(new Date('2027-01-01T12:00:00Z'))
  setup()
  const link = screen.getByRole('link', { name: 'GitHub' })
  const round = document.querySelector<HTMLElement>('.round')!
  const total = document.querySelector<HTMLElement>('.total')!
  expect(link.getAttribute('href')).toBe('https://github.com/vedant-narayansa/one-in-a-parameter')
  expect(round.hidden).toBe(true)
  expect(total.hidden).toBe(true)
  fireEvent.click(screen.getByText(mode))
  expect(screen.queryByRole('link', { name: 'GitHub' })).toBeNull()
  expect(round.hidden).toBe(false)
  expect(round.textContent).toContain(mode + ' 1 / 7')
  expect(round.querySelectorAll('.segments i')).toHaveLength(7)
  expect(total.hidden).toBe(false)
  expect(total.textContent).toContain('0 / 105 Layers')
})

it('assigns seven distinct valid prompts to each day through Jan 7', () => {
  const dates = Array.from({length: 8}, (_, i) => new Date(Date.UTC(2026, 11, 31 + i)).toISOString().slice(0, 10))
  expect(Object.keys(schedule)).toEqual(dates)
  for (const date of dates) {
    expect(dailyRun(date)?.map(p => p.id)).toEqual(schedule[date])
    expect(schedule[date]).toHaveLength(7)
  }
  expect(new Set(Object.values(schedule).flat()).size).toBe(56)
})

it('locks Daily on start, even after a refresh, and resets at Pacific midnight', () => {
  vi.useFakeTimers().setSystemTime(new Date('2027-01-01T07:59:59Z'))
  setup()
  expect(dailyButton().textContent).toContain('Dec 31')
  fireEvent.click(dailyButton())
  expect(screen.getByRole('heading').textContent).toBe(dailyRun('2026-12-31')![0].prompt)
  dispose!()
  dispose = mount(document.body, false)
  expect(dailyButton().disabled).toBe(true)
  expect(dailyButton().textContent).toContain('Played')
  vi.advanceTimersByTime(1000)
  expect(dailyButton().disabled).toBe(false)
  expect(dailyButton().textContent).toContain('Jan 1')
  fireEvent.click(dailyButton())
  expect(screen.getByRole('heading').textContent).toBe(dailyRun('2027-01-01')![0].prompt)
})

it('uses the shared order regardless of Unlimited history and saves zero as a completed score', () => {
  vi.useFakeTimers().setSystemTime(new Date('2027-01-07T12:00:00Z'))
  const recent = JSON.stringify(schedule['2027-01-07'])
  localStorage.setItem('tn.recent', recent)
  const advance = setup()
  fireEvent.click(dailyButton())
  for (const prompt of dailyRun('2027-01-07')!) {
    expect(screen.getByRole('heading').textContent).toBe(prompt.prompt)
    advance(26000)
    advance(5000)
    fireEvent.keyDown(document, {key:'Enter'})
  }
  expect(localStorage.getItem('tn.recent')).toBe(recent)
  expect(screen.getByText('Daily · Jan 7')).toBeTruthy()
  fireEvent.click(screen.getByText('Choose Mode'))
  expect(screen.getByRole('link', { name: 'GitHub' })).toBeTruthy()
  expect(document.querySelector('.round[hidden]')).toBeTruthy()
  expect(document.querySelector('.total[hidden]')).toBeTruthy()
  expect(dailyButton().disabled).toBe(true)
  expect(dailyButton().textContent).toContain('0 layers')
  fireEvent.click(screen.getByText('Unlimited'))
  expect(localStorage.getItem('tn.recent')).not.toBe(recent)
})

it.each(['2026-12-31T07:59:59Z', '2027-01-08T08:00:00Z'])('keeps only Unlimited playable outside the event at %s', time => {
  vi.useFakeTimers().setSystemTime(new Date(time))
  setup()
  expect(dailyButton().disabled).toBe(true)
  fireEvent.click(screen.getByText('Unlimited'))
  expect(screen.getByRole('textbox')).toBeTruthy()
})

it('rechecks a stale tab at start and keeps Unlimited playable without storage', () => {
  vi.useFakeTimers().setSystemTime(new Date('2027-01-05T12:00:00Z'))
  setup()
  localStorage.setItem('tn.daily.2027-01-05', '42')
  fireEvent.click(dailyButton())
  expect(dailyButton().disabled).toBe(true)
  vi.setSystemTime(new Date('2027-01-06T12:00:00Z'))
  window.dispatchEvent(new Event('focus'))
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Storage blocked') })
  fireEvent.click(dailyButton())
  expect(dailyButton().disabled).toBe(true)
  expect(screen.getByText(/Enable browser storage/)).toBeTruthy()
  fireEvent.click(screen.getByText('Unlimited'))
  expect(screen.getByRole('textbox')).toBeTruthy()
})
