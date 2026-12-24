import test from 'node:test'
import assert from 'node:assert/strict'
import {check,mm,tariff,witnesses,firstMatch,fields} from '../docs/quote.js'
import {catalog,requests,proposals} from '../docs/data.js'
import {keys} from './reference.js'

const args=id=>[structuredClone(requests.find(r=>r.id===id)),structuredClone(proposals.find(p=>p.id===id)),structuredClone(catalog)]
const replay=id=>check(...args(id))
function alter(id,change,options={}){const [r,p,c]=args(id);change(p,c,r);return check(r,p,c,options)}
const custom=(id,text,patch={})=>{
  const r={id,messages:[text]}
  const p=firstMatch(r)
  Object.assign(p.lines[0],patch)
  return check(r,p,catalog)
}

test('distinct case ids and matched fixture sets',()=>{
 assert.equal(requests.length,39)
 assert.equal(new Set(requests.map(r=>r.id)).size,39)
 assert.deepEqual(requests.map(r=>r.id),proposals.map(p=>p.id))
 assert.deepEqual(requests.map(r=>r.id),keys.map(p=>p.id))
})
test('cent amounts for all cases that allow a draft',()=>{
 const amounts=Object.fromEntries(requests.map(t=>[t.id,replay(t.id).total]).filter(([,n])=>n!==null))
 assert.deepEqual(amounts,{R01:91275,R09:158180,R12:171200,L01:179700,L02:247996,L09:61999,L10:245897,L13:123998})
})
test('O and zero stay distinct',()=>{
 assert.equal(custom('R40','2 piezas CO-09').total,31750)
 assert.equal(custom('R41','2 piezas C0-09').total,158180)
 assert.equal(custom('R40','2 piezas CO-09',{code:'C0-09'}).total,null)
})
test('literal reference preserves a slash',()=>assert.equal(custom('R40','2 piezas LP-08/A').total,3180))
test('no shortening references',()=>{
 assert.deepEqual(witnesses(['1 pieza LP-08/A'],'code','LP-08'),[])
 assert.deepEqual(witnesses(['1 pieza HX-014L'],'code','HX-014'),[])
 assert.equal(replay('R10').total,null)
})
test('safety of literal punctuation',()=>{
 assert.equal(witnesses(['1.22 m'],'width','1.22 m').length,1)
 assert.equal(witnesses(['1a22 m'],'width','1.22 m').length,0)
})
test('no automatic entry from photo',()=>assert.ok(replay('R02').reasons.includes('photo')))
test('do not add superseded quantities',()=>assert.equal(replay('R03').lines[0].input.quantity,'6'))
test('special requests',()=>assert.ok(replay('L15').reasons.includes('special')))
test('bulky item goes to freight review',()=>assert.deepEqual(replay('R06').reasons,['freight']))
test('fit is outside this price checker',()=>assert.ok(replay('R08').reasons.includes('fit')))
test('cancellation wins even against a stale model response',()=>{
 const [r,,c]=args('R11')
 const report=check(r,firstMatch(r),c)
 assert.deepEqual(report.reasons,['cancel'])
 assert.deepEqual(report.lines,[])
})
test('do not guess length units',()=>{
 for(const v of ['2','0 m','1/4 m','0.0002 m','100.01 m',null,9,'10 ft','-1 cm'])assert.equal(mm(v),null)
})
test('exact integer millimetres',()=>{
 for(const v of ['1,22 m','1.2200 m','122 CM','1220 mm'])assert.equal(mm(v),1220)
})
test('order of sides matters',()=>assert.equal(replay('L11').total,null))
test('always require finish and gauge',()=>{
 assert.ok(replay('L06').reasons.includes('material'))
 assert.ok(replay('L07').reasons.includes('gauge'))
})
test('no kg to sheet stock comparison',()=>{
 const row=replay('L04')
 assert.deepEqual(row.reasons,['unit'])
 assert.equal(row.lines[0].stock,null)
 assert.equal(row.lines[0].requested,null)
})
test('unknown number is not a zero order',()=>assert.ok(replay('L08').reasons.includes('quantity')))
test('quantity and noun must be neighbors',()=>{
 const r=alter('R12',p=>{p.lines[1].quantity='5'})
 assert.ok(r.reasons.includes('pair'))
 assert.equal(r.total,null)
})
test('swapped references still have literal evidence but fail association',()=>{
 const r=alter('R12',p=>{const [a,b]=p.lines;[a.code,b.code]=[b.code,a.code]})
 assert.deepEqual(r.reasons,['order'])
})
test('line removed from model response',()=>assert.ok(alter('L10',p=>p.lines.pop()).reasons.includes('count')))
test('declared correction that carries a valid product',()=>assert.ok(replay('L05').reasons.includes('correction')))
test('revision date is inclusive on the left',()=>{
 assert.equal(tariff(catalog[0],'2026-11-30').ref,'A')
 assert.equal(tariff(catalog[0],'2026-12-01').ref,'B')
})
test('revision end is exclusive',()=>{
 assert.equal(tariff(catalog[0],'2027-01-01'),null)
 assert.equal(tariff(catalog[0],'2026-11-31'),null)
})
test('one missing price hides every amount',()=>{
 const r=replay('R07')
 assert.ok(r.reasons.includes('price'))
 assert.equal(r.total,null)
 for(const a of r.lines){assert.equal(a.subtotal,null);assert.equal(a.unitPrice,null)}
})
test('duplicate tariff or code pauses draft',()=>{
 assert.ok(alter('R01',(_,c)=>c[0].prices.push(c[0].prices[1])).reasons.includes('price'))
 assert.ok(alter('R01',(_,c)=>c.push(c[0])).reasons.includes('catalog'))
})
test('bad dates rejected',()=>assert.equal(check(...args('R01'),{asOf:'no-date'}).state,'pause'))
test('disallow fractions and unsupported magnitudes',()=>{
 for(const q of ['0','02','-2','2.5','10000']){
  const p=alter('R01',(p,c,r)=>{p.lines[0].quantity=q;r.messages=[q+' piezas HX-014L']})
  assert.ok(p.reasons.includes('quantity'))
 }
})
test('price overflow hidden',()=>{
 const r=alter('R01',(p,c)=>{c[0].prices[1].cents=Number.MAX_SAFE_INTEGER})
 assert.equal(r.total,null)
 assert.ok(r.reasons.includes('overflow'))
})
test('stock must be finite integer',()=>{
 for(const n of [NaN,Infinity,-1,1.9,undefined,'3'])assert.equal(alter('R01',(_,c)=>{c[0].stock=n}).total,null)
})
test('aggregate repeated reference before stock check',()=>{
 const r=alter('X03',(_,c)=>{c[1].stock=5})
 assert.equal(r.total,null)
 assert.equal(r.lines[0].requested,7)
 assert.equal(r.lines[2].requested,7)
 assert.equal(r.lines[1].requested,1)
})
test('a stock change affects the whole ticket',()=>{
 assert.equal(alter('X03',(_,c)=>{c[1].stock=7}).total,247425)
 assert.equal(alter('X03',(_,c)=>{c[1].stock=6}).total,null)
})
test('confirmation of stock for one part cannot unlock freight',()=>{
 assert.equal(alter('R06',(_,c)=>{c[4].stock=999}).total,null)
})
test('never rely on an external total',()=>{
 assert.deepEqual(alter('R01',p=>{p.total=1}).reasons,['format'])
 assert.deepEqual(alter('R01',p=>{p.lines[0].price=1}).reasons,['format'])
})
test('request identity required',()=>assert.deepEqual(alter('R01',p=>{p.id='R02'}).reasons,['format']))
test('unknown source kind blocked',()=>{
 const [r,p,c]=args('R01')
 assert.equal(check({...r,id:'Z90'},{...p,id:'Z90'},c).state,'pause')
})
test('empty input and missing values',()=>{
 const [r,p,c]=args('R01')
 for(const a of [null,{},[],{...p,lines:[{}]},{...p,lines:[null]}])assert.equal(check(r,a,c).state,'pause')
})
test('every non-null draft input has a literal occurrence in the source',()=>{
 for (const q of requests){
  const r=replay(q.id)
  if(r.total===null)continue
  for(const row of r.lines)for(const f of fields){
   const value=row.input[f]
   if(value===null)continue
   assert.ok(row.proof[f].some(w=>q.messages[w.message].slice(w.start,w.end)===value))
  }
 }
})
test('a quoted quantity cannot be a substring of a larger quantity',()=>{
 assert.equal(witnesses(['11 hojas'],'quantity','1').length,0)
})
test('without an exact match do not suggest an equivalent part',()=>{
 const r=custom('R40','1 pieza HX-014X')
 assert.equal(r.total,null)
 assert.ok(r.reasons.includes('catalog'))
})

test('a signed quantity is not a positive request',()=>{
 for (const sign of ['-','−','+','–'])assert.equal(custom('R33',sign+'2 piezas CO-09').total,null)
})
test('a range cannot be reduced to the last number',()=>{
 for(const sep of [' o ',' a ','-',' hasta '])assert.equal(custom('R33','1'+sep+'2 piezas CO-09').total,null)
})
test('duplicated prediction cannot invent a second line',()=>{
 const r=alter('R01',p=>p.lines.push({...p.lines[0]}))
 assert.ok(r.reasons.includes('count'))
 assert.equal(r.total,null)
})
test('shared fixtures remain unchanged between runs',()=>{
 assert.equal(replay('R01').total,91275)
})
