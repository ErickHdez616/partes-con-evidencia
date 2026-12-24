import {requests,proposals,catalog} from '../data.js'
import {check,firstMatch} from '../quote.js'

export const dates=Object.freeze(['2026-11-30','2026-12-15','2027-01-01'])
// Reuse the actual quote rules. A draft becoming available is not a time saving.
export function trace(asOf){
  if(!dates.includes(asOf))throw new RangeError('date')
  const extra=[],removed=[],different=[]
  let assisted=0,baseline=0
  for(const req of requests){
    const pick=proposals.find(p=>p.id===req.id)
    const value=data=>check(req,data,catalog,{asOf}).total
    const a=value(firstMatch(req)),b=value(pick)
    if(a!==null)baseline++
    if(b!==null)assisted++
    if(a===null&&b!==null)extra.push(req.id)
    if(a!==null&&b===null)removed.push(req.id)
    if(a!==null&&b!==null&&a!==b)different.push(req.id)
  }
  return {n:requests.length,baseline,assisted,extra,removed,different}
}
