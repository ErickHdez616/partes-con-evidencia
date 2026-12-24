import {check,firstMatch,fields} from './docs/quote.js'
import {catalog,requests,proposals} from './docs/data.js'
import {keys} from './test/reference.js'

function score(batch,candidate){
 const results={cases:batch.length,complete:0,rows:0,fields:0,matched:0,provided:0,exactValues:0,exactNulls:0,
    correctStatus:0,extras:0,suggestions:0,paused:0,exceptions:[],mismatches:[]}
 for(const request of batch){
  const key=keys.find(t=>t.id===request.id), data=candidate(request)
  if(!data)throw Error('Missing proposal '+request.id)
  const errors=[]
  if(key.status===data.status)results.correctStatus++
  else errors.push('status')
  if(key.lines.length!==data.lines.length)errors.push('length')
  results.extras+=Math.max(0,data.lines.length-key.lines.length)
  results.rows+=key.lines.length
  key.lines.forEach((line,i)=>{
    for(const f of fields){
      results.fields++
      if(line[f]!==null)results.provided++
      if(data.lines[i]?.[f]===line[f]){
        results.matched++
        if(line[f]===null)results.exactNulls++
        else results.exactValues++
      }else errors.push((i+1)+'.'+f)
    }
  })
  if(!errors.length)results.complete++
  else results.mismatches.push([request.id,errors])
  const report=check(request,data,catalog)
  if(report.total===null)results.paused++
  else results.suggestions++
  if(report.total!==check(request,key,catalog).total)results.exceptions.push(request.id)
 }
 return results
}
const saved=req=>proposals.find(t=>t.id===req.id)
const batch=pattern=>requests.filter(t=>pattern.test(t.id))
const compare=cases=>({firstMessage:score(cases,firstMatch),model:score(cases,saved)})
const output={development:compare(batch(/^[RL]/)),challenge:compare(batch(/^[XY]/)),
 replay:requests.map(t=>{const p=check(t,saved(t),catalog);return {id:t.id,state:p.state,total:p.total,reasons:p.reasons}})}
console.log(JSON.stringify(output,null,2))
