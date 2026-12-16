/* ¿Cómo Pago? — con qué conviene pagar en Brasil */
{
const WEB = 'https://rgaston.github.io/comopago/'; // calculadora web: abre los perfiles compartidos (#import=)

/* ---------- Catálogo ---------- */
const BANKS = [['bna','Banco Nación'],['galicia','Galicia'],['santander','Santander'],['bbva','BBVA'],['macro','Macro'],['bapro','Banco Provincia'],['ciudad','Banco Ciudad'],['icbc','ICBC'],['supervielle','Supervielle'],['hipotecario','Hipotecario'],['brubank','Brubank'],['mp','Mercado Pago'],['naranjax','Naranja X'],['uala','Ualá'],['otro','Otro banco']];
// k, nombre, clave CriptoYa ARS, clave CriptoYa BRL, ¿paga desde dólares?, base si no hay tasa en vivo, recargo extra estimado %
const PIX = [
  ['cocos','Cocos','cocoscrypto',null,true],
  ['belo','Belo','belo','belo',true],
  ['lemon','Lemon','lemoncash',null,true],
  ['astropay','AstroPay','astropay',null,true],
  ['takenos','Takenos','takenos',null,true],
  ['wallbit','Wallbit','wallbit',null,true],
  ['eldorado','El Dorado','eldoradop2p',null,true],
  ['fiwind','Fiwind','fiwind',null,true],
  ['mp','Mercado Pago',null,null,true,'cripto',1.5],
  ['prex','Prex',null,null,true,'mep',2],
  ['otra','Otra app',null,null,true,'mep',2]
].map(([k,n,cy,cyb,usd,base,x])=>({k,n,cy,cyb,usd,base,x:x||0}));
const PIXM = Object.fromEntries(PIX.map(a=>[a.k,a]));
const BANKM = Object.fromEntries(BANKS);
const CASH = [['usd','Dólares en billetes'],['brl','Reales en billetes'],['ars','Pesos en billetes']];
const CASHM = Object.fromEntries(CASH);
const USDV = {mep:'MEP',blue:'blue',oficial:'oficial',cripto:'cripto'};

const STEPS = [
  {k:'name', title:'¿Cómo te llamás?', help:'Si viajás con alguien, después podés agregar a cada persona con sus propios medios de pago.'},
  {k:'credit', title:'¿Qué tarjetas de crédito tenés?', help:'Tocá cada tarjeta y elegí cómo pensás pagar el resumen. Si lo pagás con dólares propios, evitás la percepción del 30%.',
    items:BANKS, vars:[['ars','Resumen en pesos'],['usd','Resumen en dólares']]},
  {k:'debit', title:'¿Y tarjetas de débito?', help:'Si tu cuenta tiene dólares cargados y la tarjeta debita de ahí, marcá «Cuenta en dólares».',
    items:BANKS, vars:[['ars','Cuenta en pesos'],['usd','Cuenta en dólares']]},
  {k:'pix', title:'¿Con qué apps podés pagar con Pix?', help:'Marcá desde qué saldo pagarías: pesos o dólares.',
    items:PIX.map(a=>[a.k,a.n]), vars:[['ars','Desde pesos'],['usd','Desde dólares']]},
  {k:'cash', title:'¿Llevás efectivo?', help:'El efectivo en dólares o pesos se cambia en una casa de cambio en Brasil.',
    items:CASH, vars:[['x','Llevo']]},
  {k:'done', title:'¡Listo!', help:''}
];

const DEF_SET = {net:1.5, pix:1, cashUsd:4, cashArs:15, recover:false, usdVal:'mep'};
// Cotizaciones de respaldo (15/12/2026) por si no hay internet en el primer uso
const FALLBACK = {at:Date.parse('2026-12-15T20:00:00Z'), brlusd:5.7628, oficial:1650, blue:1705, mep:1672.6, cripto:1759.82, tarjeta:2145, ccl:1759.9,
  usdtArs:{cocoscrypto:1766,belo:1768,lemoncash:1784.15,astropay:1810.95,takenos:1805.62,wallbit:1826.28,eldoradop2p:1799.82,fiwind:1763}, usdtBrl:{belo:5.77}, usdtBrlMkt:5.77, banks:{prex:1641,bna:1650}, fallback:true};

/* ---------- Estado ---------- */
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let people = load('pb-people', []);
let S = Object.assign({}, DEF_SET, load('pb-set', {}));
let R = load('pb-rates', null) || FALLBACK;
let who = load('pb-who', 'all');
let loading = false, openMore = false;

/* ---------- Utilidades ---------- */
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = s => { s=String(s??'').trim().replace(/\s|\$|R/g,''); if(s.includes(',')) s=s.replace(/\./g,'').replace(',','.'); else if(/^\d{1,3}(\.\d{3})+$/.test(s)) s=s.replace(/\./g,''); const n=parseFloat(s); return isFinite(n)?n:0; };
const fmt = (n,d=0) => Number(n||0).toLocaleString('es-AR',{minimumFractionDigits:d,maximumFractionDigits:d});
const ars = n => '$ ' + fmt(n, Math.abs(n)<1000?2:0);
const usd = n => 'US$ ' + fmt(n,2);
const uid = () => Math.random().toString(36).slice(2,9);
const toast = t => { const d=document.createElement('div'); d.className='toast'; d.textContent=t; document.body.appendChild(d); setTimeout(()=>d.remove(),2200); };
const persist = () => save('pb-people', people);

/* ---------- Cotizaciones ---------- */
async function getRates(){
  if(loading) return; loading=true; $('rateAge').textContent='Actualizando…';
  const j = u => fetch(u,{cache:'no-store'}).then(r=>{ if(!r.ok) throw new Error(r.status); return r.json(); });
  const [d,er,ua,ub,bk] = await Promise.allSettled([
    j('https://dolarapi.com/v1/dolares'), j('https://open.er-api.com/v6/latest/USD'),
    j('https://criptoya.com/api/usdt/ars/1'), j('https://criptoya.com/api/usdt/brl/1'), j('https://criptoya.com/api/bancostodos')]);
  const now = Date.now()/1000, fresh = (t,days) => t && now - t < days*86400;
  const N = {...R, at:Date.now(), fallback:false};
  let ok = false;
  if(d.status==='fulfilled'){
    const g = c => (d.value.find(x=>x.casa===c)||{}).venta;
    Object.assign(N,{oficial:g('oficial'),blue:g('blue'),mep:g('bolsa'),cripto:g('cripto'),tarjeta:g('tarjeta'),ccl:g('contadoconliqui')});
    ok = true;
  }
  if(er.status==='fulfilled' && er.value.rates && er.value.rates.BRL) N.brlusd = er.value.rates.BRL; else ok = false;
  if(ua.status==='fulfilled'){ N.usdtArs={}; for(const [k,v] of Object.entries(ua.value)) if(v && v.totalAsk>0 && fresh(v.time,2)) N.usdtArs[k]=v.totalAsk; }
  if(ub.status==='fulfilled'){ N.usdtBrl={}; const bids=[];
    for(const [k,v] of Object.entries(ub.value)) if(v && v.totalBid>0 && fresh(v.time,2)){ N.usdtBrl[k]=v.totalBid; bids.push(v.totalBid); }
    bids.sort((a,b)=>a-b); if(bids.length) N.usdtBrlMkt = bids[Math.floor(bids.length/2)]; }
  if(bk.status==='fulfilled'){ N.banks={}; for(const [k,v] of Object.entries(bk.value)) if(v && v.ask>0 && fresh(v.time,4)) N.banks[k]=v.ask; }
  loading=false;
  if(ok){ R=N; save('pb-rates',R); } else toast('Sin conexión: uso las últimas cotizaciones guardadas');
  renderAll();
}
function ageText(){
  if(R.fallback) return 'Cotizaciones de respaldo';
  const m = Math.round((Date.now()-R.at)/60000);
  return m<1 ? 'Actualizado recién' : m<60 ? `Actualizado hace ${m} min` : `Actualizado hace ${Math.round(m/60)} h`;
}

/* ---------- Cálculo ---------- */
const usdVal = () => R[S.usdVal] || R.mep;
function label(m){
  if(m.t==='credit') return `Crédito ${BANKM[m.e]||m.e} · resumen en ${m.c==='usd'?'dólares':'pesos'}`;
  if(m.t==='debit') return `Débito ${BANKM[m.e]||m.e} · cuenta en ${m.c==='usd'?'dólares':'pesos'}`;
  if(m.t==='pix') return `Pix con ${(PIXM[m.e]||{}).n||m.e} · desde ${m.c==='usd'?'dólares':'pesos'}`;
  return `Efectivo: ${(CASHM[m.e]||m.e).toLowerCase()}`;
}
function short(m){
  if(m.t==='credit') return `Crédito ${BANKM[m.e]||m.e} · ${m.c==='usd'?'en dólares':'en pesos'}`;
  if(m.t==='debit') return `Débito ${BANKM[m.e]||m.e} · ${m.c==='usd'?'dólares':'pesos'}`;
  if(m.t==='pix') return `Pix ${(PIXM[m.e]||{}).n||m.e} · ${m.c==='usd'?'dólares':'pesos'}`;
  return `Efectivo · ${m.e==='usd'?'dólares':m.e==='brl'?'reales':'pesos'}`;
}
const kind = m => m.t==='pix' ? 'Pix' : m.t==='cash' ? 'Efectivo' : 'Tarjeta';
function cost(m){
  if(m.fix>0) return {pb:m.fix, live:true, how:`Usás la cotización que cargaste: ${ars(m.fix)} por real.`};
  const upb = (1+S.net/100)/R.brlusd, uv = usdVal();
  if(m.t==='credit' || m.t==='debit'){
    if(m.c==='ars'){ const r = S.recover ? R.oficial : R.tarjeta;
      return {pb:upb*r, live:true, how:`La tarjeta pasa cada real a US$ ${fmt(upb,4)} (cambio de mercado + ${fmt(S.net,1)}% de la red) y te lo cobra al dólar ${S.recover?'oficial, porque contás la percepción como recuperable':'tarjeta'}: ${ars(r)}.`}; }
    return {pb:upb*uv, live:true, how:`Se paga con tus dólares: US$ ${fmt(upb,4)} por real (mercado + ${fmt(S.net,1)}% de la red). Cada dólar tuyo vale ${ars(uv)} (dólar ${USDV[S.usdVal]}).`};
  }
  if(m.t==='pix'){
    const a = PIXM[m.e] || PIXM.otra;
    const bpu = (a.cyb && R.usdtBrl && R.usdtBrl[a.cyb]) || R.usdtBrlMkt || R.brlusd;
    if(m.c==='usd') return {pb:uv/bpu*(1+S.pix/100), live:!!a.cy, how:`${a.cy?'':a.n+' no publica su tasa, así que es un estimado. '}Tus dólares (${ars(uv)} c/u, dólar ${USDV[S.usdVal]}) se convierten a R$ ${fmt(bpu,3)} cada uno, más ${fmt(S.pix,1)}% estimado de la app.`};
    const x = a.cy && R.usdtArs && R.usdtArs[a.cy];
    if(x) return {pb:x/bpu*(1+S.pix/100), live:true, how:`${a.n} cotiza el dólar digital a ${ars(x)} ahora. Cada dólar se convierte a R$ ${fmt(bpu,3)} para el Pix, más ${fmt(S.pix,1)}% estimado.`};
    const base = (a.k==='prex' && R.banks && R.banks.prex) || R[a.base] || R.mep, p = a.x + S.pix;
    return {pb:base/R.brlusd*(1+p/100), live:false, how:`${a.n} no publica su tasa. Estimado: dólar ${a.k==='prex'?'de Prex':USDV[a.base]||a.base} (${ars(base)}) + ${fmt(p,1)}%. Para que sea exacto, cargá los pesos por real que te muestra la app.`};
  }
  if(m.e==='usd') return {pb:R.blue/R.brlusd*(1+S.cashUsd/100), live:true, how:`Billetes valuados al dólar blue (${ars(R.blue)}); la casa de cambio en Brasil te da ~${fmt(S.cashUsd,1)}% menos que el mercado.`};
  if(m.e==='brl') return {pb:R.mep/R.brlusd, live:true, how:'Ya tenés reales: se valúan al MEP. Si sabés a cuánto los compraste, cargalo.'};
  return {pb:R.blue/R.brlusd*(1+S.cashArs/100), live:false, how:`Los pesos se cambian mal en Brasil: estimado ${fmt(S.cashArs,1)}% peor que el blue.`};
}
function ranking(brl){
  const disc = Math.min(Math.max(num($('disc').value),0),100)/100;
  const out = [];
  for(const p of people) for(const m of p.ms){
    const c = cost(m), d = (m.t==='pix'||m.t==='cash') ? disc : 0;
    out.push({p, m, ...c, tot:c.pb*brl*(1-d)});
  }
  return out.filter(x=>isFinite(x.tot)).sort((a,b)=>a.tot-b.tot);
}

/* ---------- Vista: calcular ---------- */
function renderCalc(){
  $('moreBtn').hidden = true;
  const brl = num($('brl').value);
  $('usd').textContent = usd(brl/R.brlusd);
  $('arsRef').textContent = ars(R.mep/R.brlusd);
  $('rateAge').textContent = ageText();
  if(!people.length){
    $('best').hidden = true; $('who').innerHTML='';
    $('rank').innerHTML = `<li class="empty" style="display:block"><p>Contanos qué medios de pago tenés y te decimos con cuál conviene pagar.</p><button class="primary" data-act="wizard">Cargar mis medios de pago</button></li>`;
    return;
  }
  if(who!=='all' && !people.some(p=>p.id===who)) who='all';
  $('who').innerHTML = people.length>1 ? [['all','Todos']].concat(people.map(p=>[p.id,p.name])).map(([v,t])=>`<button data-who="${esc(v)}" aria-pressed="${v===who}">${esc(t)}</button>`).join('') : '';
  const all = ranking(brl), list = all.filter(x=>who==='all'||x.p.id===who);
  if(!list.length){ $('best').hidden=true; $('rank').innerHTML=`<li class="empty" style="display:block"><p>Todavía no cargaste medios de pago.</p><button class="primary" data-act="people">Ir a Personas</button></li>`; return; }
  const b = list[0], w = list[list.length-1], many = people.length>1, TOP = 3;
  if(brl<=0){ $('best').hidden=true; $('moreBtn').hidden=true; $('rank').innerHTML='<li class="empty" style="display:block"><p>Escribí el precio en reales y te digo con qué conviene pagar.</p></li>'; return; }
  $('best').hidden = false;
  $('best').innerHTML = `<div class="k">${many&&who==='all'?'Conviene que pague':'Conviene pagar con'}</div>
    <div class="n">${many&&who==='all'?esc(b.p.name)+' · ':''}${esc(short(b.m))}</div>
    <div class="t">${ars(b.tot)}</div>
    <div class="s">≈ ${usd(b.tot/usdVal())} · ${ars(b.pb)} por real${list.length>1?` · ahorrás ${ars(w.tot-b.tot)} vs. la más cara`:''}</div>`;
  $('rank').innerHTML = list.map((x,i)=>{ const d=x.tot-b.tot;
    return `<li class="${i?'':'win'}${i>=TOP?' more':''}" data-i="${all.indexOf(x)}" tabindex="0" role="button" aria-label="${esc(label(x.m))}">
      <span class="pos">${i+1}</span>
      <span class="nm">${esc(short(x.m))}</span>
      <span class="tot">${ars(x.tot)}</span>
      <span class="sub">${many?`<b class="pn">${esc(x.p.name)}</b> · `:''}${ars(x.pb)} por real <span class="tag ${x.live?'live':'est'}">${x.live?'En vivo':'Estimado'}</span></span>
      <span class="sub2">${d>0.005?`<span class="diff">+${fmt(d/b.tot*100,1)}%</span>`:usd(x.tot/usdVal())}</span>
      <span class="bar"><i style="width:${(x.tot/w.tot*100).toFixed(1)}%"></i></span></li>`; }).join('');
  const extra = list.length - TOP;
  $('moreBtn').hidden = extra<=0;
  $('rank').classList.toggle('open', openMore);
  $('moreBtn').textContent = openMore ? 'Mostrar solo las 3 mejores' : `Ver ${extra} opci${extra===1?'ón':'ones'} más`;
  $('rank')._all = all;
}
function openDetail(x){
  const m = x.m;
  dlg(label(m), `<p class="lead">${esc(x.p.name)} · ${kind(m)}</p><p>${esc(x.how)}</p>
    <p><b>${ars(x.pb)}</b> por real → <b>${ars(x.tot)}</b> en total (≈ ${usd(x.tot/usdVal())}).</p>
    <div class="f"><label for="fix">Pesos por real que te muestra la app (opcional)</label><input id="fix" inputmode="decimal" placeholder="Vacío = usar el cálculo" value="${m.fix>0?esc(fmt(m.fix,2)):''}"><small>Simulá un pago en la app y copiá cuántos pesos te cobra por cada real. Pisa el cálculo hasta que lo borres.</small></div>`,
    [['Borrar dato','',()=>{delete m.fix;persist();renderAll();}],['Guardar','primary',()=>{const v=num($('fix').value); if(v>0) m.fix=v; else delete m.fix; persist(); renderAll();}]]);
}

/* ---------- Vista: personas ---------- */
function renderPeople(){
  $('people').innerHTML = people.length ? people.map(p=>`<div class="person"><h3>${esc(p.name)}<span class="note">${p.ms.length} medio${p.ms.length===1?'':'s'}</span></h3>
    <ul>${p.ms.map(m=>`<li>${esc(label(m))}</li>`).join('')||'<li>Sin medios de pago</li>'}</ul>
    <div class="acts"><button data-edit="${esc(p.id)}">Editar</button><button data-share="${esc(p.id)}">Compartir</button><button data-del="${esc(p.id)}">Borrar</button></div></div>`).join('')
    : '<div class="empty"><p>Todavía no hay nadie. Empezá por vos.</p></div>';
}
const encodeP = p => btoa(unescape(encodeURIComponent(JSON.stringify({n:p.name,m:p.ms.map(m=>[m.t,m.e,m.c])}))));
function decodeP(s){
  s = String(s).trim(); const i = s.indexOf('import='); if(i>=0) s = decodeURIComponent(s.slice(i+7));
  const o = JSON.parse(decodeURIComponent(escape(atob(s))));
  const valid = m => Array.isArray(m) && ['credit','debit','pix','cash'].includes(m[0]) && typeof m[1]==='string' && typeof m[2]==='string';
  return {id:uid(), name:String(o.n||'Amigo').slice(0,40), ms:(o.m||[]).filter(valid).map(([t,e,c])=>({t,e:e.slice(0,20),c:c.slice(0,4)}))};
}
function sharePerson(p){
  const link = WEB + '#import=' + encodeURIComponent(encodeP(p));
  dlg('Compartir el perfil de '+p.name, `<p class="lead">Mandale este link a quien viaja con vos. Al abrirlo (en la web o pegándolo en «Importar» en la app) se agregan tus medios de pago.</p><textarea id="shareTxt" readonly>${esc(link)}</textarea>`,
    [['Copiar link','primary',async()=>{ try{ await navigator.clipboard.writeText(link); toast('Link copiado'); }catch(e){ const t=$('shareTxt'); t.select(); document.execCommand&&document.execCommand('copy'); toast('Link copiado'); } return false; }]]);
}
function importDialog(pre){
  dlg('Importar perfil', `<p class="lead">Pegá el link o el código que te compartieron.</p><textarea id="impTxt">${esc(pre||'')}</textarea>`,
    [['Importar','primary',()=>{ try{ const p=decodeP($('impTxt').value); people.push(p); persist(); renderAll(); toast(p.name+' se agregó'); }catch(e){ toast('Ese código no es válido'); return false; } }]]);
}

/* ---------- Vista: cotizaciones ---------- */
function renderRates(){
  $('ratesInfo').textContent = ageText() + (R.fallback?' (todavía no se pudo conectar).':'. Se actualizan solas cada 5 minutos mientras la app está abierta.');
  const rows = [['Real','R$ '+fmt(R.brlusd,3)+' por US$','Mercado'],['Dólar oficial',ars(R.oficial),'Venta'],['Dólar tarjeta',ars(R.tarjeta),'Oficial + 30%'],['Dólar MEP',ars(R.mep),'Venta'],['Dólar blue',ars(R.blue),'Venta'],['Dólar cripto',ars(R.cripto),'USDT promedio'],['Dólar digital → reales','R$ '+fmt(R.usdtBrlMkt||0,3),'Lo que dan por 1 USDT en Brasil']];
  const apps = PIX.filter(a=>a.cy).map(a=>{ const x=R.usdtArs&&R.usdtArs[a.cy]; const bpu=(a.cyb&&R.usdtBrl&&R.usdtBrl[a.cyb])||R.usdtBrlMkt||R.brlusd; return [a.n, x?ars(x):'—', x?ars(x/bpu*(1+S.pix/100)):'—']; });
  $('rates').innerHTML = `<table><thead><tr><th>Cotización</th><th>Valor</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r[0]}<small>${r[2]}</small></td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table>
    <h2>Apps con tasa en vivo</h2><table><thead><tr><th>App</th><th>Dólar digital</th><th>Por real con Pix</th></tr></thead><tbody>${apps.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table>`;
  const F = [['net','Recargo de la tarjeta al convertir reales a dólares','%'],['pix','Costo de conversión de las apps de Pix','%'],['cashUsd','Pérdida al cambiar dólares en Brasil','%'],['cashArs','Pérdida al cambiar pesos en Brasil','%']];
  $('settings').innerHTML = F.map(([k,l])=>`<div class="f"><label for="s-${k}">${l} (%)</label><input id="s-${k}" data-s="${k}" inputmode="decimal" value="${esc(fmt(S[k],1))}"></div>`).join('')
    + `<div class="f"><label for="s-usdVal">¿Cuánto vale un dólar que ya tenés?</label><select id="s-usdVal" data-s="usdVal">${Object.entries(USDV).map(([v,t])=>`<option value="${v}"${v===S.usdVal?' selected':''}>Dólar ${t}</option>`).join('')}</select><small>Para comparar pagar con tus dólares contra pagar con pesos.</small></div>`
    + `<div class="f"><label for="s-recover">Percepción del 30% de la tarjeta</label><select id="s-recover" data-s="recover"><option value="0"${S.recover?'':' selected'}>Contarla como gasto</option><option value="1"${S.recover?' selected':''}>La recupero (Ganancias o devolución)</option></select></div>`;
}

/* ---------- Asistente ---------- */
let wz = null;
function openWizard(person){
  wz = {i: person ? 1 : 0, editing: !!person, p: person ? JSON.parse(JSON.stringify(person)) : {id:uid(), name:'', ms:[]}};
  $('wizard').hidden = false; renderWizard();
}
function renderWizard(){
  const st = STEPS[wz.i];
  $('wzStep').textContent = wz.i<STEPS.length-1 ? `Paso ${wz.i+1} de ${STEPS.length-1}` : '';
  $('wzTitle').textContent = st.k==='name'||!wz.p.name ? st.title : (st.k==='done' ? st.title : wz.p.name+': '+st.title.charAt(0).toLowerCase()+st.title.slice(1));
  $('wzHelp').textContent = st.help;
  $('wzBack').hidden = wz.i===0 || st.k==='done';
  $('wzNext').textContent = st.k==='done' ? 'Ver con qué conviene pagar' : st.k==='cash' ? 'Guardar' : 'Siguiente';
  if(st.k==='name') $('wzBody').innerHTML = `<div class="f"><label for="wzName">Nombre</label><input id="wzName" maxlength="40" autocomplete="off" value="${esc(wz.p.name)}" placeholder="Por ejemplo: Gastón"></div>`;
  else if(st.k==='done') $('wzBody').innerHTML = `<p>Guardamos ${wz.p.ms.length} medio${wz.p.ms.length===1?'':'s'} de pago de <b>${esc(wz.p.name)}</b>.</p><ul>${wz.p.ms.map(m=>`<li>${esc(label(m))}</li>`).join('')}</ul><div class="acts"><button id="wzAnother">¿Viajás con alguien? Agregar otra persona</button></div>`;
  else {
    const has = (e,c) => wz.p.ms.some(m=>m.t===st.k&&m.e===e&&m.c===c);
    $('wzBody').innerHTML = st.items.map(([e,n])=>{
      const vars = st.k==='pix' && !(PIXM[e]||{}).usd ? st.vars.slice(0,1) : st.vars;
      return `<div class="opt"><span class="on">${esc(n)}</span><span class="vs">${vars.map(([c,t])=>`<button data-e="${e}" data-c="${c}" aria-pressed="${has(e,c)}">${t}</button>`).join('')}</span></div>`; }).join('');
  }
  const f = $('wzName'); if(f) setTimeout(()=>f.focus(),50);
}
function wizardNext(){
  const st = STEPS[wz.i];
  if(st.k==='name'){ const n=$('wzName').value.trim(); if(!n){ toast('Poné un nombre'); return; } wz.p.name=n; }
  if(st.k==='cash'){
    const i = people.findIndex(p=>p.id===wz.p.id);
    // conserva las cotizaciones cargadas a mano
    if(i>=0){ const old=people[i].ms; for(const m of wz.p.ms){ const o=old.find(x=>x.t===m.t&&x.e===m.e&&x.c===m.c); if(o&&o.fix) m.fix=o.fix; } people[i]=wz.p; } else people.push(wz.p);
    persist(); renderAll();
  }
  if(st.k==='done'){ closeWizard(); location.hash='#calc'; return; }
  wz.i++; renderWizard(); $('wizard').querySelector('.sheet-in').scrollTop=0;
}
function closeWizard(){ $('wizard').hidden = true; wz = null; }

/* ---------- Diálogo ---------- */
let dlgBtns = [];
function dlg(title, html, btns){
  $('dlgTitle').textContent = title; $('dlgBody').innerHTML = html;
  dlgBtns = btns || [];
  $('dlgFoot').innerHTML = '<button data-b="-1">Cerrar</button>' + dlgBtns.map((b,i)=>`<button class="${b[1]}" data-b="${i}">${esc(b[0])}</button>`).join('');
  $('dlg').hidden = false;
}
$('dlgFoot').addEventListener('click', async e=>{
  const b = e.target.closest('[data-b]'); if(!b) return; const i=+b.dataset.b;
  if(i>=0){ const r = await dlgBtns[i][2](); if(r===false) return; }
  $('dlg').hidden = true;
});
$('dlgClose').addEventListener('click', ()=>{ $('dlg').hidden = true; });

/* ---------- Navegación ---------- */
function route(){
  let v = location.hash.slice(1);
  if(v.startsWith('import=')){ const code=location.hash; history.replaceState(null,'','#people'); v='people'; setTimeout(()=>importDialog(code),0); }
  if(!['calc','people','rates'].includes(v)) v='calc';
  for(const s of document.querySelectorAll('.view')) s.hidden = s.id !== 'v-'+v;
  for(const a of document.querySelectorAll('.tabs a')){ if(a.dataset.v===v) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); }
  window.scrollTo(0,0);
}
function renderAll(){ renderCalc(); renderPeople(); renderRates(); }

