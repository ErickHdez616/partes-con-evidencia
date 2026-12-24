import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {defaults,bounds,readInteger,integer,forecast,perBatch,example,studyPlan,assess,cost,comparison,serializeRows} from '../docs/valor/model.js'
import {trace,dates} from '../docs/valor/trace.js'
import {catalog,requests,proposals} from '../docs/data.js'
import {check} from '../docs/quote.js'
import {keys} from './reference.js'

const simulated=values=>{
  const options={...defaults,...values}
  return cost(forecast(options),options)
}
test('20 affected versus four, including a three-month horizon',()=>{
  assert.deepEqual(simulated({}),{
    state:'short',volume:40,target:1334,seconds:60,gross:15000,cost:500000,net:-485000
  })
  assert.deepEqual(simulated({helped:20}),{
    state:'short',volume:40,target:267,seconds:300,gross:75000,cost:500000,net:-425000
  })
  assert.equal(simulated({helped:4,volume:1333}).net,-125)
  assert.equal(simulated({helped:4,volume:1334}).net,250)
  assert.equal(simulated({helped:20,volume:267}).net,625)
})
test('One minute of review on every order cancels the average minute',()=>{
  assert.deepEqual(simulated({review:60}),{
    state:'no-gain',volume:40,target:null,seconds:0,gross:0,cost:500000,net:-500000
  })
  assert.equal(simulated({review:59}).gross,250)
  assert.equal(simulated({review:59}).target,80000)
  assert.equal(simulated({review:61}).gross,-500)
})
test('Charge all time added and do not discount it for low reuse',()=>{
  for(const reuse of [0,25,50,100]){
    assert.equal(simulated({review:120,reuse}).net,-530000)
    assert.equal(simulated({review:120,reuse}).target,null)
  }
  assert.equal(simulated({reuse:0}).gross,0)
  assert.equal(simulated({reuse:0}).state,'no-gain')
})
test('Include support three times and round only for display',()=>{
  assert.deepEqual(simulated({setup:0,monthly:50}),{
    state:'equal',volume:40,target:40,seconds:60,gross:15000,cost:15000,net:0
  })
  assert.equal(simulated({setup:0,monthly:0}).target,1)
  assert.equal(simulated({setup:0,monthly:0,minutes:0}).target,null)
  assert.equal(simulated({setup:0,monthly:0,minutes:0}).state,'no-gain')
  const c=cost({n:39,delta:1},{...defaults,hourly:1,reuse:1,monthly:50000,setup:200000})
  assert.equal(c.target,1638000000000)
  assert.equal(c.gross,0)
  assert.equal(c.state,'short')
  assert.equal(cost({n:20,delta:1},{...defaults,volume:1,hourly:120,reuse:100}).gross,1)
  assert.equal(cost({n:20,delta:-1},{...defaults,volume:1,hourly:120,reuse:50}).gross,-1)
})
test('Independent display rounding can split an exact half cent across zero',()=>{
  const out=cost({n:20,delta:1207},defaults)
  assert.equal(out.gross,15088)
  assert.equal(out.net,-484913)
  assert.equal(out.gross-out.cost-out.net,1)
  assert.equal(out.target,1326)
})
test('Minimum volumes use the unrounded amounts on both sides',()=>{
  for(const helped of [1,3,5,11,20])for(const hourly of [17,150,284]){
    const c=simulated({helped,hourly})
    assert.ok(c.target>=1)
    assert.ok(['equal','above'].includes(simulated({volume:c.target,helped,hourly}).state))
    assert.equal(simulated({volume:c.target-1,helped,hourly}).state,'short')
  }
})
test('Time and costs have bounded whole-number inputs',()=>{
  for(const [k,[a,b]] of Object.entries(bounds)){
    for(const x of ['',' ',a+'e0',a+'.00','01',String(a)+' ','-0','+1','1/2',false,null])assert.throws(()=>readInteger(k,x))
    for(const x of [a,b])assert.equal(readInteger(k,''+x),x)
    for(const x of [a-1,b+1,2.3,NaN,null,undefined,Infinity,[]])assert.throws(()=>integer(k,x))
  }
  assert.throws(()=>integer('toString',0))
  for(const batch of [null,{}, {n:20,delta:1.1},{n:1,delta:0},{n:39,delta:7201*39}])assert.throws(()=>cost(batch,defaults))
  for(const [n,h] of [[19,1],[0,0],[20,21],[39,40],[39,'2'],[39,-1]])assert.throws(()=>perBatch(n,h,0,0))
})
test('All 21 exposure levels are monotone and none is compulsory',()=>{
  for(const review of [0,61,600])for(const reuse of [0,50,100]){
    const list=comparison({...defaults,review,reuse})
    assert.deepEqual(list.map(r=>r.helped),Array.from({length:21},(_,i)=>i))
    for(const [i,r] of list.entries())if(i>0){
      assert.ok(list[i-1].net<=r.net)
      if(list[i-1].target!==null)assert.ok(r.target!==null&&r.target<=list[i-1].target)
    }
  }
})
test('A full, balanced example keeps the loss and nets twenty minutes',()=>{
  const report=assess(example())
  assert.deepEqual(report.byOrder,{sheet:600,trial:600})
  assert.deepEqual(report.batch,{n:20,delta:1200})
  assert.equal(report.sheet-report.trial,1200)
  assert.deepEqual([report.gains,report.ties,report.losses],[5,14,1])
  assert.equal(report.done,20)
  assert.equal(report.state,'complete')
  assert.deepEqual(cost(report.batch,defaults),simulated({}))
  assert.deepEqual(cost(report.batch,{...defaults,review:420}),simulated({}))
})
test('Blank, partial and invalid results cannot produce a price',()=>{
  assert.equal(assess(studyPlan()).done,0)
  for(const i of [0,10,19])for(const field of ['sheet','trial','grade']){
    const rows=example()
    rows[i][field]=field==='grade'?'pending':null
    const a=assess(rows)
    assert.equal(a.state,'missing')
    assert.equal(a.done,19)
    assert.equal(a.batch,null)
    assert.throws(()=>cost(a.batch,defaults))
  }
  for(const grade of ['sheet','trial','both']){
    const rows=example()
    rows[1].grade=grade
    rows[10].trial=null
    assert.equal(assess(rows).state,'hold')
    assert.equal(assess(rows).flags,1)
    assert.equal(assess(rows).batch,null)
  }
})
test('Reject shifted, duplicated or unknown rows even in a completed table',()=>{
  for(const wrong of [{id:1},{id:'9'},{first:'sheet'},{grade:'yes'},{sheet:0},{trial:0},{sheet:7201},{trial:1.2},{grade:'=1'}]){
    const rows=example()
    Object.assign(rows[1],wrong)
    assert.throws(()=>assess(rows))
    assert.throws(()=>serializeRows(rows))
  }
  for(const rows of [example().slice(1),example().reverse(),[...example(),...example()],Array(20),{}])assert.throws(()=>assess(rows))
})
test('Reconstruct a balanced worksheet without unstructured data',()=>{
  for(const rows of [studyPlan(),example()]){
    rows[2].message='No extra fields'
    const {state,csv}=serializeRows(rows)
    const lines=csv.trimEnd().split('\r\n')
    assert.equal(lines.length,21)
    assert.ok(!csv.includes('extra'))
    const parsed=lines.slice(1).map(line=>{
      const [id,first,a,b,grade]=line.split(',')
      return {id:+id,first,sheet:a?+a:null,trial:b?+b:null,grade}
    })
    assert.deepEqual(assess(parsed),assess(rows))
    assert.equal(assess(rows).state,state)
  }
})
test('The quote ledger is recomputed from both methods at all three dates',()=>{
  const prior=JSON.parse(execFileSync(process.execPath,['audit.js','--cuts'],{encoding:'utf8'})).cuts
  for(const [j,cut] of prior.entries()){
    const out=trace(cut.asOf)
    assert.equal(out.n,39)
    assert.equal(out.assisted,cut.model.suggestions)
    assert.equal(out.baseline,cut.firstMessage.suggestions)
    assert.deepEqual(out.extra,cut.onlyModel)
    assert.deepEqual(out.different,[])
    assert.deepEqual(out.removed,[])
    assert.equal(out.extra.length,[3,2,0][j])
    for(const req of requests){
      const price=arr=>check(req,arr.find(t=>t.id===req.id),catalog,{asOf:cut.asOf}).total
      assert.equal(price(proposals),price(keys))
    }
  }
  assert.deepEqual(trace(dates[1]).extra.sort(),['L10','R12'])
  assert.throws(()=>trace('2026-12-07'))
})
test('Additional drafts change the scenario, not the observed handling time',()=>{
  const all=dates.map(d=>{const x=trace(d);return cost(perBatch(x.n,x.extra.length,5,0),defaults)})
  assert.deepEqual(all.map(r=>r.gross),[5769,3846,0])
  assert.deepEqual(all.map(r=>r.target),[3467,5200,null])
  assert.equal(cost(perBatch(39,2,5,16),defaults).target,null)
})
