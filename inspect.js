import {readFileSync} from 'node:fs'
import {check,firstMatch,withStock} from './docs/quote.js'
import {catalog,requests,proposals} from './docs/data.js'

function inspect(args){
  const [job,mode='model',date='2026-12-15',...flags]=args
  if(!job||!['model','first'].includes(mode))
    throw new Error('Use node inspect.js X03 model 2026-12-15 [--stock HX-014R 5] or node inspect.js - model')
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
  const base=check(request,proposal,catalog,{asOf:date})
  const meta={id:request.id,asOf:date,currency:'MXN',amounts:'cents'}
  if(!flags.length)return {...meta,...base}
  const [flag,code,n]=flags
  if(flags.length!==3||flag!=='--stock'||!/^(0|[1-9]\d{0,2})$/.test(n))
    throw new Error('Use --stock CODE QUANTITY with a whole number from 0 to 999')
  const target=base.lines.find(line=>line.code===code&&line.stock!==null&&line.requested!==null)
  if(!target)throw new Error('Choose a code with a known quantity and matching unit in this request')
  const simulatedStock={code,original:target.stock,available:Number(n)}
  const local=withStock(catalog,code,simulatedStock.available)
  return {...meta,simulatedStock,...check(request,proposal,local,{asOf:date})}
}

try{
  console.log(JSON.stringify(inspect(process.argv.slice(2)),null,2))
}catch(error){
  console.error(error instanceof SyntaxError?'Invalid JSON example':error.message)
  process.exitCode=2
}
