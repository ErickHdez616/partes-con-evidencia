import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import {check,fields,firstMatch,withStock,witnesses} from '../docs/quote.js'
import {catalog,requests,proposals} from '../docs/data.js'

const options={cwd:new URL('../',import.meta.url),encoding:'utf8'}
const cli=(...args)=>JSON.parse(execFileSync(process.execPath,args,options))
const find=(items,id)=>items.find(x=>x.id===id)
const inspect=(id,products=catalog,asOf='2026-12-15')=>
  check(find(requests,id),find(proposals,id),products,{asOf})
const cuts=cli('audit.js','--cuts').cuts

test('X01 reveals the two separate unit prices only after the fourth C0-09 is available',()=>{
  const before=inspect('X01')
  assert.deepEqual(before.reasons,['stock'])
  assert.deepEqual(before.lines.map(x=>[x.code,x.requested,x.stock]),[['CO-09',3,10],['C0-09',4,3]])
  assert.ok(before.lines.every(x=>x.unitPrice===null&&x.subtotal===null))
  const after=inspect('X01',withStock(catalog,'C0-09',4))
  assert.deepEqual(after.lines.map(x=>[x.unitPrice,x.subtotal]),[[15875,47625],[79090,316360]])
  assert.equal(after.total,363985)
  assert.equal(inspect('X01',withStock(catalog,'CO-09',100)).total,null)
})

test('X03 accounts for seven right parts and a separate left part',()=>{
  for(const [stock,short] of [[3,4],[5,2],[6,1]]){
    const result=inspect('X03',withStock(catalog,'HX-014R',stock))
    assert.equal(result.total,null)
    const right=result.lines.filter(x=>x.code==='HX-014R')
    assert.equal(right.length,2)
    assert.ok(right.every(x=>x.requested===7&&x.requested-x.stock===short))
    assert.ok(result.lines.every(x=>x.unitPrice===null&&x.subtotal===null))
  }
  const full=inspect('X03',withStock(catalog,'HX-014R',7))
  assert.deepEqual(full.lines.map(x=>[x.code,x.subtotal]),[
    ['HX-014R',124000],['HX-014L',30425],['HX-014R',93000]
  ])
  assert.equal(full.total,7*31000+30425)
  assert.equal(inspect('X03').lines[0].stock,3)
})

test('one stock simulation requires a unique exact code and a whole number within the control range',()=>{
  const copy=structuredClone(catalog)
  for(const value of [-1,0.5,'7',1000,null,Infinity,NaN])
    assert.throws(()=>withStock(catalog,'HX-014R',value),RangeError)
  assert.throws(()=>withStock(catalog,'HX-014',7),RangeError)
  assert.throws(()=>withStock([...catalog,catalog[1]],'HX-014R',7),RangeError)
  for(const stock of [0,999])assert.equal(withStock(catalog,'HX-014R',stock)[1].stock,stock)
  assert.deepEqual(catalog,copy)
})

test('the CLI labels a simulated stock change and refuses an unrelated item',()=>{
  const view=cli('inspect.js','X03','model','2026-12-15','--stock','HX-014R','7')
  assert.deepEqual(view.simulatedStock,{code:'HX-014R',original:3,available:7})
  assert.equal(view.total,247425)
  const failed=spawnSync(process.execPath,['inspect.js','X03','model','2026-12-15','--stock','CO-09','7'],options)
  assert.equal(failed.status,2)
  assert.equal(failed.stdout,'')
})

test('literal evidence can have several locations even in a correctly transcribed field',()=>{
  let verified=0,ambiguous=0
  for(const p of proposals){
    const request=find(requests,p.id)
    for(const line of p.lines)for(const field of fields){
      if(line[field]===null)continue
      const where=witnesses(request.messages,field,line[field])
      assert.ok(where.length>0)
      for(const w of where)assert.equal(request.messages[w.message].slice(w.start,w.end),line[field])
      verified++
      if(where.length>1)ambiguous++
    }
  }
  assert.deepEqual({verified,ambiguous},{verified:191,ambiguous:17})
})

test('field agreement and price eligibility measure separate outcomes',()=>{
  const {development:a,challenge:b}=cli('audit.js')
  const sum=(method,field)=>a[method][field]+b[method][field]
  assert.equal(sum('firstMessage','complete'),18)
  assert.equal(sum('model','complete'),38)
  assert.equal(sum('model','rows'),45)
  assert.equal(sum('model','provided'),192)
  assert.equal(sum('model','exactValues'),191)
  assert.equal(sum('model','exactNulls'),123)
  assert.equal(sum('firstMessage','suggestions'),6)
  assert.equal(sum('model','suggestions'),8)
  assert.equal(sum('model','paused'),31)
  assert.deepEqual(a.firstMessage.exceptions,['R12','L10'])
  for(const id of ['R12','L10']){
    const q=find(requests,id)
    assert.equal(check(q,firstMatch(q),catalog).total,null)
    assert.equal(inspect(id).total,id==='R12'?171200:245897)
  }
})

test('replaying the same 39 requests at each cut isolates the effect of price dates',()=>{
  assert.deepEqual(cuts.map(c=>[c.asOf,c.cases,c.firstMessage.suggestions,c.model.suggestions,c.onlyModel]),[
    ['2026-11-30',39,6,9,['R07','R12','L10']],
    ['2026-12-15',39,6,8,['R12','L10']],
    ['2027-01-01',39,0,0,[]]
  ])
  for(const c of cuts){
    for(const method of [c.firstMessage,c.model,c.reference,c.simulatedStock])
      assert.equal(method.suggestions+method.paused,39)
    assert.deepEqual(c.model,c.reference)
    assert.deepEqual(c.modelDiffersFromReference,[])
    assert.deepEqual(c.onlyFirst,[])
    assert.deepEqual(c.differingAmounts,[])
  }
})

test('removing a stock shortage per request cannot renew an expired tariff',()=>{
  assert.deepEqual(cuts[1].reasons.catalog,{affected:16,only:['L11','Y01']})
  assert.deepEqual(cuts[1].reasons.price,{affected:1,only:['R07']})
  assert.deepEqual(cuts[1].simulatedStock,{suggestions:11,paused:28,newlyAvailable:['R04','X01','X03']})
  assert.deepEqual(cuts[2].simulatedStock,{suggestions:0,paused:39,newlyAvailable:[]})
  assert.equal(cuts[2].reasons.stock.affected,3)
  assert.deepEqual(cuts[2].reasons.stock.only,[])
})
