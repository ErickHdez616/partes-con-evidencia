import {requests,catalog,proposals} from './data.js'
import {check,firstMatch,tariff,withStock} from './quote.js'
const by=id=>document.getElementById(id)
const put=(id,text)=>{by(id).textContent=text}
const node=(tag,text,cls='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;return n}
const costs=new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'})
const money=n=>n==null?'—':costs.format(n/100)
const roles={code:'Clave',quantity:'Cantidad',unit:'Unidad',material:'Acabado',gauge:'Calibre',width:'Primera medida',length:'Segunda medida'}
const issue={
  cancel:'La solicitud se canceló. Conserva el historial y detén el cálculo.',
  correction:'Hubo un cambio. Pide confirmación de la última lista antes de calcular.',
  fit:'La compatibilidad requiere una revisión técnica. No sugieras equivalencias.',
  photo:'Pide una referencia legible o la revisión de una persona especialista. La foto no se procesa aquí.',
  special:'Valida la operación especial y su costo con el taller.',
  alternatives:'Pide una sola especificación confirmada. Hay alternativas pendientes.',
  price:'Pide una tarifa única vigente en la fecha elegida. No se usan precios vencidos.',
  freight:'El volumen exige calcular el flete por separado. Pide la ruta al responsable de envíos.',
  stock:'La cantidad total de una clave excede la existencia disponible. Comprueba faltantes con almacén.',
  quantity:'Falta una cantidad entera entre 1 y 9,999. Confirma cuántas unidades se piden.',
  material:'Falta el acabado o queda fuera del catálogo. Confírmalo con el solicitante.',
  gauge:'Confirma el calibre antes de buscar una presentación.',
  unit:'La unidad solicitada no coincide con la del catálogo. Pide la equivalencia al proveedor.',
  size:'Confirma ambas medidas y sus unidades, respetando el orden solicitado.',
  pair:'Revisa que cada cantidad corresponda a la unidad de esa línea.',
  code:'Falta una clave exacta que se pueda leer en el mensaje.',
  count:'Revisa el número de partidas, las repeticiones y las correcciones.',
  order:'El orden de las referencias o medidas difiere del mensaje. Verifica la asociación.',
  catalog:'No hay una coincidencia única en el catálogo. Evita sustituir la referencia.',
  evidence:'Hay campos sin respaldo literal. Compara la transcripción con el mensaje original.',
  format:'Comprueba el formato de la solicitud y de la propuesta.',
  overflow:'El monto rebasa el intervalo de cálculo. Revisa la tarifa y la cantidad.',
  missing:'Faltan partidas. Solicita la lista completa.'
}
const reasonOrder=['cancel','correction','alternatives','fit','special','photo','evidence','unit','size','material','gauge','quantity','code','order','count','pair','catalog','stock','price','freight','format','overflow','missing']
const selected=new URL(location.href).searchParams.get('case')
let id=requests.some(r=>r.id===selected)?selected:'R12'
let model=true, product=null
const get=()=>requests.find(r=>r.id===id)
const how=()=>model?proposals.find(p=>p.id===id):firstMatch(get())
const today=()=>by('day').value
const setOptions=()=>{
 for(const [first,desc] of [['R','Partes'],['L','Lámina'],['X','Reto de partes'],['Y','Reto de lámina']]){
  const group=document.createElement('optgroup');group.label=desc
  for(const r of requests.filter(r=>r.id[0]===first))group.append(new Option(r.id+' · '+desc,r.id))
  by('ticket').append(group)
 }
 by('ticket').value=id
}
function showSource(witness=null,field=null,which=null){
 const block=by('messages')
 block.replaceChildren()
 const r=get()
 r.messages.forEach((msg,i)=>{
   const p=node('p',msg)
   if(witness?.message===i){
     const {start,end}=witness
     p.replaceChildren(document.createTextNode(msg.slice(0,start)),node('mark',msg.slice(start,end)),document.createTextNode(msg.slice(end)))
   }
   keepCode(p)
   block.append(p)
 })
 document.querySelectorAll('.literal').forEach(btn=>btn.setAttribute('aria-pressed',String(btn===which)))
 put('evidence',witness?`${roles[field]} · Mensaje ${witness.message+1}, caracteres ${witness.start+1} a ${witness.end}. Verifica la unidad y las correcciones del pedido.`:
  'Las partidas enlazan cada dato con el mensaje original.')
}
function cell(label,main,note,className=''){
 const item=node('div','')
 item.append(node('span',label,'mini'),node('b',main,className))
 if(note)item.append(node('span',note,'info'))
 return item
}
function displayRows(data){
 const list=by('list')
 const head=node('div','','headrow')
 for(const heading of ['Texto extraído','Catálogo','Pedido / stock','Precio unitario','Importe'])head.append(node('span',heading))
 list.replaceChildren(head)
 if(!data.lines.length){list.replaceChildren(node('p','No hay partidas disponibles para calcular.'));return}
 let primaryProof=null
 const positions={}, seen=new Set()
 for(const row of data.lines){
  const line=node('div','','datarow')
  const evidence=node('div','')
  evidence.append(node('span','Texto extraído','mini'))
  for(const f of ['quantity','unit','code','material','gauge','width','length']){
    const v=row.input[f]
    if(v===null)continue
    const marks=row.proof[f]
    const key=f+'-'+v
    const current=positions[key]??0
    positions[key]=current+1
    const btn=node('button',v,'literal')
    btn.title=roles[f]+(marks.length>1?' · '+marks.length+' coincidencias':'')
    btn.setAttribute('aria-label','Ver '+roles[f].toLowerCase()+' · '+v)
    if(marks.length){
      btn.setAttribute('aria-pressed','false')
      const evidenceAt=marks[how().status==='correction'?marks.length-1:Math.min(current,marks.length-1)]
      if(!primaryProof&&f==='code')primaryProof={evidenceAt,f,btn}
      btn.onclick=()=>{
        showSource(evidenceAt,f,btn)
        if(by('messages').getBoundingClientRect().top<0)by('messages').scrollIntoView({block:'center'})
      }
    }else{btn.disabled=true;btn.append(' ?')}
    evidence.append(btn)
  }
  if(!evidence.querySelector('button'))evidence.append(node('span','Sin datos','info'))
  line.append(evidence)
  line.append(cell('Catálogo',row.code??'Sin coincidencia',row.title,row.code?'':'risk'))
  const n=row.requested
  const held=row.issues.includes('stock')
  const shortage=held&&Number.isSafeInteger(row.stock)?n-row.stock:null
  const split=n!==null&&Number(row.input.quantity)!==n
  const repeated=row.code&&seen.has(row.code)&&n!==null&&split
  if(repeated)line.append(cell('Pedido / stock','Ya sumado','En la primera fila de esa clave'))
  else if(held&&(!Number.isSafeInteger(row.stock)||row.stock<0))line.append(cell('Pedido / stock','—','Revisa la existencia','risk'))
  else line.append(cell('Pedido / stock',n===null||row.stock===null?'—':n+' / '+row.stock,held?(shortage===1?'Falta 1':'Faltan '+shortage)+(split?' en total':''):split?'Total por clave':'',held?'risk':''))
  if(row.code&&n!==null)seen.add(row.code)
  line.append(cell('Precio unitario',money(row.unitPrice),row.revision?'Tarifa '+row.revision:'Sin tarifa','price'))
  line.append(cell('Importe',money(row.subtotal),row.issues.length?'Revisar':'','price'))
  list.append(line)
 }
 if(primaryProof)showSource(primaryProof.evidenceAt,primaryProof.f,primaryProof.btn)
}
function catalogView(){
 const group=by('catalog')
 group.replaceChildren()
 for(const part of catalog){
  const rate=tariff(part,today())
  const box=node('div','','box')
  box.append(node('b',part.code,'id'),node('strong',part.title))
  box.append(node('p',part.stock+' en catálogo · '+(rate?money(rate.cents)+' / '+(part.sheet?'hoja':'pieza')+' · '+rate.ref:'Sin tarifa vigente')))
  group.append(box)
 }
}
function draw(){
 const transformed=how()
 const input=by('stock')
 const invalid=product!==null&&(!input.validity.valid||input.value==='')
 const available=invalid?catalog.map(p=>p.code===product?{...p,stock:null}:p):
   product?withStock(catalog,product,input.valueAsNumber):catalog
 const data=check(get(),transformed,available,{asOf:today()})
 const ordered=reasonOrder.filter(x=>data.reasons.includes(x))
 const good=data.state==='review'
 put('order','SOLICITUD '+id)
 put('family',/^[RX]/.test(id)?'COMPONENTES':'LÁMINA')
 put('how',model?'LECTURA DE IA':'LECTURA SIMPLE')
 put('badge',good?'Importe para revisión · MXN':'Importe retenido')
 by('badge').parentElement.classList.toggle('wait',!good)
 put('sum',good?money(data.total):invalid?'Revisa el stock':ordered.includes('cancel')?'Cancelada':ordered[0]==='stock'?'Falta inventario':'En pausa')
 const changed=product&&catalog.find(p=>p.code===product)?.stock!==by('stock').valueAsNumber
 put('summary',invalid?'Elige una cantidad entera entre 0 y 999.':good?(changed?'Existencia ajustada. ':'')+'Cotejo completo. Falta el visto bueno de ventas.':issue[ordered[0]])
 showSource()
 displayRows(data)
 const steps=by('reasons');steps.replaceChildren()
 if(good){
   steps.append(node('li','Confirma con ventas la disponibilidad, el precio final y las condiciones de entrega.'))
   steps.append(node('li','No se generan pedidos, reservas ni cotizaciones para clientes.'))
 }else if(invalid){
   steps.append(node('li','Corrige el número de unidades disponibles.'))
 }else for(const why of ordered)steps.append(node('li',issue[why]))
 by('model').setAttribute('aria-pressed',String(model))
 by('simple').setAttribute('aria-pressed',String(!model))
 for(const b of document.querySelectorAll('[data-ticket]'))b.setAttribute('aria-pressed',String(id===b.dataset.ticket))
 catalogView()
 put('answer','')
}
function resetStock(){
 const data=check(get(),how(),catalog,{asOf:today()})
 const exact=data.lines.find(r=>r.code&&r.issues.includes('stock'))??data.lines.find(r=>r.code&&r.stock!==null)
 product=exact?.code??null
 by('control').hidden=!product
 if(product){
   by('stock').value=exact.stock
   put('stockLabel','Existencia de '+product)
 }
 draw()
}
function choose(next){
 id=next
 by('ticket').value=next
 model=true
 by('day').value='2026-12-15'
 resetStock()
}
for(const b of document.querySelectorAll('[data-ticket]'))b.onclick=()=>choose(b.dataset.ticket)
by('ticket').onchange=()=>choose(by('ticket').value)
by('day').onchange=draw
by('model').onclick=()=>{model=true;resetStock()}
by('simple').onclick=()=>{model=false;resetStock()}
by('reset').onclick=()=>choose(id)
by('stock').oninput=draw
for(const [name,delta] of [['plus',1],['minus',-1]])by(name).onclick=()=>{
 by('stock').value=Math.max(0,Math.min((Number(by('stock').value)||0)+delta,999))
 draw()
}
by('go').onclick=()=>{
 const req={id:by('kind').value+'99',messages:[by('trial').value]}
 const result=check(req,firstMatch(req),catalog,{asOf:today()})
 const problem=reasonOrder.find(r=>result.reasons.includes(r))
 put('answer',result.total===null?'En pausa. '+issue[problem]:'Revisión manual · '+money(result.total)+' MXN con el catálogo original. Verifica todos los datos.')
}
by('trial').oninput=()=>put('answer','')
by('kind').onchange=()=>put('answer','')
setOptions()
resetStock()

const refs=[...document.querySelectorAll('[data-sku]')]
function part(code){
 const x=catalog.find(p=>p.code===code)
 const amount=tariff(x,'2026-12-15').cents
 by('fitting').dataset.type=code==='C0-09'?'cero':'letra'
 for(const b of refs)b.setAttribute('aria-pressed',String(code===b.dataset.sku))
 const amountLabel=money(amount)+' MXN'
 by('cost').replaceChildren(node('span',x.title),node('strong',amountLabel),node('small','por pieza al 15 dic 2026'))
}
for(const b of refs)b.addEventListener('click',()=>part(b.dataset.sku))
by('both').addEventListener('click',()=>{
 choose('X01')
 by('expediente').focus({preventScroll:true})
})
part('CO-09')
if(requests.some(r=>r.id===selected)){
 by('fitting').hidden=true
 const h=document.createElement('h1'),sub=document.querySelector('.hero h2')
 h.textContent=sub.textContent
 sub.replaceWith(h)
}
// Keep the catalogue key in one piece without changing the quote's character offsets.
function keepCode(para){
 const texts=document.createTreeWalker(para,NodeFilter.SHOW_TEXT)
 const parts=[]
 for(let n=texts.nextNode();n;n=texts.nextNode())parts.push(n)
 for(const n of parts){
   const chunks=n.data.split(/(\b[A-Z0-9]{2}-[A-Z0-9]+(?:\/[A-Z]+)?\b)/g)
   if(chunks.length>1)n.replaceWith(...chunks.map((s,i)=>i%2?node('span',s,'partref'):document.createTextNode(s)))
 }
}
