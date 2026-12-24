// The browser and the CLI share the same evidence and pricing checks.
export const fields = Object.freeze(['code','quantity','unit','material','gauge','width','length'])
const kinds = new Set(['normal','correction','cancel','alternatives','fit','special','photo'])
const whole = value => typeof value==='string'&&value.length<=4&&/^[1-9]\d*$/.test(value)
const escapeRE = text => text.replace(/[.*+?^$()|[\]\\]/g,'\\$&')
const dates = input => typeof input==='string' && /^\d{4}-\d{2}-\d{2}$/.test(input) &&
  Number.isFinite(Date.parse(input)) && new Date(input).toISOString().slice(0,10)===input
const partPattern=/(?<![\p{L}\d_/-])[A-Z0-9]{2,4}-\d{2,5}[A-Z]?(?:\/[A-Z0-9]+)?(?![\p{L}\d_/-])/gu
const unitPattern=/(?<![\p{L}\d.,/−+–-])(\d{1,5})\s+(piezas?|hojas?|cajas?|kg|kilos?|metros?|pzas?|láminas?)\b/giu
const sizePattern=/(?<![\p{L}\d,.−+–-])(\d+(?:[.,]\d+)?(?:\s*(?:mm|cm|m))?)\s*[x×]\s*(\d+(?:[.,]\d+)?(?:\s*(?:mm|cm|m))?)(?![\d.,]\d)/giu
export function mm(raw) {
  if(typeof raw!=='string'||raw.length>30)return null
  const m=/^(\d{1,5})(?:[.,](\d{1,4}))?\s*(mm|cm|m)$/i.exec(raw)
  if(!m)return null
  const scale={mm:1,cm:10,m:1000}[m[3].toLowerCase()]
  const integer=Number(m[1]+(m[2]??'')), base=10**(m[2]?.length??0)
  const numerator=integer*scale
  return numerator%base===0&&numerator>0&&numerator/base<=100000?numerator/base:null
}

/** Assign stock in a local copy for one what-if test. Never pool similar codes. */
export function withStock(catalog,code,stock){
  if(!Array.isArray(catalog)||typeof code!=='string'||!code||catalog.filter(p=>p.code===code).length!==1)
    throw new RangeError('Expected one exact catalog code')
  if(!Number.isSafeInteger(stock)||stock<0||stock>999)throw new RangeError('Stock must be 0 to 999')
  return catalog.map(p=>p.code===code?{...p,stock}:p)
}

export function tariff(product,when){
  if(!dates(when)||!Array.isArray(product?.prices))return null
  if(product.prices.some(p=>!dates(p.from)||!dates(p.until)||p.from>=p.until||
      !Number.isSafeInteger(p.cents)||p.cents<=0||typeof p.ref!=='string'||!p.ref))return null
  const valid=product.prices.filter(p=>p.from<=when&&when<p.until)
  return valid.length===1?valid[0]:null
}

export function witnesses(messages,field,value){
  if(value===null)return []
  if(typeof value!=='string'||!value||value.length>80||!fields.includes(field))return []
  const guard=field==='code'?'[\\p{L}0-9_/-]':'[\\p{L}0-9_]'
  const rx=new RegExp('(?<!'+guard+')'+escapeRE(value)+'(?!'+guard+')','gu')
  const out=[]
  messages.forEach((s,i)=>{
    for (const m of s.matchAll(rx))out.push({message:i,start:m.index,end:m.index+value.length})
  })
  return out
}

function quoted(line,messages) {
  return Object.fromEntries(fields.map(field=>[field,witnesses(messages,field,line[field])]))
}

