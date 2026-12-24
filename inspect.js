import {readFileSync} from 'node:fs'
import {check,firstMatch} from './docs/quote.js'
import {catalog,requests,proposals} from './docs/data.js'

const [job,mode='model',date='2026-12-15']=process.argv.slice(2)
if(!job||!['model','first'].includes(mode)) {
  console.error('node inspect.js R12 model 2026-12-15 | node inspect.js - model < example.json')
  process.exitCode=2
}else{
  let request,proposal
  if(job==='-') {
    const raw=readFileSync(0,'utf8').replace(/^\uFEFF/,'')
    if(raw.length>40000)throw new Error('Example too large')
    const input=JSON.parse(raw)
    request=input.request
    proposal=input.proposal
  }else{
    request=requests.find(r=>r.id===job)
    proposal=proposals.find(r=>r.id===job)
  }
  if(!request)throw new Error('Unknown example')
  if(mode==='first')proposal=firstMatch(request)
  const result=check(request,proposal,catalog,{asOf:date})
  console.log(JSON.stringify({id:request.id,asOf:date,currency:'MXN',amounts:'cents',...result},null,2))
}
