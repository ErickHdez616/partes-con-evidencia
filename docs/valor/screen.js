import {defaults, bounds, forecast, assess, cost, comparison, studyPlan, example, grades, readInteger, serializeRows, perBatch} from './model.js'
import {trace,dates} from './trace.js'

const params=new URLSearchParams(location.search)
const el=id=>document.getElementById(id)
const t=(es,eng)=>en?eng:es
const pad=x=>String(x).padStart(2,'0')
const numeric=(x,places=0)=>x.toLocaleString('en-US',{maximumFractionDigits:places})
const cash=x=>(x<0?'−':'')+'$'+(Math.abs(x)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const scenarioNames=['few','all','review','quotes','example','study']
let mode=scenarioNames.includes(params.get('mode'))?params.get('mode'):'few'
let en=params.get('lang')==='en'
let cut=dates.includes(params.get('cut'))?params.get('cut'):dates[1]
let inputs=Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,String(v)]))
const asText=rows=>rows.map(r=>({...r,sheet:r.sheet===null?'':String(r.sheet),trial:r.trial===null?'':String(r.trial)}))
const records={example:asText(example()),study:asText(studyPlan())}
const paired=()=>mode==='example'||mode==='study'
const traceMode=()=>mode==='quotes'
const baseUrl='https://github.com/ErickHdez616/partes-con-evidencia/blob/main/'
const common=['volume','hourly','reuse','setup','monthly']
function restoreFrequency(){
  if(mode==='few'||mode==='review'||mode==='all'){
    inputs.helped=mode==='all'?'20':'4'
    inputs.minutes='5'
    inputs.review=mode==='review'?'60':'0'
  }
}
restoreFrequency()
function heading(k){
  const labels={
    volume:['Pedidos al mes','Orders per month'],
    hourly:['Costo por hora · MXN','Hourly cost · MXN'],
    reuse:['Tiempo aprovechable · %','Time put to use · %'],
    setup:['Costo inicial · MXN','One-time cost · MXN'],
    monthly:['Soporte al mes · MXN','Monthly support · MXN'],
    helped:['Pedidos con mejora de 20','Orders helped out of 20'],
    minutes:['Minutos por caso mejorado','Minutes per improved case'],
    review:['Revisión extra por pedido · s','Extra review per order · s'],
    elapsed:['Duración · segundos','Duration · seconds']
  }
  return t(...labels[k])
}
function linkstate(clear=false){
  // Only an illustration or a mode may be linked. Never serialize edits, prices or timings.
  const url=new URL(location.href)
  url.search=''
  if(clear)url.hash=''
  if(en)url.searchParams.set('lang','en')
  if(mode!=='few')url.searchParams.set('mode',mode)
  if(traceMode())url.searchParams.set('cut',cut)
  history.replaceState(null,'',url)
}
function field(k){
  const [low,high]=bounds[k]
  return `<label>${heading(k)}<input data-key="${k}" id="f-${k}" inputmode="numeric" type="text" autocomplete="off" aria-describedby="limit-${k}" maxlength="6">
  <span id="limit-${k}" class="help">${numeric(low)} – ${numeric(high)}</span></label>`
}
function render(){
  const text=(id,v)=>el(id).textContent=v
  document.documentElement.lang=en?'en':'es-MX'
  const brand=t('Partes con evidencia','Parts desk')
  const title=t('Costo de automatizar','Cost of automation')
  document.title=title+' · '+brand
  text('brand',brand)
  text('to-method',t('Método','Method'))
  text('lang',t('English','Español'))
  el('lang').lang=t('en','es')
  const decks=[
    ['4 de 20','4 of 20'],['20 de 20','20 of 20'],['Un minuto extra','One more minute'],
    ['39 solicitudes','39 requests'],['Tiempos supuestos','Assumed times'],['Tu registro','Your log']
  ]
  const freq=paired()?'':traceMode()?['minutes','review']:['helped','minutes','review']
  const sample=mode==='example'
  el('desk').innerHTML=`
    <section id="setup">
      <p class="kicker">${t('Cotizaciones  /  Horizonte de tres meses','Quotes  /  Three-month horizon')}</p>
      <h1>${title}</h1>
      <p class="lede">${t('Compara la automatización con una hoja sencilla. ¿Cuántos pedidos necesitan una aclaración y cuánto tiempo extra exige revisar cada uno?','Compare automation with a simple worksheet. How many orders need clarification, and how much extra time does each review take?')}</p>
      <div class="tabs" role="group" aria-label="${t('Punto de partida','Starting point')}">
        ${decks.map((d,i)=>`<button data-mode="${scenarioNames[i]}" aria-pressed="${scenarioNames[i]===mode}">${t(...d)}</button>`).join('')}
      </div>
    </section>
    <div class="grid">
      <article class="config">
       <div class="title"><h2>${paired()?t(sample?'Costos con tiempos supuestos':'Medición por pares',sample?'Costs at assumed times':'Paired measurements'):traceMode()?t('Resultados de la mesa','Quote desk results'):t('Supuestos de trabajo','Working assumptions')}</h2>
       <button class="link" id="reset">${t('Restablecer costos y volumen','Reset costs and volume')}</button></div>
       ${paired()?`<p class="summary">${sample?t('Asigné tiempos a 20 pares de pedidos. Un error en cualquiera de las dos respuestas detiene la comparación.','I assigned times to 20 pairs of orders. An incorrect answer on either side stops the comparison.'):t('Completa las dos duraciones y verifica la calidad en cada par. No registres nombres ni identificadores reales.','Enter both times and check quality for each pair. Do not enter names or real identifiers.')}</p><a href="#sheets" class="action">${t('Ir al registro de 20 pares','Go to 20 paired runs')} ↓</a>`:''}
       ${traceMode()?`<div class="trace"><label>${t('Fecha de tarifas','Price date')}<select id="cut">${dates.map(d=>`<option ${cut===d?'selected':''}>${d}</option>`).join('')}</select></label><div id="ledger"></div></div>`:''}
       ${paired()?'':`<div class="inputs frequency">${freq.map(field).join('')}</div>
         <div id="dots" aria-hidden="true"></div>
         <p class="reason" id="frequency"></p>`}
       <hr>
       <div class="inputs">${common.map(field).join('')}</div>
       <p class="quiet">${t('Usa enteros sin comas. El soporte incluye cualquier licencia o consumo adicional. El tiempo extra cuesta la hora completa.','Use whole numbers without commas. Include extra licenses and usage in support costs. Added time is charged in full.')}</p>
      </article>
      <aside id="result" aria-live="polite"></aside>
    </div>
    <div id="issue" role="alert"></div>
    <p class="small">${t('Importes ilustrativos en pesos mexicanos. El valor del tiempo reutilizable es una estimación. No equivale a una venta, una reducción de nómina ni un compromiso de precio.','Illustrative amounts in Mexican pesos. Reusable time is an estimate. It is not a sale, payroll reduction or price commitment.')}</p>
    ${paired()?worksheet():traceMode()?explainTrace():`<section class="study" id="sensitivity"></section>`}
    <section id="method">
      <p class="kicker">${t('Cómo comprobarlo','How to verify')}</p>
      <h2>${t('Primero mide el trabajo que permanece','Start with work that remains')}</h2>
      <div class="steps">
       <div><b>01</b><h3>${t('Acuerda la respuesta','Define the right answer')}</h3><p>${t('Selecciona 20 pedidos sin datos personales. Antes de cronometrar, fija con el responsable la clave, la unidad, el motivo de pausa y el importe esperado.','Choose 20 de-identified orders. Before timing, agree on the code, unit, reason to hold and expected amount with a reviewer.')}</p></div>
       <div><b>02</b><h3>${t('Alterna el orden','Alternate the order')}</h3><p>${t('Incluye captura, revisión y correcciones. Alterna qué método se usa primero. Una diferencia importante entre grupos exige repetir la medición con casos nuevos.','Include entry, review and corrections. Alternate which method goes first. A large difference between groups calls for a repeat on new cases.')}</p></div>
       <div><b>03</b><h3>${t('Revisa la calidad','Check quality')}</h3><p>${t('Si cambia el precio o aparece un importe sin respaldo, detén la comparación. Conserva los casos lentos y los errores. Repite con un lote nuevo antes de decidir.','If a price changes or an unsupported amount appears, stop. Keep slower cases and errors. Repeat on a new batch before making a decision.')}</p></div>
      </div>
      <details><summary>${t('De los minutos al punto de equilibrio','From minutes to break-even volume')}</summary>
      <p>${t('Tiempo neto por pedido en segundos = fracción que mejora × minutos ahorrados × 60 menos segundos de revisión en todos los pedidos. En el registro uso directamente la diferencia media entre los tiempos completos.','Net seconds per order = fraction helped × minutes saved × 60 minus review seconds on every order. In a paired comparison I use the mean difference between complete times directly.')}</p>
      <p>${t('Aplico el porcentaje aprovechable solo al tiempo ganado. Multiplico los segundos efectivos por el costo por hora y por tres veces el volumen mensual, y divido entre 3,600. Resto la inversión inicial y tres meses de soporte. Comparo las cantidades sin redondear y muestro centavos.','The reuse percentage only discounts gains. Multiply effective seconds by hourly cost and three times the monthly volume, then divide by 3,600. Subtract setup and three months of support. Comparisons use unrounded values. Displayed amounts are rounded to cents.')}</p>
      <p>${t('El mínimo es el menor número entero positivo de pedidos al mes que cubre el costo con una mejora positiva. Si cuesta más tiempo o el aprovechamiento es cero, aumentar el volumen no justifica el cambio. No incluyo impuestos, financiamiento ni beneficios de calidad sin medir.','The target is the smallest positive monthly order count covering cost with a positive gain. Higher volume cannot justify a time loss or zero reuse. Taxes, financing and unmeasured quality improvements are excluded.')}</p></details>
    </section>
    <footer><a href="../?case=L04">${t('Caso de kilos y hojas','Weight or sheets · ES')}</a>
    <a href="${baseUrl}VALOR.md">${t('Fórmulas y criterios','Method and checks')}</a>
    <a href="#setup">${t('Volver arriba','Back to top')} ↑</a></footer>`
  for(const f of document.querySelectorAll('[data-key]'))f.value=inputs[f.dataset.key]
  if(paired())for(const f of document.querySelectorAll('[data-row]'))f.value=records[mode][f.dataset.row][f.dataset.col]
  el('reset').onclick=()=>{for(const k of common){inputs[k]=String(defaults[k]);el('f-'+k).value=inputs[k]}refresh()}
  if(traceMode())el('cut').onchange=()=>{cut=el('cut').value;linkstate();refresh()}
  for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{
    mode=b.dataset.mode
    restoreFrequency()
    // Presets reset the frequency assumptions, never the paired entries.
    linkstate(true)
    render()
    document.querySelector('[data-mode="'+mode+'"]').focus({preventScroll:true})
  }
  if(paired())el('csv').onclick=download
  refresh()
}