function sourceShape(request,extract) {
  if(!request||!extract||request.id!==extract.id||typeof request.id!=='string'||!/^[RLXY][0-9]{2,6}$/.test(request.id)||
    !Array.isArray(request.messages)||request.messages.length<1||request.messages.length>12||
    request.messages.some(s=>typeof s!=='string'||!s.trim()||s.length>1200)||
    !Array.isArray(extract.lines)||extract.lines.length>35||!kinds.has(extract.status)||
    Object.keys(extract).some(key=>!['id','status','lines'].includes(key)))return false
  return extract.lines.every(r=>r&&typeof r==='object'&&Object.keys(r).length===fields.length&&
    fields.every(f=>Object.hasOwn(r,f)&&(r[f]===null||(typeof r[f]==='string'&&r[f].length>0&&r[f].length<=80&&r[f].trim()===r[f]))))
}

export function check(request,extract,catalog,options={}) {
  const {asOf='2026-12-15'}=options
  const stop=reason=>({state:'pause',reasons:[reason],lines:[],total:null})
  if(!sourceShape(request,extract))return stop('format')
  if(!Array.isArray(catalog)||!dates(asOf))return stop('format')
  const messages=request.messages
  const text=messages.join('\n')
  const reasons=new Set()
  if(extract.status==='cancel'||/\b(?:cancela\w*|anula\w*|ya no (?:quiero|necesit\w*)|deja sin efecto)\b/iu.test(text))return stop('cancel')
  if(extract.status!=='normal')reasons.add(extract.status)
  if(/\b(?:corrijo|correcci[oó]n|equivoqu[eé]|en lugar de|cambia\w*|sustituye|mejor que sean)\b/iu.test(text))reasons.add('correction')
  if(/\b(?:sirve|compatibl\w*|le queda|es igual|adaptar|se puede usar|equivalente\w*)\b/iu.test(text))reasons.add('fit')
  if(/\b(?:foto\w*|imagen\w*|fotograf[ií]a\w*)\b/iu.test(text))reasons.add('photo')
  if(/\b(?:doblez|doblado|perforaci[oó]n|especial\w*|pintur\w*|troquel\w*)\b/iu.test(text))reasons.add('special')
  if(/\d\s*(?:[-–]|a|o|hasta)\s*\d{1,5}\s+(?:piezas?|hojas?|cajas?|kg)\b/iu.test(text))reasons.add('alternatives')
  if(!extract.lines.length)return stop('missing')
  const isSheet=/^[LY]/.test(request.id)
  const seenCodes=[...text.matchAll(partPattern)]
  const pairs=[...text.matchAll(unitPattern)]
  const sizes=[...text.matchAll(sizePattern)]
  if(pairs.length!==extract.lines.length||(!isSheet&&seenCodes.length>extract.lines.length)||
    (isSheet&&sizes.length>extract.lines.length)) reasons.add('count')
  if(!isSheet&&seenCodes.length===extract.lines.length&&seenCodes.some((m,i)=>m[0]!==extract.lines[i].code))reasons.add('order')
  if(pairs.length===extract.lines.length&&pairs.some((p,i)=>p[1]!==extract.lines[i].quantity||p[2]!==extract.lines[i].unit))reasons.add('pair')
  if(isSheet&&sizes.length===extract.lines.length&&sizes.some((m,i)=>m[1]!==extract.lines[i].width||m[2]!==extract.lines[i].length))reasons.add('order')
  const gauges=[...text.matchAll(/\bcal(?:ibre|\.)?\s*(\d{1,3})\b/giu)]
  if(isSheet&&gauges.length===extract.lines.length&&gauges.some((m,i)=>m[1]!==extract.lines[i].gauge))reasons.add('order')
  if(isSheet&&gauges.length>extract.lines.length)reasons.add('alternatives')

  const rows=[]
  const totals=new Map()
  for(const line of extract.lines){
    const issues=new Set()
    const proof=quoted(line,messages)
    for (const f of fields)if(line[f]!==null&&!proof[f].length)issues.add('evidence')
    if(!whole(line.quantity))issues.add('quantity')
    if(!pairs.some(m=>m[1]===line.quantity&&m[2]===line.unit))issues.add('pair')
    const relevant=[line.code,line.gauge,line.width,line.length]
    if(!isSheet){
      if(!line.code)issues.add('code')
      if(!/^piezas?$/i.test(line.unit??''))issues.add('unit')
      if(line.material!==null||relevant.slice(1).some(v=>v!==null))issues.add('format')
      if(!seenCodes.some(m=>m[0]===line.code))issues.add('code')
    }else{
      if(line.code!==null)issues.add('format')
      if(!/^galvanizadas?$/i.test(line.material??''))issues.add('material')
      if(!whole(line.gauge)||!gauges.some(m=>m[1]===line.gauge))issues.add('gauge')
      if(!/^hojas?$/i.test(line.unit??''))issues.add('unit')
      if(mm(line.width)===null||mm(line.length)===null||!sizes.some(m=>m[1]===line.width&&m[2]===line.length))issues.add('size')
    }
    const refs=isSheet?[Number(line.gauge),mm(line.width),mm(line.length)]:null
    const found=catalog.filter(p=>isSheet?p.sheet?.length===3&&p.sheet.every((d,i)=>d===refs[i]):!p.sheet&&p.code===line.code)
    if(found.length!==1)issues.add('catalog')
    const p=found.length===1?found[0]:null
    let rate=null
    if(p){
      if(p.bulky)issues.add('freight')
      rate=tariff(p,asOf)
      if(!rate)issues.add('price')
      if(whole(line.quantity)&&!issues.has('unit')&&!issues.has('pair'))totals.set(p.code,(totals.get(p.code)??0)+Number(line.quantity))
    }
    const subtotal=rate&&whole(line.quantity)&&!issues.has('unit')&&!issues.has('pair')?rate.cents*Number(line.quantity):null
    if(subtotal!==null&&!Number.isSafeInteger(subtotal))issues.add('overflow')
    rows.push({input:line,proof,issues,product:p,price:rate,subtotal})
  }
  for(const row of rows){
    const p=row.product
    if(p&&!row.issues.has('unit')&&!row.issues.has('pair')&&(!Number.isSafeInteger(p.stock)||p.stock<0||totals.get(p.code)>p.stock))row.issues.add('stock')
    for (const issue of row.issues)reasons.add(issue)
  }
  let total=rows.reduce((n,r)=>n+(r.subtotal??0),0)
  if(!Number.isSafeInteger(total))reasons.add('overflow')
  if(reasons.size)total=null
  const state=total===null?'pause':'review'
  const lines=rows.map(r=>({input:r.input,proof:r.proof,issues:[...r.issues],
    code:r.product?.code??null,title:r.product?.title??null,
    stock:r.issues.has('unit')?null:r.product?.stock??null,
    requested:r.issues.has('unit')||r.issues.has('pair')?null:totals.get(r.product?.code)??null,
    revision:r.price?.ref??null,unitPrice:total===null?null:r.price?.cents??null,
    subtotal:total===null?null:r.subtotal}))
  return {state,reasons:[...reasons],lines,total}
}

/** A deliberately simple baseline. Reads the first match of each type in the first message. */
export function firstMatch(request){
  const text=request.messages[0]
  const isSheet=/^[LY]/.test(request.id)
  const pair=[...text.matchAll(unitPattern)][0]
  const size=[...text.matchAll(sizePattern)][0]
  const line=Object.fromEntries(fields.map(f=>[f,null]))
  line.quantity=pair?.[1]??null
  line.unit=pair?.[2]??null
  if(isSheet){
    line.material=text.match(/\bgalvanizadas?\b/i)?.[0]??null
    line.gauge=text.match(/\bcal(?:ibre|\.)?\s*(\d{1,3})\b/i)?.[1]??null
    line.width=size?.[1]??null
    line.length=size?.[2]??null
  }else line.code=text.match(partPattern)?.[0]??null
  return {id:request.id,status:'normal',lines:[line]}
}
