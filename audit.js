import {check,firstMatch,fields,withStock} from './docs/quote.js'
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

// Compare eligibility for review separately from field extraction. All trials reuse the same messages.
function comparisonAt(asOf){
 const trials=requests.map(request=>{
   const key=keys.find(k=>k.id===request.id),candidate=saved(request)
   const evaluate=(proposal,inventory=catalog)=>check(request,proposal,inventory,{asOf})
   const model=evaluate(candidate)
   // One stock adjustment per distinct code, starting with the original catalog for every request.
   const needs=new Map(model.lines.filter(line=>line.issues.includes('stock'))
     .map(line=>[line.code,line.requested]))
   let adjusted=catalog
   for(const [code,quantity] of needs)adjusted=withStock(adjusted,code,quantity)
   return {id:request.id,firstMessage:evaluate(firstMatch(request)).total,
     model:model.total,reference:evaluate(key).total,reasons:model.reasons,
     stockOnly:needs.size?evaluate(candidate,adjusted).total:model.total}
 })
 const ids=predicate=>trials.filter(predicate).map(t=>t.id)
 const tally=method=>{
   const suggestions=trials.filter(t=>t[method]!==null).length
   return {suggestions,paused:trials.length-suggestions}
 }
 const reasons=Object.fromEntries(['stock','price','catalog'].map(reason=>[reason,{
   affected:trials.filter(t=>t.reasons.includes(reason)).length,
   only:ids(t=>t.reasons.length===1&&t.reasons[0]===reason)
 }]))
 return {asOf,cases:trials.length,firstMessage:tally('firstMessage'),model:tally('model'),
   reference:tally('reference'),onlyModel:ids(t=>t.model!==null&&t.firstMessage===null),
   onlyFirst:ids(t=>t.firstMessage!==null&&t.model===null),
   differingAmounts:ids(t=>t.model!==null&&t.firstMessage!==null&&t.model!==t.firstMessage),
   modelDiffersFromReference:ids(t=>t.model!==t.reference),reasons,
   simulatedStock:{...tally('stockOnly'),newlyAvailable:ids(t=>t.model===null&&t.stockOnly!==null)}}
}

function audit(args){
 if(args.length===1&&args[0]==='--cuts'){
   return {cuts:['2026-11-30','2026-12-15','2027-01-01'].map(comparisonAt)}
 }
 if(args.length)throw new Error('Use node audit.js or node audit.js --cuts')
 return {development:compare(batch(/^[RL]/)),challenge:compare(batch(/^[XY]/)),
   replay:requests.map(t=>{const p=check(t,saved(t),catalog);return {id:t.id,state:p.state,total:p.total,reasons:p.reasons}})}
}
console.log(JSON.stringify(audit(process.argv.slice(2)),null,2))
