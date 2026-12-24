import {createInterface} from 'node:readline'
import assert from 'node:assert/strict'
import {check,firstMatch,mm} from './docs/quote.js'
import {catalog} from './docs/data.js'
let stock=0, unit=0, calculated=0, paused=0
for await(const input of createInterface({input:process.stdin, crlfDelay:Infinity})){
  if(!input.trim())continue
  const row=JSON.parse(input)
  if(row[0]==='unit'){
    assert.equal(mm(row[1]),row[2],input)
    unit++
  }else if(row[0]==='stock'){
    const [,a,b,balance,asOf,expected]=row
    const request={id:'R31',messages:[`${a} piezas HX-014L`,`${b} piezas HX-014L`]}
    const proposed={id:request.id,status:'normal',lines:request.messages.map(s=>firstMatch({id:request.id,messages:[s]}).lines[0])}
    const one=[{...catalog[0],stock:balance}]
    const result=check(request,proposed,one,{asOf})
    assert.equal(result.total,expected,input)
    if(expected===null){
      paused++
      assert.ok(result.lines.every(r=>r.subtotal===null&&r.unitPrice===null))
    }else calculated++
    stock++
  }else throw new Error('Unknown record')
}
assert.equal(stock,12474)
assert.equal(unit,10800)
console.log(JSON.stringify({stock,unit,calculated,paused},null,2))
