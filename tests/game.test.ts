// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { fireEvent, screen } from '@testing-library/react'
import { mount } from '../src/lib/game'
import { bank } from '../src/lib/matching'

let dispose: (()=>void)|undefined
afterEach(() => {
  dispose?.()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  localStorage.clear()
})
it('retries, evaluates on timeout, locks review for five seconds and persists the run', () => {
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
  fireEvent.click(screen.getByText('Start Run'))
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
})