/* ---------- Eventos ---------- */
$('brl').value = load('pb-brl','');
$('disc').value = load('pb-disc','0');
$('brl').addEventListener('input', ()=>{ save('pb-brl',$('brl').value); renderCalc(); });
$('disc').addEventListener('input', ()=>{ save('pb-disc',$('disc').value); renderCalc(); });
$('who').addEventListener('click', e=>{ const b=e.target.closest('[data-who]'); if(!b) return; who=b.dataset.who; save('pb-who',who); renderCalc(); });
const pick = e => { const li=e.target.closest('li[data-i]'); if(li) openDetail($('rank')._all[+li.dataset.i]); };
$('rank').addEventListener('click', e=>{ const a=e.target.closest('[data-act]'); if(a){ a.dataset.act==='wizard' ? openWizard() : (location.hash='#people'); return; } pick(e); });
$('rank').addEventListener('keydown', e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); pick(e); } });
$('refresh').addEventListener('click', getRates);
$('moreBtn').addEventListener('click', ()=>{ openMore=!openMore; renderCalc(); });
$('addPerson').addEventListener('click', ()=>openWizard());
$('importBtn').addEventListener('click', ()=>importDialog(''));
$('people').addEventListener('click', e=>{
  const b=e.target.closest('button'); if(!b) return;
  const id=b.dataset.edit||b.dataset.share||b.dataset.del, p=people.find(x=>x.id===id); if(!p) return;
  if(b.dataset.edit) openWizard(p);
  else if(b.dataset.share) sharePerson(p);
  else dlg('¿Borrar a '+p.name+'?','<p>Se borran sus medios de pago de este dispositivo.</p>',[['Borrar','primary',()=>{ people=people.filter(x=>x.id!==id); persist(); renderAll(); }]]);
});
$('settings').addEventListener('change', e=>{ const k=e.target.dataset.s; if(!k) return;
  S[k] = k==='usdVal' ? e.target.value : k==='recover' ? e.target.value==='1' : num(e.target.value); save('pb-set',S); renderCalc(); renderRates(); });