function worksheet(){
  const sample=mode==='example'
  const gradeTitle=t('Calidad','Quality')
  const before=t('Hoja','Sheet')
  const after=t('Propuesta','Proposal')
  const labels=[t('Sin revisar','Not checked'),t('Ambas correctas','Both correct'),t('Error en la hoja','Sheet error'),t('Error en la propuesta','Proposal error'),t('Error en ambas','Both incorrect')]
  const entry=(i,k,txt)=>`<label><span>${txt} · s</span><input autocomplete="off" inputmode="numeric" maxlength="4" data-row="${i}" data-col="${k}" aria-label="${txt} ${pad(i+1)} · ${t('segundos','seconds')}"></label>`
  return `<section id="sheets" class="study"><div class="title"><h2>${sample?t('Tiempos supuestos','Assumed times'):t('Tu registro temporal','Your temporary log')}</h2><button id="csv">${t('Exportar 20 pares','Export 20 pairs')} · CSV</button></div>
    <p>${t('Cronometra hasta el resultado revisado, incluidas las correcciones. Usa entre 1 y 7,200 segundos por método. Evalúa los dos resultados frente a la referencia.','Time each method through the reviewed result including corrections. Enter 1 to 7,200 seconds per method. Check both outcomes against the reference.')}</p>
    <p>${t('Cada registro vive solo en esta pestaña. Recargar o salir borra los cambios. El archivo conserva folios anónimos, orden, tiempos y evaluación. No anotes información personal.','Each log lives only in this tab. Reloading or leaving clears edits. The file contains anonymous numbers, order, times and quality. Do not enter personal data.')}</p>
    <div id="progress" role="status"></div>
    <div class="table-head"><span>${t('Caso','ID')}</span><span>${t('Primero','First')}</span><span>${before} · s</span><span>${after} · s</span><span>${gradeTitle}</span><span>${t('Diferencia','Change')}</span></div>
    ${records[mode].map((r,i)=>`<div class="line" role="group" aria-label="${t('Par','Pair')} ${pad(i+1)}">
      <strong>${pad(i+1)}</strong><div><span>${t('Primero','First')} </span>${r.first==='sheet'?before:after}</div>
      ${entry(i,'sheet',before)}${entry(i,'trial',after)}
      <label class="review"><span>${gradeTitle}</span><select aria-label="${gradeTitle} ${pad(i+1)}" data-col="grade" data-row="${i}">${grades.map((g,index)=>`<option value="${g}">${labels[index]}</option>`).join('')}</select></label>
      <div class="diff" id="diff-${i}"></div></div>`).join('')}
    <p>${t('En el CSV, first indica el primer método. Las columnas sheet_seconds y trial_seconds miden la hoja y la propuesta. La columna review indica el método con error, both si fallan ambos, pending si falta revisar u ok si ambos aciertan.','In the CSV, first records which method went first. Times are in seconds. Review names the method with an error, both for two errors, pending for an unresolved review or ok if both passed.')}</p>
    <a class="action" href="#result">${t('Volver al cálculo','Back to the calculation')} ↑</a>
  </section>`
}
function explainTrace(){
  return `<section class="study"><h2>${t('Un borrador extra no mide minutos','One more draft is not a time measurement')}</h2>
  <p>${t('Vuelvo a calcular las 39 solicitudes que preparé con el catálogo original y dos lecturas. La primera busca una sola partida. La segunda usa propuestas de IA guardadas. Cada solicitud empieza con la misma disponibilidad.','This reruns 39 prepared requests against the original catalog. The baseline looks for a single line in the first message. Its comparator uses saved AI proposals. Each request starts with the same stock.')}</p>
  <p>${t('Para ilustrar el costo, supongo que solo se gana tiempo en los casos que pasan de pausa a borrador. Ni esa relación ni los minutos se midieron. Con los precios de enero no aparece ningún nuevo borrador.','For this scenario only, assume that time is saved on requests that switch from hold to draft. Neither that link nor the time was measured. January prices yield no new drafts.')}</p>
  <div class="refs"><a href="../?case=R12">R12</a><a href="../?case=L10">L10</a><a href="../?case=R07">R07</a><a href="${baseUrl}audit.js">${t('Repetir el contraste','Reproduce the comparison')}</a></div></section>`
}

