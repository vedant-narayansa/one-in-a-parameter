import { afterEach, expect, it, vi } from 'vitest'
import { POST } from '../src/app/api/judge/route'

const ask = (guess:string) => POST(new Request('http://localhost/api/judge', {
  method: 'POST', body: JSON.stringify({promptId:'activation',guess})
})).then(r => r.json())

afterEach(()=>{
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

it('works offline without calling a provider',async()=>{
  vi.stubEnv('OPENAI_API_KEY','')
  const fetcher=vi.fn()
  vi.stubGlobal('fetch',fetcher)
  expect(await ask('mystery')).toMatchObject({valid:false,canonicalName:null,tier:null})
  expect(fetcher).not.toHaveBeenCalled()
})

it('caches by normalized answer and falls back if the judge is down',async()=>{
  vi.stubEnv('OPENAI_API_KEY','mock')
  const result={valid:true,canonicalName:'Squareplus',tier:'Deep',reason:'Smooth approximation to ReLU.'}
  const fetcher=vi.fn().mockResolvedValueOnce(Response.json({choices:[{message:{content:JSON.stringify(result)}}]})).mockRejectedValue(new Error('offline'))
  vi.stubGlobal('fetch',fetcher)
  expect(await ask('Squareplus')).toEqual(result)
  expect(await ask('the square-plus')).toEqual(result)
  expect(fetcher).toHaveBeenCalledTimes(1)
  expect((await ask('other')).valid).toBe(false)
})