$('resetSet').addEventListener('click', ()=>{ S={...DEF_SET}; save('pb-set',S); renderAll(); toast('Supuestos restaurados'); });
$('wzNext').addEventListener('click', wizardNext);
$('wzBack').addEventListener('click', ()=>{ wz.i--; renderWizard(); });
$('wzClose').addEventListener('click', closeWizard);
$('wzBody').addEventListener('keydown', e=>{ if(e.key==='Enter' && e.target.id==='wzName') wizardNext(); });
$('wzBody').addEventListener('click', e=>{
  if(e.target.id==='wzAnother'){ wz={i:0, editing:false, p:{id:uid(),name:'',ms:[]}}; renderWizard(); return; }
  const b=e.target.closest('button[data-e]'); if(!b) return; const t=STEPS[wz.i].k, {e:en,c}=b.dataset;
  const i=wz.p.ms.findIndex(m=>m.t===t&&m.e===en&&m.c===c);
  if(i>=0) wz.p.ms.splice(i,1); else wz.p.ms.push({t,e:en,c});
  b.setAttribute('aria-pressed', i<0);
});
document.addEventListener('keydown', e=>{ if(e.key==='Escape'){ if(!$('dlg').hidden) $('dlg').hidden=true; else if(wz) closeWizard(); } });
window.addEventListener('hashchange', route);
document.addEventListener('visibilitychange', ()=>{ if(!document.hidden && Date.now()-R.at>5*60000) getRates(); });
setInterval(()=>{ if(!document.hidden) getRates(); }, 5*60000);

const isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
if(isNative) $('apkLink').remove(); // las actualizaciones de la app instalada llegan por la tienda
const importing = location.hash.includes('import=');
route(); renderAll(); getRates();
if(!people.length && !importing) openWizard();
if('serviceWorker' in navigator && location.protocol==='https:' && location.hostname!=='localhost') navigator.serviceWorker.register('sw.js').catch(()=>{});
}
