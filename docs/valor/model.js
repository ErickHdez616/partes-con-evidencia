/* Whole seconds, whole input pesos. Compare the two workflows on the same cases.
 * No invoice values, names, tax rules, model calls or real customer records. */
export const defaults=Object.freeze({
  volume:40, hourly:150, reuse:50, setup:5000, monthly:0, helped:4, minutes:5, review:0
})
export const bounds=Object.freeze({
  volume:[1,100000],hourly:[1,10000],reuse:[0,100],setup:[0,200000],monthly:[0,50000],
  helped:[0,20],minutes:[0,60],review:[0,600],elapsed:[1,7200]
})
export const grades=Object.freeze(['pending','ok','sheet','trial','both'])
export const integer=(name,x)=>{
  const range=Object.hasOwn(bounds,name)&&bounds[name]
  if(!range||!Number.isSafeInteger(x)||x<range[0]||x>range[1])throw new RangeError(name)
  return x
}
export function readInteger(name,x){
  if(typeof x!=='string'||!/^(?:0|[1-9][0-9]{0,5})$/.test(x))throw new RangeError(name)
  return integer(name,Number(x))
}
function fields(obj,names){
  for(const k of names)integer(k,obj[k])
}
export function forecast(input){
  fields(input,['helped','minutes','review'])
  return perBatch(20,input.helped,input.minutes,input.review)
}
export function perBatch(size,helped,minutes,review){
  if(![20,39].includes(size)||!Number.isSafeInteger(helped)||helped<0||helped>size)throw new RangeError('frequency')
  integer('minutes',minutes);integer('review',review)
  return Object.freeze({n:size,delta:helped*minutes*60-size*review})
}
export function studyPlan(){
  return Array.from({length:20},(_,i)=>({id:i+1,first:i%2?'trial':'sheet',sheet:null,trial:null,grade:'pending'}))
}
export function example(){
  // Four five-minute improvements, one one-minute gain and one one-minute loss.
  // The two order groups each save ten minutes over ten examples.
  return studyPlan().map(row=>{
    const baseline=415+(row.id*97)%212
    const change=[3,8,14,19].includes(row.id)?300:row.id===4?60:row.id===16?-60:0
    return {...row,sheet:baseline,trial:baseline-change,grade:'ok'}
  })
}
export function assess(rows){
  if(!Array.isArray(rows)||rows.length!==20)throw new RangeError('shape')
  let done=0,flags=0,sheet=0,trial=0,gains=0,losses=0,ties=0
  const byOrder={sheet:0,trial:0}
  for(const [i,row] of rows.entries()){
    if(!row||row.id!==i+1||row.first!==(i%2?'trial':'sheet')||!grades.includes(row.grade))throw new RangeError('metadata')
    for(const k of ['sheet','trial'])if(row[k]!==null)integer('elapsed',row[k])
    if(!['ok','pending'].includes(row.grade))flags++
    if(row.sheet===null||row.trial===null||row.grade==='pending')continue
    done++
    sheet+=row.sheet;trial+=row.trial
    const d=row.sheet-row.trial
    if(d>0)gains++
    else if(d<0)losses++
    else ties++
    byOrder[row.first]+=d
  }
  const state=flags?'hold':done<20?'missing':'complete'
  const batch=state==='complete'?Object.freeze({n:20,delta:sheet-trial}):null
  return {state,done,flags,gains,losses,ties,byOrder,sheet,trial,batch}
}
const ceil=(a,b)=>(a+b-1n)/b
function cents(a,b){
  const abs=a<0n?-a:a
  return Number((a<0n?-1n:1n)*((2n*abs+b)/(2n*b)))
}
export function cost(batch,input){
  if(!batch||![20,39].includes(batch.n)||!Number.isSafeInteger(batch.delta)||Math.abs(batch.delta)>7200*batch.n)throw new RangeError('batch')
  fields(input,['volume','hourly','reuse','setup','monthly'])
  const {volume,hourly,reuse,setup,monthly}=input
  const den=BigInt(batch.n)*3600n
  // Multiplying by 100 for cents cancels the denominator of the reuse percentage.
  // Extra work carries the full labor cost, even if no saved time could be reused.
  const benefit=3n*BigInt(batch.delta)*BigInt(hourly)*BigInt(batch.delta<0?100:reuse)
  const fixed=100n*BigInt(setup+3*monthly)
  const value=benefit*BigInt(volume),net=value-fixed*den
  const state=benefit<=0n?'no-gain':net<0n?'short':net===0n?'equal':'above'
  const target=benefit<=0n?null:Number(ceil(fixed*den,benefit)||1n)
  return {state,volume,target,seconds:batch.delta/batch.n,
    gross:cents(value,den),cost:Number(fixed),net:cents(net,den)}
}
export function comparison(input){
  fields(input,['helped','minutes','review'])
  return Array.from({length:21},(_,helped)=>({helped,...cost(forecast({...input,helped}),input)}))
}
export function serializeRows(rows){
  const a=assess(rows)
  const content=['case,first,sheet_seconds,trial_seconds,review']
  for(const r of rows)content.push([r.id,r.first,r.sheet??'',r.trial??'',r.grade].join(','))
  return {state:a.state,csv:content.join('\r\n')+'\r\n'}
}
