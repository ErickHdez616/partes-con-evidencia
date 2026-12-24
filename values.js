// Stream the cross-check so a second runtime can compare each row without files.
import {forecast,cost,perBatch} from './docs/valor/model.js'
let out=''
let serial=0
for (const [n,k] of [...Array.from({length:21},(_,i)=>[20,i]),[39,0],[39,2],[39,3]])
for (const volume of [1,40,267,1334,5200,100000])
for (const hourly of [1,150,10000])
for (const reuse of [0,33,50,100])
for (const [setup,monthly] of [[0,0],[5000,0],[0,50],[200000,50000]])
for (const [minutes,review] of [[0,0],[5,0],[5,15],[5,60],[5,61],[60,600]]) {
 const inputs={volume,hourly,reuse,setup,monthly,helped:k,minutes,review}
 const batch=n===20?forecast(inputs):perBatch(n,k,minutes,review)
 const res=cost(batch,inputs)
 out+=[serial++,n,k,volume,hourly,reuse,setup,monthly,minutes,review,
   batch.delta,res.gross,res.cost,res.net,res.target??'-',res.state].join(',')+'\n'
 if(out.length>48000){process.stdout.write(out);out=''}
}
if(out)process.stdout.write(out)