function evaluatePairs(){
  const errors=[]
  const verified=records[mode].map((row,i)=>{
    const entry={...row}
    for(const k of ['sheet','trial']){
      const f=document.querySelector('[data-row="'+i+'"][data-col="'+k+'"]')
      entry[k]=null
      f.removeAttribute('aria-invalid')
      if(row[k]==='')continue
      try{entry[k]=readInteger('elapsed',row[k])}
      catch{errors.push(i);f.setAttribute('aria-invalid','true')}
    }
    const ok=entry.sheet!==null&&entry.trial!==null
    const diff=entry.sheet-entry.trial
    el('diff-'+i).textContent=ok?((diff>0?'+':'')+diff+' s'):'—'
    el('diff-'+i).classList.toggle('minus',ok&&diff<0)
    el('diff-'+i).parentElement.classList.toggle('flagged',!['pending','ok'].includes(row.grade))
    return entry
  })
  const stats=assess(verified)
  const summary=t(`${stats.done} de 20 revisados · ${stats.flags} con error`,`${stats.done} of 20 checked · ${stats.flags} with errors`)
  el('progress').textContent=summary+(errors.length?' · '+t('Revisa el par ','Check pair ')+pad(errors[0]+1):'')
  el('progress').classList.toggle('danger',!!errors.length||stats.state==='hold')
  el('progress').classList.toggle('incomplete',!errors.length&&stats.state==='missing')
  el('csv').disabled=!!errors.length
  return {verified,stats,errors,summary}
}
function download(){
  // Fixed labels, generated IDs and checked integers only.
  const {verified,errors}=evaluatePairs()
  if(errors.length)return
  const file=serializeRows(verified)
  const url=URL.createObjectURL(new Blob([file.csv],{type:'text/csv;charset=utf-8'}))
  const a=document.createElement('a')
  a.href=url
  a.download='20-'+mode+'-'+file.state+'.csv'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),10000)
}
function traceDetails(){
  const log=trace(cut)
  el('ledger').innerHTML=`<b>${log.baseline} / ${log.n} · ${t('Regla','Rule')} &nbsp; ${log.assisted} / ${log.n} · ${t('IA','AI')}</b>
    <div>${t('Borradores extra','Additional drafts')} · ${log.extra.join(', ')||'0'}</div>`
  return log
}
function chart(cfg){
  const rows=comparison(cfg)
  const limit=Math.max(1,...rows.map(r=>Math.abs(r.net)))
  const range=[0,4,cfg.helped,20]
  const picks=[...new Set(range)].sort((a,b)=>a-b)
  const line=d=>d.state==='short'?t('Faltan','Short by'):d.state==='no-gain'?t('Sin mejora','No time gain'):d.state==='equal'?t('Empate','Even'):t('Excedente','Surplus')
  const table=rows.map(r=>`<tr><td>${r.helped} / 20</td><td>${cash(r.gross)}</td><td>${cash(r.net)}</td><td>${r.target===null?'—':numeric(r.target)}</td></tr>`).join('')
  const names=[t('Casos','Cases'),t('Valor','Value'),t('Saldo','Balance'),t('Mínimo / mes','Target / mo')]
  el('sensitivity').innerHTML=`<h2>${t('Cambia solo la frecuencia','Vary only the frequency')}</h2>
    <p>${t('Saldo a tres meses en MXN después de los costos. Cada barra representa cuántos de 20 pedidos se beneficiarían. La línea central es cero.','Three-month balance in MXN after costs. Each bar shows a different number of orders helped out of 20. The middle line is zero.')}</p>
    <div class="chart">
    <svg role="img" aria-label="${t('Saldo según la frecuencia. Datos en la tabla siguiente.','Balance by frequency. See the table below.')}" viewBox="0 0 500 180">
      <path d="M7 83H497" stroke="#81968a" stroke-width="1"/>
      ${rows.map((r,i)=>{
        const height=Math.max(r.net===0?0:1,Math.abs(r.net)*72/limit)
        const x=13+i*23.2
        return `<g><title>${i}/20 · ${cash(r.net)}</title><rect x="${x}" y="${r.net>0?83-height:83}" width="14" height="${height}" rx="2" fill="${r.net<0?'#b9612b':'#17624e'}"/>
         ${cfg.helped===i?`<rect x="${x-3}" y="4" width="20" height="155" rx="4" stroke="#112d2a" stroke-width="1.5" fill="none"/>`:''}
         ${i%5===0?`<text x="${x+7}" y="174" font-size="12" text-anchor="middle" fill="currentColor">${i}</text>`:''}</g>`
      }).join('')}
    </svg>
    <div class="picks">${picks.map(n=>`<div><span>${n}/20</span><b>${line(rows[n])}</b><strong>${cash(rows[n].state==='short'?Math.abs(rows[n].net):rows[n].net)}</strong></div>`).join('')}</div>
    </div>
    <details><summary>${t('Tabla de las 21 frecuencias','All 21 frequency levels')}</summary>
    <div class="scroll" tabindex="0"><table><thead><tr>${names.map(s=>`<th scope="col">${s}</th>`).join('')}</tr></thead><tbody>${table}</tbody></table></div></details>`
}

function hold(head,msg){
  el('result').className='blocked'
  el('result').innerHTML=`<div class="kicker">${t('Evaluación en pausa','Assessment paused')}</div><h2>${head}</h2><p>${msg}</p>${paired()?`<a href="#sheets">${t('Comprobar el registro','Check entries')} ↓</a>`:''}`
  if(el('sensitivity'))el('sensitivity').hidden=true
}
function refresh(){
  const generic=!paired()&&!traceMode()
  if(generic){
    const key=inputs.helped+' '+inputs.minutes+' '+inputs.review
    const preset={'4 5 0':'few','20 5 0':'all','4 5 60':'review'}[key]
    for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(preset===b.dataset.mode))
  }
  const draft=traceMode()?traceDetails():null
  const pairs=paired()?evaluatePairs():null
  const keys=common.concat(paired()?[]:traceMode()?['minutes','review']:['minutes','helped','review'])
  const cfg={},bad=[]
  el('issue').textContent=''
  for(const k of keys){
    const f=el('f-'+k)
    f.removeAttribute('aria-invalid')
    try{cfg[k]=readInteger(k,inputs[k])}
    catch{f.setAttribute('aria-invalid','true');bad.push(k)}
  }
  if(!paired()){
    el('dots').replaceChildren()
    el('frequency').textContent=''
  }
  if(bad.length||pairs?.errors.length){
    const err=bad.length?bad.map(heading).join(' · '):t('Par ','Pair ')+pad(pairs.errors[0]+1)
    const why=t('Revisa el rango de cada campo. Escribe enteros sin signo, separadores ni ceros iniciales.','Check each range. Use whole numbers without a sign, separators or leading zeros.')
    el('issue').textContent=err+' · '+why
    return hold(t('Revisa los datos','Check the inputs'),err)
  }
  if(pairs&&!pairs.stats.batch){
    return pairs.stats.state==='hold'?hold(t('Revisa la calidad','Quality review required'),pairs.summary+'. '+t('Llegar antes a una respuesta incorrecta impide comparar tiempos. Verifica el resultado y repite la medición.','A faster incorrect answer prevents a fair comparison. Check the result and repeat the comparison.')):
    hold(t('Faltan pares','Missing pairs'),pairs.summary+'. '+t('El valor aparece al revisar las 20 parejas. Incluye en ambos métodos todos los segundos de verificación.','The estimate appears after all 20 pairs are checked. Include all review time in both methods.'))
  }
  if(draft&&(draft.removed.length||draft.different.length||draft.n!==39))return hold(t('Cambió la lista','The order set changed'),t('Revisa las salidas de la mesa antes de usar su frecuencia.','Check the desk outcomes before using their frequency.'))
  const batch=pairs?pairs.stats.batch:draft?perBatch(draft.n,draft.extra.length,cfg.minutes,cfg.review):forecast(cfg)
  const out=cost(batch,cfg)
  let context=''
  if(pairs){
    const {byOrder,gains,ties,losses}=pairs.stats
    context=t(`Con mejora, ${gains}. Sin cambio, ${ties}. Con demora, ${losses}. Diferencia acumulada cuando la hoja fue primero, ${numeric(byOrder.sheet)} s. Con la propuesta primero, ${numeric(byOrder.trial)} s.`,`${gains} faster, ${ties} tied, ${losses} slower. Total time saved with the sheet first was ${numeric(byOrder.sheet)} s. With the proposal first it was ${numeric(byOrder.trial)} s.`)
  }else{
    const affected=draft?draft.extra.length:cfg.helped
    el('dots').innerHTML=Array.from({length:batch.n},(_,i)=>`<span class="${i<affected?'chosen':''}"></span>`).join('')
    const prefix=draft?t('Solo los borradores adicionales cuentan como mejora supuesta. ','Only extra drafts count as hypothetical gains. '):''
    el('frequency').textContent=prefix+t(`${affected} de ${batch.n} × ${cfg.minutes} min. Cada pedido requiere ${cfg.review} s adicionales de revisión.`,`${affected} of ${batch.n} × ${cfg.minutes} min. Each order adds ${cfg.review} s of review.`)
    context=t(`En el lote de ${batch.n}, la mejora bruta suma ${numeric(affected*cfg.minutes*60)} s. Revisar consume ${numeric(cfg.review*batch.n)} s.`,`Across ${batch.n} orders, the gross improvement is ${numeric(affected*cfg.minutes*60)} s. Review takes ${numeric(cfg.review*batch.n)} s.`)
  }
  const title={'no-gain':t('Sin tiempo aprovechable','No reusable time'),
    'short':t('No cubre el costo','Below cost'),
    'equal':t('Justo en equilibrio','At break-even'),
    'above':t('Supera el costo supuesto','Above the assumed cost')}[out.state]
  const exposure=out.target===null?t('Sin mínimo viable','No viable target'):numeric(out.target)
  el('result').className=''
  el('result').innerHTML=`<div class="kicker">${t('Balance estimado  /  3 meses  /  MXN','Estimated balance  /  3 months  /  MXN')}</div>
    <h2>${title}</h2>
    <div class="big ${cash(out.net).length>12?'long':''}">${cash(out.net)}</div>
    <div class="metrics">
     <div><span>${t('Tiempo neto por pedido','Net time saved per order')}</span><strong>${numeric(out.seconds,2)} s</strong></div>
     <div><span>${t('Valor del tiempo','Value of time')}</span><strong>${cash(out.gross)}</strong></div>
     <div><span>${t('Costo en tres meses','Three-month cost')}</span><strong>${cash(out.cost)}</strong></div>
    </div>
    <div class="target"><strong>${exposure}</strong><span>${out.target===null?t('Más pedidos no compensan el tiempo perdido o inutilizable.','More orders cannot offset lost or unusable time.'):t('pedidos al mes para cubrir el costo','orders per month to cover costs')}</span></div>
    <p>${context}${out.gross-out.cost!==out.net?' '+t('Hay un centavo de diferencia por el redondeo de cada importe.','Rounding each amount creates a one-cent difference.'):''}</p>`
  if(el('sensitivity')){
    el('sensitivity').hidden=false
    chart(cfg)
  }
}

function changed(e){
  const f=e.target
  if(f.dataset.key)inputs[f.dataset.key]=f.value
  else if(f.dataset.row!==undefined)records[mode][f.dataset.row][f.dataset.col]=f.value
  else return
  refresh()
}
el('lang').onclick=()=>{en=!en;linkstate();render()}
el('desk').addEventListener('input',changed)
el('desk').addEventListener('change',e=>{if(e.target.tagName==='SELECT')changed(e)})
render()
if(['#setup','#result','#sheets','#method'].includes(location.hash))el(location.hash.slice(1))?.scrollIntoView()
