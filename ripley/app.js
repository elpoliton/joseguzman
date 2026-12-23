/* Mi contador Ripley — app web (PWA). Proyecto de Firebase propio (firebase.js): usuarios/{uid}; equipo en equipos/{código}. */
{

const $=s=>document.querySelector(s);
const $$=s=>document.querySelectorAll(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const dkey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pk=k=>{const[y,m,d]=String(k).split('-').map(Number);return new Date(y,(m||1)-1,d||1)};
const DIAS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const MES=['ene','feb','mar','abr','may','jun','jul','ago','set','oct','nov','dic'];
const fmt=k=>{const d=pk(k);return DIAS[d.getDay()]+' '+d.getDate()+' '+MES[d.getMonth()]};
const short=k=>{const d=pk(k);return DIAS[d.getDay()].slice(0,3)+' '+d.getDate()+'/'+pad(d.getMonth()+1)};
const today=()=>dkey(new Date());
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const safeSrc=u=>typeof u==='string'&&(u.startsWith('data:image/')||u.startsWith('/_blob/')||u.startsWith('https://')||u.startsWith('blob:'))?u:'';
const onlyDigits=s=>String(s??'').replace(/\D/g,'');
const soles=n=>'S/ '+(Number(n)||0).toLocaleString('es-PE',{minimumFractionDigits:0,maximumFractionDigits:2});
const KPI=['Seg. préstamo','Seg. tarjeta','Seg. vida'];
const TIPO={silver:'Silver',gold:'Gold'};

const DEF_LINKS=[{n:'Banco Ripley (web)',u:'https://www.bancoripley.com.pe/'}];
let ventas=[],clientes=[],dias={},timer={brk:null,venta:null},equipo=[],horario={filas:[]},myUid=null,unsubEq=[],cfg={meta:5,vendedor:'',dniModo:'completo',equipoCod:'',webSeguros:'',links:DEF_LINKS,equipo:false,alias:''};
let day=today(),range='semana',view='hoy',penMode='pend',cliMode='hoy',cliQ='',query='';
let form,editId=null,cliEdit=null,uploading=0,store=null,sampler=null,reading=null;
const fotoCache={},fotoCarga={},shown=new Set();
const BLANK='data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==';
const leerLS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const escribirLS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
let iaCfg=leerLS('jg-ripley-ia',{llave:'',modelo:'claude-haiku-5-5'});
const savedPiso=()=>{try{return +localStorage.getItem('rc-piso')||1}catch(e){return 1}};
const savedTurno=()=>{try{const t=localStorage.getItem('rc-turno');if(t==='manana'||t==='noche')return t}catch(e){}return new Date().getHours()<15?'manana':'noche'};
const TURNO={manana:'Mañana',noche:'Noche'};
const blank=()=>({piso:form?form.piso:savedPiso(),turno:form?form.turno:savedTurno(),tarjeta:'auto',tipo:'silver',prestamo:false,ptipo:'auto',kpi:[],fotos:[],fotosK:[],blobs:[],reg:{}});
form=blank();
let cform={int:[],est:'prospecto',fotos:[]},cUp=0;
const maskDni=d=>{d=onlyDigits(d);return d?(d.length>4?'••••'+d.slice(-4):'••••'+d):''};
let verTodoDni=false;try{verTodoDni=localStorage.getItem('ripley-ver-dni')==='1'}catch(e){}
const verDni=(id,d)=>(verTodoDni||shown.has(id))&&onlyDigits(d).length>4?onlyDigits(d):maskDni(d);
const repFull=()=>{const x=document.getElementById('repCel');return!!(x&&x.checked)};const dniRep=d=>repFull()?onlyDigits(d):maskDni(d);
const ojo=(id,d)=>!verTodoDni&&onlyDigits(d).length>4?`<button class="rv" data-rv="${esc(id)}" aria-label="${shown.has(id)?'Ocultar':'Ver'} DNI completo">${shown.has(id)?'Ocultar':'Ver'}</button>`:'';
const webSeg=()=>cfg.webSeguros||'la web de seguros';

let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2200)}
const setStatus=m=>{$('#status').textContent=m};

/* registro: qué hay que registrar por venta */
function tasks(v){const t=[];
  if(v.tarjeta)t.push(['valorados','Tarjeta '+(TIPO[v.tipo]||'')+' descargada en Valorados']);
  if((v.kpi||[]).length)t.push(['seguros','Seguros ('+(v.kpi||[]).map(k=>KPI[k-1]).join(', ')+') registrados en '+webSeg()]);
  if(v.prestamo)t.push(['prestamo','Préstamo '+(v.ptipo==='activo'?'activo':'automático')+' de '+soles(v.monto)+' registrado / desembolsado']);
  return t}
const pendOf=v=>tasks(v).filter(([k])=>!(v.reg&&v.reg[k]));

/* ---------- IA (API de Anthropic con la llave del asesor, guardada solo en este equipo) ---------- */
function iaListo(){sampler=iaCfg.llave?{json:iaJson}:null}
async function iaJson(prompt,{images=[],signal}={}){
  const content=[];for(const b of images){const d=await blobToData(b);content.push({type:'image',source:{type:'base64',media_type:(d.match(/^data:([^;]+)/)||[])[1]||'image/jpeg',data:d.split(',')[1]}})}
  content.push({type:'text',text:prompt+'\nResponde solo con el JSON, sin texto antes ni después.'});
  let r;try{r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal,headers:{'content-type':'application/json','x-api-key':iaCfg.llave,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
    body:JSON.stringify({model:iaCfg.modelo||'claude-haiku-5-5',max_tokens:600,messages:[{role:'user',content}]})})}
  catch(e){throw{code:e&&e.name==='AbortError'?'cancelled':'upstream_error'}}
  if(!r.ok){throw{code:r.status===401||r.status===403?'not_granted':r.status===429?'rate_limited':'upstream_error',status:r.status}}
  const j=await r.json(),t=(j.content||[]).filter(c=>c.type==='text').map(c=>c.text).join('');
  const m=t.match(/\{[\s\S]*\}/);if(!m)throw{code:'invalid_json'};try{return JSON.parse(m[0])}catch(e){throw{code:'invalid_json'}}}
iaListo();

/* ---------- almacenamiento ---------- */
const LS='ripley-contador-v1';
function lsLoad(){try{const o=JSON.parse(localStorage.getItem(LS)||'{}');ventas=o.ventas||[];clientes=o.clientes||[];dias=o.dias||{};timer=o.timer||timer;if(o.cfg)cfg={...cfg,...o.cfg};if(cfg.horario)horario=cfg.horario}catch(e){}}
function lsSave(){try{localStorage.setItem(LS,JSON.stringify({ventas,clientes,cfg,dias,timer}));return true}catch(e){toast('Sin espacio en este celular para más fotos');return false}}
const blobToData=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});
const upsert=(arr,v)=>{const i=arr.findIndex(x=>x.id===v.id);i>=0?arr[i]=v:arr.push(v)};
const local={
  async save(v){upsert(ventas,v);lsSave();render()},async del(id){ventas=ventas.filter(x=>x.id!==id);lsSave();render()},
  async saveCli(c){upsert(clientes,c);lsSave();render()},async delCli(id){clientes=clientes.filter(x=>x.id!==id);lsSave();render()},
  async saveCfg(c){cfg=c;lsSave();render()},
  async saveDia(k,o){dias[k]=o;lsSave();render()},async saveTimer(o){timer=o;lsSave();render()},async saveEquipo(){},async delEquipo(){},async saveHorario(h){horario=h;cfg.horario=h;lsSave();render()},
  async photo(blob){return{url:await blobToData(await compress(blob,900,.55))}}
};
async function compress(file,max,q){
  const url=URL.createObjectURL(file);
  try{const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url});
    const k=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');
    c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    return await new Promise(r=>c.toBlob(r,'image/jpeg',q))}finally{URL.revokeObjectURL(url)}
}
function useLocal(){lsLoad();store=local;myUid='local';setStatus('Solo en este celular · Entrar con mi cuenta');$('#login').hidden=true;$('#uName').textContent='sin cuenta (solo este celular)';$('#bkOut').textContent='Entrar con mi cuenta';resetInputs();render()}
$('#status').addEventListener('click',()=>{if(store===local)$('#bkOut').click()});
let F=null,base=null;
const TEAM=c=>F.db.collection('equipos').doc(String(c).toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,30));
/* Cierra la sesión y limpia el equipo. Si falta subir algo: el botón avisa y no sale; el candado (forzar) sale, pero sin borrar lo pendiente. */
let saliendo=false;
async function cerrarSesion(forzar){
  if(saliendo)return;saliendo=true;
  let subido=false;
  try{if(!F)F=await RipleyNube.cargar();toast('Cerrando sesión…');
    await Promise.race([F.db.waitForPendingWrites(),new Promise((_,no)=>setTimeout(()=>no(new Error('espera')),8000))]);subido=true}catch(e){}
  if(!subido&&!forzar){saliendo=false;toast('Aún hay datos sin subir. Conéctate a internet y vuelve a intentarlo.');return}
  try{await RipleyNube.salir()}catch(e){saliendo=false;toast('No se pudo cerrar la sesión. Vuelve a intentarlo.');return}
  try{localStorage.removeItem('ripley-candado');localStorage.removeItem('ripley-chat-v1');localStorage.removeItem('jg-ripley-ia');localStorage.removeItem('ripley-ver-dni')}catch(e){}
  if(subido){try{await F.db.terminate();await F.db.clearPersistence()}catch(e){}}
  location.reload()}
async function init(){
  const lm=t=>{$('#lMsg').textContent=t};const tryIn=async(t,f)=>{lm(t);try{await f()}catch(e){lm(RipleyNube.mensajeError(e))}};
  $('#gIn').onclick=()=>tryIn('Abriendo Google…',()=>RipleyNube.entrar('google'));
  $('#mIn').onclick=()=>tryIn('Abriendo Microsoft…',()=>RipleyNube.entrar('microsoft'));
  const eDat=()=>({m:$('#eMail').value.trim(),p:$('#ePass').value});
  const eOk=(m,p,needP=true,min=6)=>{if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)){lm('Escribe un correo válido.');$('#eMail').focus();return false}if(needP&&p.length<min){lm('La contraseña debe tener al menos '+min+' caracteres.');$('#ePass').focus();return false}return true};
  $('#eForm').onsubmit=e=>{e.preventDefault();const{m,p}=eDat();if(eOk(m,p))tryIn('Entrando…',()=>RipleyNube.entrarCorreo(m,p))};
  $('#eNew').onclick=()=>{const{m,p}=eDat();if(eOk(m,p,true,10))tryIn('Creando tu cuenta…',()=>RipleyNube.crearCuenta(m,p))};
  $('#eOlv').onclick=()=>{const{m}=eDat();if(eOk(m,'',false))tryIn('Enviando…',async()=>{await RipleyNube.recuperar(m);lm('Te envié un correo a '+m+' para cambiar tu contraseña. Revisa también la carpeta de spam.')})};
  $('#gLocal').onclick=()=>{escribirLS('jg-ripley-modo','local');Candado.quitar();useLocal()};
  if(leerLS('jg-ripley-modo','')==='local'){useLocal();return}
  Candado.alAbrir(()=>cerrarSesion(true));
  if(!window.RipleyNube){$('#lMsg').textContent='No se pudo cargar la conexión. Revisa el internet.';return}
  if(!RipleyNube.configurado()){$('#lMsg').textContent=RipleyNube.mensajeError({code:'sin-config'});['gIn','mIn','eIn','eNew','eOlv'].forEach(i=>{$('#'+i).disabled=true});return}
  try{F=await RipleyNube.cargar();try{await F.db.enablePersistence({synchronizeTabs:true})}catch(e){}}catch(e){$('#lMsg').textContent='Sin conexión con la base de datos. Puedes usar la app solo en este celular.';return}
  let started=false;
  F.auth.onAuthStateChanged(u=>{
    if(store===local)return;
    if(!u){Candado.quitar();$('#login').hidden=false;$('#lMsg').textContent='';return}Candado.exigir(u.uid);
    $('#login').hidden=true;$('#uName').textContent=u.displayName||u.email||'';if(started)return;started=true;startCloud(u)});
}
function startCloud(u){
  const uid=u.uid;myUid=uid;
  base=F.db.collection('usuarios').doc(uid);const col=base.collection('ventas'),ccol=base.collection('clientes'),fcol=base.collection('fotos');
  store={
    save:v=>col.doc(v.id).set(v),
    async del(id){const v=ventas.find(x=>x.id===id);await col.doc(id).delete();for(const f of [...((v&&v.fotos)||[]),...((v&&v.fotosK)||[])])if(f&&f.fs)fcol.doc(f.fs).delete().catch(()=>{})},
    saveCli:c=>ccol.doc(c.id).set(c),delCli:id=>ccol.doc(id).delete(),
    saveCfg:c=>base.set(c),
    saveDia:(k,o)=>base.collection('dias').doc(k).set(o),saveTimer:o=>base.collection('estado').doc('timer').set(o),
    saveEquipo:o=>cfg.equipoCod?TEAM(cfg.equipoCod).collection('asesores').doc(uid).set(o):Promise.resolve(),
    delEquipo:cod=>(cod||cfg.equipoCod)?TEAM(cod||cfg.equipoCod).collection('asesores').doc(uid).delete():Promise.resolve(),
    saveHorario:h=>(cfg.equipoCod?TEAM(cfg.equipoCod).collection('horarios').doc('semana'):base.collection('estado').doc('horario')).set(h),
    async photo(blob){const d=await blobToData(await compress(blob,1100,.62)),id=newId();fotoCache[id]=d;await fcol.doc(id).set({d,ts:Date.now()});return{fs:id}},
    async getFoto(id){const x=await fcol.doc(id).get();return x.exists?x.data().d:''}
  };
  setStatus('Conectando…');renderForm();
  setTimeout(ofrecerSubir,2500);
  const t0=setTimeout(()=>setStatus('Sin conexión: se guarda y se sube al volver el internet'),10000);
  col.orderBy('ts','desc').limit(3000).onSnapshot({includeMetadataChanges:false},s=>{
    ventas=s.docs.map(d=>({...d.data(),id:d.id}));
    if(!s.metadata.fromCache){clearTimeout(t0);setStatus('Guardado en tu cuenta ✓')}
    render()},e=>{clearTimeout(t0);setStatus(RipleyNube.mensajeError(e))});
  ccol.limit(3000).onSnapshot(s=>{clientes=s.docs.map(d=>({...d.data(),id:d.id}));render()},()=>{});
  let synced=false;
  base.collection('dias').limit(800).onSnapshot(s=>{const o={};s.docs.forEach(d=>{o[d.id]=d.data()});dias=o;render();if(!synced&&!s.metadata.fromCache){synced=true;setTimeout(syncEquipo,1500)}},()=>{});
  base.collection('estado').doc('timer').onSnapshot(s=>{const d=s.exists?s.data():{};timer={brk:+d.brk||null,venta:+d.venta||null};render()},()=>{});
  let lastCod=null;
  base.onSnapshot(s=>{if(s.exists){const d=s.data(),hadV=cfg.vendedor;
    cfg={meta:+d.meta||5,vendedor:typeof d.vendedor==='string'?d.vendedor:'',dniModo:d.dniModo==='ult4'?'ult4':'completo',
      webSeguros:typeof d.webSeguros==='string'?d.webSeguros:'',equipoCod:typeof d.equipoCod==='string'?d.equipoCod:'',
      brk:+d.brk||45,equipo:!!d.equipo,sup:!!d.sup,alias:typeof d.alias==='string'?d.alias.slice(0,30):'',
      links:Array.isArray(d.links)?d.links.filter(l=>l&&typeof l.u==='string'&&/^https?:\/\//.test(l.u)).map(l=>({n:String(l.n||'').slice(0,40),u:l.u.slice(0,400)})):DEF_LINKS};
    if(!editId&&!$('#fVend').value&&cfg.vendedor&&!hadV)$('#fVend').value=cfg.vendedor}
    if(cfg.equipoCod!==lastCod){lastCod=cfg.equipoCod;subEquipo()}render()},()=>{});
}
function ofrecerSubir(){if(leerLS('jg-ripley-subir','')!=='1')return;let o;try{o=JSON.parse(localStorage.getItem(LS)||'{}')}catch(e){o={}}
  const V=Array.isArray(o.ventas)?o.ventas:[],Cl=Array.isArray(o.clientes)?o.clientes:[];if(!V.length&&!Cl.length){escribirLS('jg-ripley-subir','');return}
  openDlg(`<h2>¿Subir lo de este celular a tu cuenta?</h2><p class="nota" style="font-size:15px">En este celular tienes ${V.length} ventas y ${Cl.length} clientes guardados sin cuenta. Si los subes, quedan en tu cuenta y los ves en cualquier equipo. Los que ya estén en tu cuenta no se duplican.</p><div class="row" style="margin-top:14px"><button class="ghost" id="noSub">Ahora no</button><button class="primary" id="okSub">Subir a mi cuenta</button></div>`);
  $('#noSub').onclick=()=>{escribirLS('jg-ripley-subir','');closeDlg()};
  $('#okSub').onclick=async()=>{closeDlg();toast('Subiendo…');const ok=await importData({...o,fotos:{}},'#bkMsg');if(ok)escribirLS('jg-ripley-subir','')}}
function subEquipo(){unsubEq.forEach(f=>{try{f()}catch(e){}});unsubEq=[];equipo=[];
  const hdoc=cfg.equipoCod?TEAM(cfg.equipoCod).collection('horarios').doc('semana'):base.collection('estado').doc('horario');
  unsubEq.push(hdoc.onSnapshot(s=>{horario=s.exists&&Array.isArray(s.data().filas)?s.data():{filas:[]};if(view==='hor')renderHor()},()=>{}));
  if(!cfg.equipoCod)return;
  unsubEq.push(TEAM(cfg.equipoCod).collection('asesores').limit(80).onSnapshot(s=>{equipo=s.docs.map(d=>({...d.data(),id:d.id}));if(view==='rep')renderRep();if(view==='hor')renderHor()},()=>{}));
}

/* ---------- cálculo ---------- */
function stats(list){
  const o={t:0,a:0,ac:0,sil:0,gol:0,p:0,pa:0,pac:0,monto:0,k:[0,0,0],piso:{1:0,2:0,3:0},vp:{1:0,2:0,3:0},pend:0,tm:0,tn:0};
  for(const v of list){
    if(v.tarjeta){o.t++;v.tarjeta==='auto'?o.a++:o.ac++;v.tipo==='gold'?o.gol++:o.sil++;o.piso[v.piso]=(o.piso[v.piso]||0)+1;if(v.turno==='manana')o.tm++;if(v.turno==='noche')o.tn++}
    (v.kpi||[]).forEach(k=>{if(k>=1&&k<=3)o.k[k-1]++});
    if(v.prestamo){o.p++;v.ptipo==='activo'?o.pac++:o.pa++;o.monto+=Number(v.monto)||0}
    o.vp[v.piso]=(o.vp[v.piso]||0)+1;o.pend+=pendOf(v).length}
  return o}
const ofDay=k=>ventas.filter(v=>v.fecha===k).sort((a,b)=>b.ts-a.ts);
function rangeStart(){const d=new Date();d.setHours(0,0,0,0);
  if(range==='semana'){d.setDate(d.getDate()-((d.getDay()+6)%7));return dkey(d)}
  if(range==='mes'){d.setDate(1);return dkey(d)}return '0000'}
const cliDue=c=>c.prox&&c.prox<=today()&&c.est!=='vendido'&&c.est!=='no';
const h12=h=>{if(!/^\d{2}:\d{2}$/.test(h||''))return'';let[H,M]=h.split(':').map(Number);const ap=H<12?'am':'pm';H=H%12||12;return H+':'+pad(M)+' '+ap};
const citaTxt=c=>c.prox?short(c.prox)+(c.hora?' · '+h12(c.hora):''):'';
const firstName=n=>String(n||'').trim().split(/\s+/)[0]||'';
function waLink(c,txt){const cel=onlyDigits(c.cel);if(cel.length!==9)return'';
  const msg=txt??`Hola${firstName(c.nombre)?' '+firstName(c.nombre):''}, soy Jose Manuel, tu asesor financiero de Banco Ripley. Te escribo${c.motivo?' por '+c.motivo:''} como quedamos. ¿Tienes un momento?`;
  return 'https://wa.me/51'+cel+'?text='+encodeURIComponent(msg)}
function calLink(c){if(!c.prox)return'';const d=c.prox.replace(/-/g,'');
  let dates;if(/^\d{2}:\d{2}$/.test(c.hora||'')){const[H,M]=c.hora.split(':').map(Number);const e=new Date(2000,0,1,H,M+15);
    dates=d+'T'+pad(H)+pad(M)+'00/'+d+'T'+pad(e.getHours())+pad(e.getMinutes())+'00'}
  else{const n=pk(c.prox);n.setDate(n.getDate()+1);dates=d+'/'+dkey(n).replace(/-/g,'')}
  const cel=onlyDigits(c.cel);
  const det=`Escribir por WhatsApp a ${c.nombre||'cliente'}${cel?' ('+cel+')':''}.${c.motivo?' Motivo: '+c.motivo+'.':''}${cel.length===9?'\nWhatsApp: https://wa.me/51'+cel:''}`;
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('Escribir a '+(c.nombre||'cliente')+' — Banco Ripley')+'&dates='+dates+'&ctz=America/Lima&details='+encodeURIComponent(det)}
function cliActs(c,full){const wa=waLink(c),cal=calLink(c),id=esc(c.id);
  return `<div class="acts">${wa?`<a class="wa" href="${esc(wa)}" target="_blank" rel="noopener">Escribir por WhatsApp</a>`:''}${cal?`<a href="${esc(cal)}" target="_blank" rel="noopener">Recordatorio en Calendar</a>`:''}${c.prox?`<button data-cl="${id}">Listo, ya le escribí</button>`:''}<button data-ca="${id}">${c.prox?'Reagendar':'Agendar'}</button>${c.est!=='regresa'&&c.est!=='vendido'?`<button data-cr="${id}">Regresará luego</button>`:''}${full?`<button data-cv="${id}">Marcar vendido</button><button data-ch="${id}">Historial (${(c.seg||[]).length})</button><button data-ce="${id}">Editar</button><button class="danger" data-cd="${id}">Eliminar</button>`:''}</div>`}

/* ---------- render ---------- */
function render(){
  const t=today(),y=new Date();y.setDate(y.getDate()-1);
  $('#dayLbl').textContent=day===t?'Hoy':day===dkey(y)?'Ayer':fmt(day).split(' ')[0].replace(/^./,c=>c.toUpperCase());
  $('#dateLbl').textContent=fmt(day);$('#next').disabled=day>=t;
  const list=ofDay(day),s=stats(list);
  $('#nT').textContent=s.t;$('#nA').textContent=s.a;$('#nAc').textContent=s.ac;$('#nSG').textContent=s.sil+' · '+s.gol;
  $('#metaN').textContent=cfg.meta;$('#metaBar').style.width=Math.min(100,s.t/Math.max(1,cfg.meta)*100)+'%';
  const allPend=ventas.reduce((n,v)=>n+pendOf(v).length,0);
  $('#tiles').innerHTML=[[s.p+(s.monto?'':''),'Préstamos'],[s.k[0],'KPI 1 · '+KPI[0]],[s.k[1],'KPI 2 · '+KPI[1]],[s.k[2],'KPI 3 · '+KPI[2]]]
    .map(([n,l])=>`<div class="tile"><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join('')
    +`<div class="tile${allPend?' warn':''}" id="pendTile" role="button" tabindex="0"><b>${allPend}</b><span>Por registrar</span></div>`;
  const mx=Math.max(1,...[1,2,3].map(p=>s.vp[p]));
  $('#pisos').innerHTML=(s.monto?`<div class="prow"><span>Préstamos</span><div></div><small>${esc(soles(s.monto))} colocados</small></div>`:'')
    +[1,2,3].map(p=>`<div class="prow"><span>Piso ${p}</span><div class="bar"><i style="width:${s.vp[p]/mx*100}%"></i></div><small>${s.piso[p]} tarj. · ${s.vp[p]} ventas</small></div>`).join('');
  $('#listT').textContent=(day===t?'Ventas de hoy':'Ventas del '+fmt(day))+' ('+list.length+')';
  $('#list').innerHTML=list.length?list.map(v=>item(v)).join(''):'<p class="empty">Aún no registras ventas este día.</p>';
  const due=clientes.filter(cliDue).length;
  $('#penDot').hidden=!allPend;$('#penDot').textContent=allPend;$('#cliDot').hidden=!due;$('#cliDot').textContent=due;
  { const k=day,ab=dayAb(k),n=list.length,ef=ab?Math.round(n/Math.max(ab,n)*100):null;
    $('#efx').textContent=(day===t?'Hoy':'Este día')+': '+ab+' abordaje'+(ab===1?'':'s')+' · '+n+' venta'+(n===1?'':'s')+(ef==null?'':' · efectividad '+ef+'%');
    $('#brkBtn').textContent=timer.brk?'Volver del break':'Salir a break'; }
  renderForm();renderPen();renderCli();renderRes();renderLinks();renderAgenda();if(view==='rep')renderRep();if(view==='ana')renderAna();if(view==='hor')renderHor();tick();
  document.body.classList.toggle('compact',view!=='hoy');
  for(const [id,v] of [['vHoy','hoy'],['vPen','pen'],['vCli','cli'],['vSim','sim'],['vRes','res'],['vRep','rep'],['vAna','ana'],['vHor','hor']])$('#'+id).hidden=view!==v;
  $$('nav button').forEach(b=>b.setAttribute('aria-current',(b.dataset.view===view||(b.dataset.view==='res'&&['sim','rep','hor'].includes(view)))?'page':'false'));
}
const fsrc=p=>!p?'':p.fs?(fotoCache[p.fs]||''):safeSrc(p.url);
function thumbs(f,rm,at='rm'){return (f||[]).map((p,i)=>{if(!p||(!p.fs&&!safeSrc(p.url)))return'';const u=fsrc(p);if(p.fs&&!u)cargarFoto(p.fs);
  return `<div class="th"><img src="${esc(u||BLANK)}" alt="Foto" ${p.fs?`data-fs="${esc(p.fs)}"`:''} data-big="${esc(u)}">${rm?`<button data-${at}="${i}" aria-label="Quitar foto">×</button>`:''}</div>`}).join('')}
async function getFoto(id){if(fotoCache[id])return fotoCache[id];if(!store||!store.getFoto)return'';
  if(!fotoCarga[id])fotoCarga[id]=store.getFoto(id).then(d=>{if(d)fotoCache[id]=d;return d||''}).catch(()=>{delete fotoCarga[id];return''});return fotoCarga[id]}
function cargarFoto(id){getFoto(id).then(d=>{if(!d)return;$$(`img[data-fs="${CSS.escape(id)}"]`).forEach(i=>{i.src=d;i.dataset.big=d})})}
function item(v,opt={}){
  const tags=[];
  if(v.tarjeta)tags.push(`<span class="tag t">Tarjeta ${v.tarjeta==='auto'?'automática':'activa'}${TIPO[v.tipo]?' · '+TIPO[v.tipo]:''}${v.ult4?' · •••• '+esc(v.ult4):''}</span>`);
  if(v.prestamo)tags.push(`<span class="tag">Préstamo ${v.ptipo==='activo'?'activo':'automático'} ${esc(soles(v.monto))}</span>`);
  if(v.dur)tags.push(`<span class="tag">⏱ ${esc(mmss(v.dur))}</span>`);
  (v.kpi||[]).forEach(k=>tags.push(`<span class="tag k">KPI ${esc(k)} · ${esc(KPI[k-1]||'')}</span>`));
  const p=pendOf(v).length,tot=tasks(v).length;
  if(tot)tags.push(p?`<span class="tag pend">${p} por registrar</span>`:'<span class="tag ok">Registrado ✓</span>');
  const meta=[v.dni?'DNI '+verDni(v.id,v.dni):'',v.vendedor?'Vend. '+v.vendedor:''].filter(Boolean).join(' · ');
  const checks=opt.checks?`<div class="checks">${tasks(v).map(([k,l])=>{const on=!!(v.reg&&v.reg[k]);return `<label class="ck${on?' done':''}"><input type="checkbox" data-ck="${esc(v.id)}" data-k="${k}"${on?' checked':''}>${esc(l)}</label>`}).join('')}</div>`:'';
  return `<li class="item"><div class="it-top"><span class="hora">${esc(opt.when||v.hora)}</span><span class="tag">Piso ${esc(v.piso)}${TURNO[v.turno]?' · '+TURNO[v.turno]:''}</span>${tags.join('')}</div>${meta?`<p class="nota">${esc(meta)} ${v.dni?ojo(v.id,v.dni):''}</p>`:''}${v.nota?`<p class="nota">${esc(v.nota)}</p>`:''}${checks}<div class="thumbs">${opt.checks?'':thumbs(v.fotos)+thumbs(v.fotosK)}</div><div class="acts"><button data-ed="${esc(v.id)}">Editar</button>${opt.checks?'':`<button class="danger" data-del="${esc(v.id)}">Eliminar</button>`}</div></li>`}
function renderForm(){
  const pr=(sel,fn)=>$$(sel+' button').forEach(b=>b.setAttribute('aria-pressed',fn(b.dataset.v)));
  pr('#fPiso',v=>+v===form.piso);pr('#fTurno',v=>v===form.turno);pr('#fTar',v=>v===form.tarjeta);pr('#fTipo',v=>v===form.tipo);
  pr('#fPres',()=>form.prestamo);pr('#fPtipo',v=>v===form.ptipo);$('#ptipoF').hidden=!form.prestamo;pr('#fKpi',v=>form.kpi.includes(+v));
  $('#tipoF').hidden=!form.tarjeta;$('#montoF').hidden=!form.prestamo;
  $$('#fKpi button').forEach(b=>{const k=+b.dataset.v;b.disabled=(k===1&&!form.prestamo)||(k===2&&!form.tarjeta)});
  $('#kpiHint').textContent=!form.prestamo&&!form.tarjeta?'El seguro de préstamo se activa con un préstamo y el de tarjeta con una tarjeta.':!form.prestamo?'El seguro de préstamo se activa cuando marcas un préstamo.':!form.tarjeta?'El seguro de tarjeta se activa cuando eliges una tarjeta.':'';
  const tk=tasks({...form,monto:$('#fMonto').value});$('#regF').hidden=!tk.length;
  $('#fReg').innerHTML=tk.map(([k,l])=>`<label class="ck${form.reg[k]?' done':''}"><input type="checkbox" data-fk="${k}"${form.reg[k]?' checked':''}>${esc(l)}</label>`).join('');
  $('#segF').hidden=!form.kpi.length;$('#fFotosK').innerHTML=thumbs(form.fotosK,true,'rmk');
  $('#vtBtn').classList.toggle('on',!!timer.venta);$('#vtBtn').textContent=timer.venta?'Cronómetro en marcha: '+mmss((Date.now()-timer.venta)/1000)+' — se guarda al registrar':'Cronometrar esta venta (opcional)';
  $('#fFotos').innerHTML=thumbs(form.fotos,true)+Array.from({length:uploading},()=>'<div class="th up">Subiendo…</div>').join('');
  $('#readBtn').hidden=!form.blobs.length;$('#readBtn').disabled=!!reading;
  $('#readBtn').textContent=reading?'Leyendo…':'Leer datos del ticket';
  $('#dniLbl').textContent=cfg.dniModo==='completo'?'DNI del cliente':'DNI del cliente (se guardan los 4 últimos)';
  $('#regT').textContent=editId?'Editar venta':'Registrar venta';$('#cancel').hidden=!editId;
  $('#save').textContent=editId?'Guardar cambios':'Guardar venta';$('#save').disabled=uploading>0||!store;
}
function renderPen(){
  $$('#penF button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===penMode));
  const lim=new Date();lim.setDate(lim.getDate()-7);const lk=dkey(lim);
  const lst=ventas.filter(v=>tasks(v).length&&(penMode==='pend'?pendOf(v).length:v.fecha>=lk)).sort((a,b)=>b.ts-a.ts);
  $('#penList').innerHTML=lst.length?lst.map(v=>item(v,{checks:true,when:short(v.fecha)+' '+v.hora})).join('')
    :`<p class="empty">${penMode==='pend'?'Todo registrado. ¡Bien!':'Sin ventas con registro en los últimos 7 días.'}</p>`;
}
const dupDniTxt=c=>{if(!c.dni||onlyDigits(c.dni).length<4)return'';const n=clientes.filter(x=>x.id!==c.id&&x.dni&&mismoDni(x.dni,c.dni)).length;return n?' · <span class="late">DNI repetido en '+n+' cliente'+(n>1?'s':'')+' más</span>':''};
function renderCli(){{const b=$('#dniAll');if(b){b.textContent=verTodoDni?'🙈 Ocultar DNI':'👁 Mostrar DNI completos';b.setAttribute('aria-pressed',verTodoDni)}}
  $$('#cliF button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===cliMode));
  const q=cliQ.trim().toLowerCase(),qd=onlyDigits(q);
  let lst=clientes.filter(c=>cliMode==='all'||(cliMode==='hoy'&&cliDue(c))||(cliMode==='pros'&&(c.est==='prospecto'||c.est==='contactado'))||(cliMode==='reg'&&c.est==='regresa')||(cliMode==='vend'&&c.est==='vendido'));
  if(q)lst=clientes.filter(c=>String(c.nombre||'').toLowerCase().includes(q)||(qd&&(onlyDigits(c.cel).includes(qd)||onlyDigits(c.dni).includes(qd))));
  lst.sort((a,b)=>((a.prox||'9999')+(a.hora||'')).localeCompare((b.prox||'9999')+(b.hora||''))||String(a.nombre).localeCompare(String(b.nombre)));
  const EST={prospecto:'Prospecto',contactado:'Contactado',regresa:'Regresará',vendido:'Vendido',no:'No interesado'};
  $('#cliList').innerHTML=lst.length?lst.map(c=>{
    const cel=onlyDigits(c.cel),wa=cel.length===9?'https://wa.me/51'+cel:'';
    const late=cliDue(c);
    return `<li class="item"><div class="it-top"><span class="hora">${esc(c.nombre||'Sin nombre')}</span><span class="tag${c.est==='vendido'?' ok':c.est==='regresa'?' k':''}">${esc(EST[c.est]||'Prospecto')}</span>${(c.int||[]).map(i=>`<span class="tag k">${esc({tarjeta:'Tarjeta',prestamo:'Préstamo',seguro:'Seguro'}[i]||'')}</span>`).join('')}</div>
      <p class="nota"><span class="tag dni">DNI ${c.dni?esc(verDni(c.id,c.dni)):'—'}</span> ${c.dni?ojo(c.id,c.dni):''}${cel?' · Cel. '+esc(cel):''}${c.creado&&dkey(new Date(c.creado))!==today()?' · Registrado '+esc(short(dkey(new Date(c.creado)))):''}${dupDniTxt(c)}</p>
      ${(c.fotos||[]).length?`<div class="thumbs">${thumbs(c.fotos)}</div>`:''}
      ${c.prox?`<p class="nota"><span class="${late?'late':'cita'}">Agendado: ${esc(citaTxt(c))}${c.motivo?' — '+esc(c.motivo):''}</span></p>`:''}
      ${c.nota?`<p class="nota">${esc(c.nota)}</p>`:''}
      ${cliActs(c,true)}</li>`}).join('')
    :`<p class="empty">${clientes.length?'Nada en este filtro.':'Aún no tienes clientes. Agrega el primero abajo.'}</p>`;
  $$('#cInt button').forEach(b=>b.setAttribute('aria-pressed',cform.int.includes(b.dataset.v)));
  $$('#cEst button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===cform.est));
  $('#cliT').textContent=cliEdit?'Editar cliente':'+ Agregar cliente';$('#cCancel').hidden=!cliEdit;
  $('#cSave').textContent=cliEdit?'Guardar cambios':'Guardar cliente';renderCFotos();
  if(cliMode==='seg'&&!cliQ.trim())$('#cliList').innerHTML=segList();
}
function renderRes(){
  const st=rangeStart(),t=today(),lst=ventas.filter(v=>v.fecha>=st&&v.fecha<=t),s=stats(lst);
  $$('#rRange button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===range));
  const days=[...new Set(lst.map(v=>v.fecha))].sort().reverse();
  $('#rTiles').innerHTML=[[s.t,'Tarjetas'],[s.sil+' / '+s.gol,'Silver / Gold'],[s.p,'Préstamos'],[soles(s.monto),'Monto préstamos'],
    [s.k[0]+s.k[1]+s.k[2],'Seguros (KPI)'],[s.tm+' / '+s.tn,'Tarjetas mañana / noche'],[days.length?(s.t/days.length).toFixed(1):0,'Tarjetas por día']]
    .map(([n,l])=>`<div><b>${esc(n)}</b><span>${l}</span></div>`).join('');
  const hd=['Día','Tarj.','Silver','Gold','Prést.','Monto','KPI 1','KPI 2','KPI 3'];
  const rowOf=(lbl,x)=>`<tr><td>${lbl}</td><td>${x.t}</td><td>${x.sil}</td><td>${x.gol}</td><td>${x.p}</td><td>${esc(soles(x.monto))}</td><td>${x.k[0]}</td><td>${x.k[1]}</td><td>${x.k[2]}</td></tr>`;
  $('#rTab').innerHTML=days.length?`<thead><tr>${hd.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${days.map(d=>rowOf(short(d),stats(lst.filter(v=>v.fecha===d)))).join('')}</tbody><tfoot>${rowOf('Total',s)}</tfoot>`
    :'<tbody><tr><td class="empty">Sin ventas en este periodo.</td></tr></tbody>';
  const q=query.trim().toLowerCase(),qd=onlyDigits(q);
  const hits=q?ventas.filter(v=>(qd&&(onlyDigits(v.dni).includes(qd)||String(v.ult4||'').includes(qd)))||String(v.vendedor||'').toLowerCase().includes(q)).sort((a,b)=>b.ts-a.ts).slice(0,30):[];
  $('#qList').innerHTML=q?(hits.length?hits.map(v=>item(v,{when:short(v.fecha)+' '+v.hora})).join(''):'<p class="empty">Sin coincidencias.</p>'):'';
}

/* ---------- reportes ---------- */
function report(title,lst){const s=stats(lst);
  return `${title}${cfg.vendedor?'\nCódigo vendedor: '+cfg.vendedor:''}\nTarjetas: ${s.t} (Automáticas ${s.a}, Activas ${s.ac} · Silver ${s.sil}, Gold ${s.gol})\nPréstamos: ${s.p} por ${soles(s.monto)} (automáticos ${s.pa}, activos ${s.pac})\nKPI 1 ${KPI[0]}: ${s.k[0]} · KPI 2 ${KPI[1]}: ${s.k[1]} · KPI 3 ${KPI[2]}: ${s.k[2]}\nTarjetas por piso: P1 ${s.piso[1]} · P2 ${s.piso[2]} · P3 ${s.piso[3]}\nTarjetas por turno: Mañana ${s.tm} · Noche ${s.tn}${s.pend?'\nPendientes de registro: '+s.pend:''}`}
async function copy(txt){try{await navigator.clipboard.writeText(txt);toast('Copiado, pégalo en WhatsApp')}catch(e){openDlg(`<h2>Copia el texto</h2><textarea style="height:200px">${esc(txt)}</textarea><button class="copy" data-close>Cerrar</button>`)}}

/* ---------- diálogo ---------- */
function openDlg(html){$('#dlg').innerHTML=html;$('#ov').hidden=false;const f=$('#dlg').querySelector('input,button,textarea');f&&f.focus()}
const closeDlg=()=>{$('#ov').hidden=true;$('#dlg').innerHTML=''};
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov'||e.target.closest('[data-close]'))closeDlg()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#ov').hidden)closeDlg()});
document.addEventListener('click',e=>{const rv=e.target.closest('[data-rv]');if(rv){const id=rv.dataset.rv;if(shown.has(id))shown.delete(id);else{shown.add(id);setTimeout(()=>{shown.delete(id);render()},15000)}render();return}
  const im=e.target.closest('img[data-big]');if(im){const u=safeSrc(im.dataset.big);if(u&&u!==BLANK)openDlg(`<img src="${esc(u)}" alt="Foto del ticket"><button class="copy" data-close>Cerrar</button>`)}});
function confirmDlg(title,fn){openDlg(`<h2>${esc(title)}</h2><p class="note">No se puede deshacer.</p><div class="row" style="margin-top:14px"><button class="ghost" data-close>Cancelar</button><button class="primary" id="okDel" style="background:var(--bad)">Eliminar</button></div>`);
  $('#okDel').onclick=async()=>{closeDlg();try{await fn();toast('Eliminado')}catch(x){toast('No se pudo eliminar')}}}

/* ---------- formulario de venta ---------- */
function resetInputs(){
  for(const id of ['fNota','fDni','fHora','fMonto','fUlt4'])$('#'+id).value='';
  $('#fVend').value=cfg.vendedor||'';$('#fFecha').value=day;$('#fFecha').max=today();
  $$('input.filled').forEach(i=>i.classList.remove('filled'));$('#ocrMsg').textContent='';
}
const syncFecha=()=>{if(!editId)$('#fFecha').value=day};
$('#prev').onclick=()=>{const d=pk(day);d.setDate(d.getDate()-1);day=dkey(d);syncFecha();render()};
$('#next').onclick=()=>{const d=pk(day);d.setDate(d.getDate()+1);if(dkey(d)<=today()){day=dkey(d);syncFecha();render()}};
const segClick=(sel,fn)=>{$(sel).onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;fn(b.dataset.v);renderForm()}};
segClick('#fPiso',v=>{form.piso=+v;try{localStorage.setItem('rc-piso',form.piso)}catch(x){}});
segClick('#fTurno',v=>{form.turno=v;try{localStorage.setItem('rc-turno',v)}catch(x){}});
$('#fUlt4').addEventListener('input',e=>{const d=onlyDigits(e.target.value).slice(0,4);if(d!==e.target.value)e.target.value=d});
segClick('#fTar',v=>{form.tarjeta=v;if(!v)form.kpi=form.kpi.filter(k=>k!==2)});
segClick('#fTipo',v=>{form.tipo=v});
segClick('#fPtipo',v=>{form.ptipo=v});
segClick('#fPres',()=>{form.prestamo=!form.prestamo;if(!form.prestamo)form.kpi=form.kpi.filter(k=>k!==1)});
segClick('#fKpi',v=>{const k=+v;form.kpi=form.kpi.includes(k)?form.kpi.filter(x=>x!==k):[...form.kpi,k].sort()});
$('#fMonto').addEventListener('change',()=>renderForm());
$('#fReg').onchange=e=>{const c=e.target.closest('[data-fk]');if(c){form.reg={...form.reg,[c.dataset.fk]:c.checked};renderForm()}};
$('#fFotosK').onclick=e=>{const b=e.target.closest('[data-rmk]');if(!b)return;form.fotosK.splice(+b.dataset.rmk,1);renderForm()};
$('#fFileK').onchange=async e=>{const files=[...e.target.files];e.target.value='';if(!store){toast('Espera, conectando…');return}
  for(const f of files){uploading++;renderForm();try{const b=await compress(f,1600,.8);form.fotosK.push(await store.photo(b))}catch(x){toast('No se pudo subir la foto')}uploading--;renderForm()}};
$('#fFotos').onclick=e=>{const b=e.target.closest('[data-rm]');if(!b)return;form.fotos.splice(+b.dataset.rm,1);form.blobs.splice(+b.dataset.rm,1);renderForm()};
$('#fFile').onchange=async e=>{
  const files=[...e.target.files];e.target.value='';if(!store){toast('Espera, conectando…');return}
  let added=0;
  for(const f of files){uploading++;renderForm();
    try{const b=await compress(f,1600,.8);const p=await store.photo(b);form.fotos.push(p);form.blobs.push(b);added++}catch(x){toast('No se pudo subir la foto')}
    uploading--;renderForm()}
  if(added&&sampler&&!$('#fDni').value)readTicket()};
function fill(id,val){const el=$('#'+id);if(!val)return false;el.value=val;el.classList.add('filled');return true}
async function readTicket(){
  if(!form.blobs.length||reading)return;
  if(!sampler){$('#ocrMsg').textContent='Para leer tickets con IA, pon tu llave de Anthropic en Más › Ajustes.';return}
  reading=new AbortController();renderForm();$('#ocrMsg').textContent='Leyendo el ticket… (puede tardar unos segundos)';
  const prompt='Estas imágenes son fotos de un ticket, voucher o solicitud de una venta en Tiendas Ripley / Banco Ripley (Perú). '
    +'Extrae SOLO lo que se lea con claridad, sin inventar: el DNI del cliente (8 dígitos), el código del vendedor de tienda, la fecha y la hora de la operación, y el monto del préstamo si el documento es de un préstamo o Súper Efectivo. '
    +'Ignora números de tarjeta, RUC y números de operación. '
    +'Responde únicamente con JSON: {"dni": "12345678" o null, "vendedor": "texto" o null, "fecha": "AAAA-MM-DD" o null, "hora": "HH:MM" o null, "montoPrestamo": número o null}.';
  try{
    const r=await sampler.json(prompt,{images:form.blobs.slice(0,4),signal:reading.signal})||{};
    const got=[];
    const dni=onlyDigits(r.dni);if(dni.length===8&&fill('fDni',dni))got.push('DNI');
    const ven=typeof r.vendedor==='string'?r.vendedor.trim().slice(0,20):'';if(ven&&fill('fVend',ven))got.push('código de vendedor');
    const fe=typeof r.fecha==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.fecha)&&r.fecha<=today()?r.fecha:'';if(fe&&fill('fFecha',fe))got.push('fecha');
    const ho=typeof r.hora==='string'&&/^\d{2}:\d{2}$/.test(r.hora)?r.hora:'';if(ho&&fill('fHora',ho))got.push('hora');
    const mo=Number(r.montoPrestamo);if(mo>0&&mo<1e6){form.prestamo=true;fill('fMonto',String(mo));got.push('monto del préstamo')}
    $('#ocrMsg').textContent=got.length?'Leído: '+got.join(', ')+'. Revisa que esté bien antes de guardar.':'No se leyeron datos claros. Llénalos a mano.';
  }catch(x){
    const c=x&&x.code;
    if(['not_granted','sampling_disabled','images_unavailable','not_declared','capability_disabled','capability_removed'].includes(c)){$('#ocrMsg').textContent='Tu llave de Anthropic no funciona: revísala en Ajustes.'}
    else if(c==='rate_limited')$('#ocrMsg').textContent='Demasiadas lecturas seguidas. Intenta en un momento.';
    else if(c!=='cancelled')$('#ocrMsg').textContent='No se pudo leer el ticket. Intenta de nuevo o llénalo a mano.';
  }
  reading=null;renderForm()}
$('#readBtn').onclick=()=>readTicket();
for(const id of ['fDni','fVend','fFecha','fHora','fMonto'])$('#'+id).addEventListener('input',e=>e.target.classList.remove('filled'));
$('#fDni').addEventListener('input',e=>{const d=onlyDigits(e.target.value).slice(0,8);if(d!==e.target.value)e.target.value=d});
$('#save').onclick=async()=>{
  if(!form.tarjeta&&!form.prestamo&&!form.kpi.length){toast('Marca al menos una venta');return}
  const monto=Number($('#fMonto').value);
  const u4=onlyDigits($('#fUlt4').value);if(form.tarjeta&&u4&&u4.length!==4){toast('Escribe los 4 últimos dígitos de la tarjeta');$('#fUlt4').focus();return}
  if(form.prestamo&&!(monto>0)){toast('Escribe el monto del préstamo');$('#fMonto').focus();return}
  const now=new Date(),old=editId&&ventas.find(v=>v.id===editId);
  const dniRaw=onlyDigits($('#fDni').value);
  if(dniRaw&&dniRaw.length!==8&&!(old&&dniRaw===onlyDigits(old.dni))){toast('El DNI debe tener 8 dígitos');return}
  const fecha=/^\d{4}-\d{2}-\d{2}$/.test($('#fFecha').value)?$('#fFecha').value:(old?old.fecha:day);
  const hora=/^\d{2}:\d{2}$/.test($('#fHora').value)?$('#fHora').value:(old?old.hora:pad(now.getHours())+':'+pad(now.getMinutes()));
  const [hh,mm]=hora.split(':').map(Number);
  const kpi=form.kpi.filter(k=>(k!==1||form.prestamo)&&(k!==2||form.tarjeta));
  const v={id:editId||newId(),fecha,hora,ts:pk(fecha).getTime()+hh*3600000+mm*60000+now.getSeconds()*1000,
    piso:form.piso,turno:form.turno,tarjeta:form.tarjeta,tipo:form.tarjeta?form.tipo:'',ult4:form.tarjeta&&u4.length===4?u4:'',prestamo:form.prestamo,ptipo:form.prestamo?form.ptipo:'',monto:form.prestamo?Math.round(monto*100)/100:0,kpi,
    reg:{...form.reg},dni:dniRaw.length===8&&cfg.dniModo!=='completo'?dniRaw.slice(-4):dniRaw,vendedor:$('#fVend').value.trim().slice(0,20),
    nota:$('#fNota').value.trim().slice(0,120),fotos:form.fotos,fotosK:form.kpi.length?form.fotosK:[],
    dur:!editId&&timer.venta?Math.round((Date.now()-timer.venta)/1000):(old&&old.dur)||0};
  $('#save').disabled=true;
  const timed=!editId&&timer.venta;
  try{await store.save(v);if(timed){try{await store.saveTimer({...timer,venta:null})}catch(x){}}syncEquipo();toast(editId?'Cambios guardados':'Venta guardada'+(timed?' en '+mmss(v.dur):'')+(fecha!==day?' en '+short(fecha):''));editId=null;form=blank();resetInputs()}
  catch(x){toast(x&&x.code==='quota_exceeded'?'Espacio lleno: borra ventas antiguas':'No se pudo guardar, intenta de nuevo')}
  render()};
$('#cancel').onclick=()=>{editId=null;form=blank();resetInputs();render()};
function startEdit(id){const v=ventas.find(x=>x.id===id);if(!v)return;editId=v.id;
  form={piso:+v.piso||1,turno:v.turno||form.turno,tarjeta:v.tarjeta||'',tipo:v.tipo||'silver',prestamo:!!v.prestamo,ptipo:v.ptipo||'auto',kpi:[...(v.kpi||[])],fotos:[...(v.fotos||[])],fotosK:[...(v.fotosK||[])],blobs:[],reg:{...(v.reg||{})}};
  resetInputs();$('#fNota').value=v.nota||'';$('#fDni').value=onlyDigits(v.dni);$('#fVend').value=v.vendedor||'';
  $('#fFecha').value=v.fecha;$('#fHora').value=v.hora||'';$('#fMonto').value=v.monto||'';$('#fUlt4').value=v.ult4||'';
  day=v.fecha;go('hoy');$('#reg').scrollIntoView({behavior:'smooth'})}
function listClick(e){
  const ed=e.target.closest('[data-ed]'),dl=e.target.closest('[data-del]');
  if(ed)startEdit(ed.dataset.ed);
  if(dl){const id=dl.dataset.del;confirmDlg('¿Eliminar esta venta?',async()=>{await store.del(id);syncEquipo()})}}
$('#list').onclick=listClick;$('#qList').onclick=listClick;$('#penList').onclick=listClick;
$('#penList').onchange=async e=>{const c=e.target.closest('[data-ck]');if(!c)return;const v=ventas.find(x=>x.id===c.dataset.ck);if(!v)return;
  const nv={...v,reg:{...(v.reg||{}),[c.dataset.k]:c.checked}};upsert(ventas,nv);render();
  try{await store.save(nv);if(c.checked)toast('Marcado como registrado')}catch(x){toast('No se pudo guardar')}};
$('#penF').onclick=e=>{const b=e.target.closest('button');if(b){penMode=b.dataset.v;renderPen()}};

/* ---------- clientes ---------- */
const resetCli=()=>{$$('#cliAdd input.filled,#cliAdd textarea.filled').forEach(i=>i.classList.remove('filled'));cliEdit=null;cform={int:[],est:'prospecto',fotos:[]};cDupMsg('');for(const id of ['cNom','cCel','cDni','cProx','cHora','cMot','cNota'])$('#'+id).value='';const cf=$('#cFecha');if(cf){cf.value=today();cf.max=today()}};
$('#cliF').onclick=e=>{const b=e.target.closest('button');if(b){cliMode=b.dataset.v;renderCli()}};
$('#cliQ').addEventListener('input',e=>{cliQ=e.target.value;renderCli()});
$('#dniAll').onclick=()=>{verTodoDni=!verTodoDni;try{localStorage.setItem('ripley-ver-dni',verTodoDni?'1':'')}catch(e){}render()};
$('#cInt').onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.v;cform.int=cform.int.includes(v)?cform.int.filter(x=>x!==v):[...cform.int,v];renderCli()};
$('#cEst').onclick=e=>{const b=e.target.closest('button');if(b){cform.est=b.dataset.v;renderCli()}};
$('#cDni').addEventListener('input',e=>{const d=onlyDigits(e.target.value).slice(0,8);if(d!==e.target.value)e.target.value=d;revisarDni()});
let cReading=false;
const fileHash=async f=>{try{const d=await crypto.subtle.digest('SHA-256',await f.arrayBuffer());return Array.from(new Uint8Array(d).slice(0,16),x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return''}};
function mismoDni(a,b){a=onlyDigits(a);b=onlyDigits(b);if(a.length<4||b.length<4)return false;return a.length===8&&b.length===8?a===b:a.slice(-4)===b.slice(-4)}
const otroConDni=d=>clientes.find(c=>c.id!==cliEdit&&c.dni&&mismoDni(c.dni,d));
const nomC=c=>esc(c.nombre||'Sin nombre')+(c.dni?' (DNI '+esc(maskDni(c.dni))+')':'');
function cDupMsg(h){const el=$('#cDup');if(!el)return;el.innerHTML=h;el.hidden=!h}
function revisarDni(){const d=onlyDigits($('#cDni').value),o=d.length===8?otroConDni(d):null;
  const msgs=[...(cDupFotos||[])];if(o)msgs.unshift(`Ojo: ya tienes registrado a ${nomC(o)} con este mismo DNI. <button data-ver="${esc(o.id)}">Ver ese cliente</button>`);
  cDupMsg(msgs.join('<br>'));return o}
let cDupFotos=[];
function renderCFotos(){const el=$('#cFotos');if(!el)return;el.innerHTML=thumbs(cform.fotos,true,'rmc')+Array.from({length:cUp},()=>'<div class="th up">Subiendo…</div>').join('')}
$('#cFotos').onclick=e=>{const b=e.target.closest('[data-rmc]');if(!b)return;cform.fotos.splice(+b.dataset.rmc,1);renderCFotos()};
$('#cDup').onclick=e=>{const b=e.target.closest('[data-ver]');if(!b)return;const c=clientes.find(x=>x.id===b.dataset.ver);if(!c)return;cliMode='all';cliQ=c.nombre||onlyDigits(c.cel)||'';$('#cliQ').value=cliQ;renderCli();$('#cliList').scrollIntoView({behavior:'smooth'})};
$('#cFile').onchange=async e=>{
  const files=[...e.target.files].slice(0,8);e.target.value='';if(!files.length)return;
  cDupFotos=[];const blobs=[];
  for(const f of files){const h=await fileHash(f);
    if(h&&cform.fotos.some(p=>p&&p.h===h)){cDupFotos.push('Una de las fotos ya estaba en este cliente: no la agregué dos veces.');continue}
    const o=h&&clientes.find(c=>c.id!==cliEdit&&(c.fotos||[]).some(p=>p&&p.h===h));
    if(o)cDupFotos.push(`Aviso: esa foto ya está guardada en ${nomC(o)}. <button data-ver="${esc(o.id)}">Ver ese cliente</button>`);
    cUp++;renderCFotos();
    try{const b=await compress(f,1600,.8);const p=await store.photo(b);if(h)p.h=h;cform.fotos.push(p);blobs.push(b)}catch(x){toast('No se pudo subir la foto')}
    cUp--;renderCFotos()}
  revisarDni();if(cDupFotos.length)toast('Revisa el aviso: hay una foto repetida');
  if(!blobs.length)return;
  if(!sampler){$('#cOcr').textContent='Fotos guardadas. '+'Para leer fotos con IA, pon tu llave de Anthropic en Más › Ajustes.';return}
  if(cReading)return;cReading=true;$('#cUpL').style.opacity='.5';$('#cOcr').textContent='Leyendo '+(blobs.length>1?'las '+blobs.length+' fotos':'la foto')+'… (puede tardar unos segundos)';
  try{
    const prompt='Estas fotos tienen datos de un posible cliente de Banco Ripley (Perú): pueden ser una nota escrita a mano, una captura de WhatsApp, su DNI, una solicitud o una tarjeta. Si son varias, combina la información de todas. '
      +'Extrae SOLO lo que se lea con claridad, sin inventar: nombre completo, celular peruano (9 dígitos, empieza con 9), DNI (8 dígitos), en qué productos está interesado (tarjeta, préstamo o seguro, si se menciona) y una nota breve con otros datos útiles (monto de oferta, horario para llamar). '
      +'Ignora números de tarjeta, claves y códigos. Responde únicamente con JSON: {"nombre": string o null, "celular": string o null, "dni": string o null, "interes": ["tarjeta"|"prestamo"|"seguro"], "nota": string o null}.';
    const r=await sampler.json(prompt,{images:blobs.slice(0,4)})||{};const got=[];
    const fillC=(id,v)=>{const el=$('#'+id);el.value=v;el.classList.add('filled')};
    if(typeof r.nombre==='string'&&r.nombre.trim()&&!$('#cNom').value.trim()){fillC('cNom',r.nombre.trim().slice(0,60));got.push('nombre')}
    let cel=onlyDigits(r.celular).replace(/^51(?=9\d{8}$)/,'');if(cel.length===9&&!$('#cCel').value.trim()){fillC('cCel',cel);got.push('celular')}
    const dni=onlyDigits(r.dni);if(dni.length===8){const prev=onlyDigits($('#cDni').value);
      if(prev&&prev!==dni&&!(prev.length===4&&dni.endsWith(prev)))cDupFotos.push('La foto trae otro DNI (••••'+dni.slice(-4)+') distinto al que ya está escrito. Revisa cuál es el correcto.');
      else{fillC('cDni',dni);got.push('DNI ••••'+dni.slice(-4))}}
    const ints=Array.isArray(r.interes)?r.interes.map(String).filter(x=>['tarjeta','prestamo','seguro'].includes(x)):[];
    if(ints.length){cform.int=[...new Set([...cform.int,...ints])];got.push('interés');renderCli()}
    if(typeof r.nota==='string'&&r.nota.trim()){const n=$('#cNota');const t=r.nota.trim().slice(0,300);if(!n.value.includes(t)){n.value=(n.value?n.value+'\n':'')+t;n.classList.add('filled');got.push('nota')}}
    $('#cOcr').textContent=got.length?'Leído: '+got.join(', ')+'. Revisa antes de guardar.':'Fotos guardadas. No se leyeron datos nuevos: complétalos a mano.';
    if(revisarDni())toast('Ojo: ese DNI ya está en otro cliente');
  }catch(x){const c=x&&x.code;
    if(['not_granted','sampling_disabled','images_unavailable','not_declared','capability_disabled','capability_removed'].includes(c)){$('#cOcr').textContent='Tu llave de Anthropic no funciona: revísala en Ajustes.'}
    else if(c==='rate_limited')$('#cOcr').textContent='Fotos guardadas. Demasiadas lecturas seguidas: intenta en un momento.';
    else $('#cOcr').textContent='Fotos guardadas, pero no se pudieron leer. Llena los datos a mano.'}
  cReading=false;$('#cUpL').style.opacity=''};
for(const id of ['cNom','cCel','cDni','cNota'])$('#'+id).addEventListener('input',e=>e.target.classList.remove('filled'));

const CHAT_NOIA='Para usar el asistente, pon tu llave de Anthropic en Más › Ajustes (la misma que lee las fotos).';
const chatOk=()=>!!iaCfg.llave;
async function chatLLM(msgs,{signal,onText}){
  const tools=CHAT_TOOLS.map(t=>({name:t.name,description:t.description,input_schema:t.inputSchema}));
  const m=msgs.map(x=>({role:x.role,content:x.content}));
  for(let i=0;i<6;i++){let r;
    try{r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal,headers:{'content-type':'application/json','x-api-key':iaCfg.llave,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
      body:JSON.stringify({model:iaCfg.modelo||'claude-haiku-5-5',max_tokens:1200,tools,messages:m})})}
    catch(e){throw{code:e&&e.name==='AbortError'?'cancelled':'upstream_error'}}
    if(!r.ok)throw{code:r.status===401||r.status===403?'not_granted':r.status===429?'rate_limited':'upstream_error'};
    const j=await r.json(),content=j.content||[],uses=content.filter(c=>c.type==='tool_use');
    const txt=content.filter(c=>c.type==='text').map(c=>c.text).join('');
    if(!uses.length||j.stop_reason!=='tool_use'){onText(txt);return txt}
    if(txt)onText(txt+'\n…');
    m.push({role:'assistant',content});const res=[];
    for(const u of uses){const t=CHAT_TOOLS.find(x=>x.name===u.name);let out,err=false;
      try{out=t?await t.execute(u.input||{}):{error:'Herramienta desconocida'}}catch(e){out={error:String(e&&e.message||e)};err=true}
      res.push({type:'tool_result',tool_use_id:u.id,content:JSON.stringify(out).slice(0,12000),is_error:err})}
    m.push({role:'user',content:res})}
  return 'Me tomó demasiados pasos. Pregúntamelo de otra forma.'}

/* ---------- asistente (chat) ---------- */
const CHAT_LS='ripley-chat-v1';let chat=[],chatBusy=null;
try{chat=JSON.parse(localStorage.getItem(CHAT_LS)||'[]').slice(-30)}catch(e){chat=[]}
const chatSave=()=>{try{localStorage.setItem(CHAT_LS,JSON.stringify(chat.slice(-30)))}catch(e){}};
function chatSys(){const d=new Date(),q=cfg.alias||'Jose Manuel';
  return 'Eres el asistente del contador de ventas de '+q+', asesor financiero de Banco Ripley en tienda (Perú). Hoy es '+fmt(today())+' de '+d.getFullYear()+', son las '+h12(pad(d.getHours())+':'+pad(d.getMinutes()))+'. '
  +'Tu trabajo es que sea más productivo: decirle a quién contactar y en qué orden, cómo va frente a su meta ('+(cfg.meta||5)+' tarjetas por día), qué le falta registrar, redactar mensajes de WhatsApp cortos, cordiales y sin presión para sus clientes, darle speech de venta breve, y preparar resúmenes claros para su supervisor. '
  +'Productos: tarjeta de crédito Ripley (Silver o Gold; se registran como automáticas o activas), préstamos y Súper Efectivo (automáticos o activos) y seguros que cuentan como KPI: KPI1 seguro del préstamo, KPI2 seguro de tarjeta (S/ 16.90) y KPI3 seguro de vida (S/ 16.90). '
  +'Usa SIEMPRE las herramientas para leer sus datos reales; no inventes cifras, clientes, tasas ni condiciones del banco. Si te preguntan una tasa, requisito o promoción que no está en los datos, dilo y sugiere confirmarlo en los canales oficiales del banco. '
  +'Para agendar, anotar o cambiar el estado de un cliente usa la herramienta correspondiente; si hay más de un cliente que coincide, pregunta cuál antes de cambiar nada. Para un WhatsApp a un cliente usa enlace_whatsapp y pon el enlace que te devuelve en tu respuesta. '
  +'Responde en español peruano, breve, en frases cortas y listas cortas para leer en el celular. Nunca escribas números de tarjeta ni claves.'}
const findCli=id=>clientes.find(c=>c.id===id);
const cliOut=c=>{const s=c.seg||[],l=s[s.length-1];return{id:c.id,nombre:c.nombre||'',celular:onlyDigits(c.cel)||'',dni_ultimos4:onlyDigits(c.dni).slice(-4)||'',estado:c.est||'prospecto',
  interes:(c.int||[]).join(', '),agendado:c.prox?citaTxt(c):'',por_contactar:!!cliDue(c),atrasado:!!(c.prox&&c.prox<today()&&cliDue(c)),motivo:c.motivo||'',nota:(c.nota||'').slice(0,200),
  ultimo_contacto:l?(SEGT[l.t]||'Nota')+' '+fdt(l.ts)+(l.x?' — '+l.x:''):'',registrado:c.creado?short(dkey(new Date(c.creado))):''}};
const CHAT_TOOLS=[
 {name:'resumen_ventas',description:'Cifras reales de ventas del asesor en un periodo: tarjetas (automáticas/activas, Silver/Gold), préstamos (automáticos/activos y monto), seguros KPI, abordajes, efectividad, días trabajados y pendientes de registro.',
  inputSchema:{type:'object',properties:{periodo:{type:'string',enum:['hoy','semana','mes','todo']}},required:['periodo']},
  execute({periodo}){const t=today();const r=periodo==='hoy'?[t,t]:rangeOf(periodo==='todo'?'todo':periodo==='semana'?'semana':'mes');const M=metrics(r),s=M.s;
   return{desde:r[0],hasta:r[1],ventas:M.n,tarjetas:s.t,automaticas:s.a,activas:s.ac,silver:s.sil,gold:s.gol,prestamos:s.p,prestamos_automaticos:s.pa,prestamos_activos:s.pac,monto_prestamos:s.monto,
    seguro_prestamo:s.k[0],seguro_tarjeta:s.k[1],seguro_vida:s.k[2],abordados:M.ab,efectividad:M.ef==null?null:Math.round(M.ef*100)+'%',dias_trabajados:M.nd2,minutos_break:Math.round(M.brk),pendientes_registro:s.pend,meta_tarjetas_dia:cfg.meta||5}}},
 {name:'buscar_clientes',description:'Lista los clientes del asesor. filtro: por_contactar (agendados para hoy o atrasados), regresan, prospectos, vendidos, todos. texto opcional para buscar por nombre, celular o DNI.',
  inputSchema:{type:'object',properties:{filtro:{type:'string',enum:['por_contactar','regresan','prospectos','vendidos','todos']},texto:{type:'string'}},required:['filtro']},
  execute({filtro,texto}){let L=clientes.filter(c=>filtro==='todos'||(filtro==='por_contactar'&&cliDue(c))||(filtro==='regresan'&&c.est==='regresa')||(filtro==='prospectos'&&(c.est==='prospecto'||c.est==='contactado'||!c.est))||(filtro==='vendidos'&&c.est==='vendido'));
   const q=String(texto||'').trim().toLowerCase(),qd=onlyDigits(q);if(q)L=clientes.filter(c=>String(c.nombre||'').toLowerCase().includes(q)||(qd.length>=3&&(onlyDigits(c.cel).includes(qd)||onlyDigits(c.dni).includes(qd))));
   L.sort((a,b)=>((a.prox||'9999')+(a.hora||'')).localeCompare((b.prox||'9999')+(b.hora||'')));return{total:L.length,clientes:L.slice(0,25).map(cliOut)}}},
 {name:'ventas_pendientes_registro',description:'Ventas que todavía no están marcadas como registradas (Valorados, web de seguros o préstamo).',
  inputSchema:{type:'object',properties:{}},
  execute(){const L=ventas.filter(v=>pendOf(v).length).sort((a,b)=>b.ts-a.ts).slice(0,25);return{total:ventas.filter(v=>pendOf(v).length).length,ventas:L.map(v=>({fecha:short(v.fecha),hora:v.hora,tarjeta:v.tarjeta?(v.tarjeta==='auto'?'automática':'activa')+' '+(v.tipo||''):'',prestamo:v.prestamo?soles(v.monto):'',seguros:(v.kpi||[]).map(k=>KPI[k-1]).join(', '),falta:pendOf(v).map(t=>({valorados:'Valorados',seguros:'web de seguros',prestamo:'préstamo'})[t[0]]||t[0]).join(', ')}))}}},
 {name:'agendar_cliente',description:'Agenda a un cliente para contactarlo un día (y hora opcional). Usa el id que devuelve buscar_clientes.',
  inputSchema:{type:'object',properties:{cliente_id:{type:'string'},fecha:{type:'string',description:'AAAA-MM-DD'},hora:{type:'string',description:'HH:MM en 24 horas'},motivo:{type:'string'}},required:['cliente_id','fecha']},
  async execute({cliente_id,fecha,hora,motivo}){const c=findCli(cliente_id);if(!c)throw new Error('No existe ese cliente');if(!/^\d{4}-\d{2}-\d{2}$/.test(fecha||''))throw new Error('Fecha inválida');
   const h=/^\d{2}:\d{2}$/.test(hora||'')?hora:'';const nc=addSeg({...c,prox:fecha,hora:h,motivo:String(motivo||c.motivo||'').slice(0,60),est:c.est==='vendido'?c.est:(c.est||'prospecto')},'agenda','Agendado por el asistente para '+short(fecha)+(h?' '+h12(h):''));
   await store.saveCli(nc);chatNote('Agendé a '+(c.nombre||'el cliente')+' para '+citaTxt(nc));return{ok:true,agendado:citaTxt(nc)}}},
 {name:'anotar_seguimiento',description:'Guarda en el historial del cliente un contacto o nota (whatsapp, llamada, visita o nota).',
  inputSchema:{type:'object',properties:{cliente_id:{type:'string'},tipo:{type:'string',enum:['whatsapp','llamada','visita','nota']},texto:{type:'string'}},required:['cliente_id','tipo','texto']},
  async execute({cliente_id,tipo,texto}){const c=findCli(cliente_id);if(!c)throw new Error('No existe ese cliente');const nc=addSeg({...c,ultimo:today()},tipo,texto);if(tipo!=='nota'&&nc.est==='prospecto')nc.est='contactado';
   await store.saveCli(nc);chatNote('Anoté en el historial de '+(c.nombre||'el cliente'));return{ok:true}}},
 {name:'cambiar_estado_cliente',description:'Cambia el estado de un cliente.',
  inputSchema:{type:'object',properties:{cliente_id:{type:'string'},estado:{type:'string',enum:['prospecto','contactado','regresa','vendido','no']}},required:['cliente_id','estado']},
  async execute({cliente_id,estado}){const c=findCli(cliente_id);if(!c)throw new Error('No existe ese cliente');const E={prospecto:'Prospecto',contactado:'Contactado',regresa:'Regresará',vendido:'Vendido',no:'No interesado'};
   await store.saveCli(addSeg({...c,est:estado},estado==='vendido'?'vendido':estado==='regresa'?'regresa':'nota','Estado: '+E[estado]+' (asistente)'));chatNote((c.nombre||'Cliente')+' ahora está como «'+E[estado]+'»');return{ok:true}}},
 {name:'enlace_whatsapp',description:'Devuelve el enlace para abrir WhatsApp con un mensaje ya escrito para un cliente.',
  inputSchema:{type:'object',properties:{cliente_id:{type:'string'},mensaje:{type:'string'}},required:['cliente_id','mensaje']},
  execute({cliente_id,mensaje}){const c=findCli(cliente_id);if(!c)throw new Error('No existe ese cliente');const cel=onlyDigits(c.cel);if(cel.length!==9)return{error:'El cliente no tiene celular de 9 dígitos'};
   return{enlace:'https://wa.me/51'+cel+'?text='+encodeURIComponent(String(mensaje).slice(0,700))}}}
];
function chatFmt(t){let h=esc(t);
  h=h.replace(/https:\/\/wa\.me\/[^\s)<\]]+/g,u=>`<a class="wa" href="${u}" target="_blank" rel="noopener">Abrir WhatsApp</a>`);
  h=h.replace(/\[([^\]]+)\]\((<a class="wa"[^>]*>)Abrir WhatsApp<\/a>\)/g,(m,txt,a)=>a+txt+'</a>');
  h=h.replace(/(^|[\s(])(https:\/\/(?!wa\.me)[^\s)<]+)/g,(m,p,u)=>`${p}<a href="${u}" target="_blank" rel="noopener">${u}</a>`);
  h=h.replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/^#+\s*(.+)$/gm,'<b>$1</b>').replace(/^[-•]\s+/gm,'• ').replace(/\n/g,'<br>');return h}
function chatRender(){const L=$('#chatLog');if(!L)return;
  L.innerHTML=(chat.length?'':`<div class="msg bot">Hola, soy tu asistente. Puedo decirte a quién contactar, cómo vas con tu meta, qué te falta registrar, darte mensajes de WhatsApp listos y speech de venta, y armar el resumen para tu supervisor. Toca una sugerencia o escríbeme.${chatOk()?'':'<br><small>Modo básico, sin IA. Con tu llave de Anthropic en Ajustes entiendo cualquier pregunta.</small>'}</div>`)
   +chat.map(m=>`<div class="msg ${m.r==='user'?'yo':m.r==='info'?'info':'bot'}">${m.r==='user'?esc(m.t).replace(/\n/g,'<br>'):chatFmt(m.t)}</div>`).join('')
   +(chatBusy?`<div class="msg bot" id="chatWait">${chatBusy.txt?chatFmt(chatBusy.txt):'Pensando…'}</div>`:'');
  $('#chatChips').hidden=!!chat.length;$('#chatGo').textContent=chatBusy?'Detener':'Enviar';L.scrollTop=L.scrollHeight}
function chatNote(t){chat.push({r:'info',t});chatSave();chatRender()}

/* ---------- asistente básico (sin IA) ---------- */
const nrm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const CHAT_SPEECH={
 tarjeta:'**Tarjeta de crédito Ripley**\n- Abre con algo útil, no con «¿quiere una tarjeta?»: «¿Ya conoce los descuentos que tiene hoy pagando con tarjeta Ripley?»\n- Beneficio concreto: descuentos en tienda, cuotas y su línea para emergencias.\n- Confirma su interés: «¿Le gustaría ver si ya tiene una tarjeta aprobada? Solo necesito su DNI y es un minuto.»\n- Si acepta, ofrece el seguro de tarjeta en el mismo momento.',
 segtarjeta:'**Seguro de tarjeta (S/ 16.90)**\n- «Ahora que ya tiene su tarjeta, la dejamos protegida.»\n- «Si se la roban o la clonan, no responde por las compras que no hizo.»\n- Cierre: «Se lo activo junto con la tarjeta, ¿le parece?»',
 vida:'**Seguro de vida (S/ 16.90)**\n- «Así como protegemos su tarjeta, protejamos a quien más quiere.»\n- «Si a usted le pasara algo, su familia recibe un apoyo para salir adelante.»\n- Cierre: «¿A quién pondría como beneficiario?» (pregunta que ya asume el sí).\n- Llévalo junto al de tarjeta: «Por los dos queda tranquilo con su tarjeta y con su familia.»',
 prestamo:'**Préstamo / Súper Efectivo**\n- Pregunta primero para qué lo necesita: «¿Está pensando en algún proyecto o en ordenar deudas?»\n- Muestra la cuota en el simulador, no la tasa sola.\n- Ofrece el seguro del préstamo (KPI1): «Si algo le pasa, la deuda no queda para su familia.»\n- Confirma tasas y condiciones vigentes en el sistema antes de prometer números.',
 objecion:'**Respuestas a objeciones**\n- «No tengo tiempo»: «Le tomo un minuto y si no le conviene, no pasa nada.»\n- «No me interesa»: «Entiendo. ¿Sabía que hoy tiene descuentos solo con la tarjeta? Se lo muestro rápido.»\n- «Ya tengo muchas tarjetas»: «Justamente, esta le sirve para los descuentos de Ripley y no paga membresía mientras la use.» (confírmalo en las condiciones vigentes)\n- «Lo pienso»: «Claro. ¿Le agendo para escribirle mañana y lo vemos?» y regístralo en Clientes.'
};
function chatWa(c,msg){const cel=onlyDigits(c.celular||c.cel);return cel.length===9?'https://wa.me/51'+cel+'?text='+encodeURIComponent(msg):''}
async function chatBasic(q){const t=nrm(q),T=n=>CHAT_TOOLS.find(x=>x.name===n),yo=cfg.alias||'su asesor';
  const nom1=c=>String(c.nombre||'').split(' ')[0]||'';
  const res=r=>'Tarjetas: **'+r.tarjetas+'** ('+r.automaticas+' automáticas, '+r.activas+' activas · '+r.silver+' Silver, '+r.gold+' Gold)\nPréstamos: **'+r.prestamos+'**'+(r.monto_prestamos?' por '+soles(r.monto_prestamos):'')+' ('+r.prestamos_automaticos+' automáticos, '+r.prestamos_activos+' activos)\nSeguros: préstamo '+r.seguro_prestamo+' · tarjeta '+r.seguro_tarjeta+' · vida '+r.seguro_vida+'\nAbordados: '+r.abordados+(r.efectividad?' · efectividad '+r.efectividad:'')+(r.pendientes_registro?'\nPor registrar: **'+r.pendientes_registro+'**':'');
  if(/speech|guion|como (le )?ofrezco|argument|objec|no me interesa|no tengo tiempo/.test(t)){
    const k=/objec|no me interesa|no tengo tiempo|lo pienso/.test(t)?'objecion':/vida/.test(t)?'vida':/prestam|efectivo/.test(t)?'prestamo':/seguro/.test(t)?'segtarjeta':'tarjeta';return CHAT_SPEECH[k]}
  if(/seguro de vida|seguro vida/.test(t))return CHAT_SPEECH.vida;
  if(/registr|pendient|valorados|falta/.test(t)){const r=T('ventas_pendientes_registro').execute({});
    if(!r.total)return 'Todo está registrado. ¡Bien!';
    return 'Tienes **'+r.total+'** venta'+(r.total>1?'s':'')+' por registrar:\n'+r.ventas.slice(0,12).map(v=>'- '+v.fecha+' '+v.hora+' · '+[v.tarjeta&&'tarjeta '+v.tarjeta,v.prestamo&&'préstamo '+v.prestamo,v.seguros].filter(Boolean).join(', ')+' → falta: '+v.falta).join('\n')+'\nMárcalas en la pestaña **Pendientes**.'}
  if(/whatsapp|mensaje|escrib|regres/.test(t)){const r=T('buscar_clientes').execute({filtro:/regres/.test(t)?'regresan':'por_contactar'});
    const L=r.clientes.filter(c=>c.celular).slice(0,10);if(!L.length)return /regres/.test(t)?'No tienes clientes marcados como «regresará».':'No tienes clientes para contactar hoy. Prueba con «mensaje para los que regresan».';
    return 'Mensajes listos (toca para abrir WhatsApp):\n'+L.map(c=>'- **'+(c.nombre||'Cliente')+'**'+(c.motivo?' · '+c.motivo:'')+'\n'+chatWa(c,'Hola '+nom1(c)+', le saluda '+yo+' de Banco Ripley. '+(c.estado==='regresa'?'Quedó en pasar por la tienda; lo espero para terminar su trámite. ¿Qué día le queda mejor?':'Quedamos en conversar'+(c.interes?' sobre su '+c.interes.split(', ')[0]:'')+'. ¿Tiene un minuto hoy?'))).join('\n')}
  if(/contact|llam|a quien|agenda|seguimiento/.test(t)){const r=T('buscar_clientes').execute({filtro:'por_contactar'});
    if(!r.total)return 'No tienes clientes agendados para hoy ni atrasados. Revisa los «regresará» con: «mensaje para los que regresan».';
    return 'Hoy te toca contactar a **'+r.total+'** cliente'+(r.total>1?'s':'')+':\n'+r.clientes.slice(0,12).map(c=>'- **'+(c.nombre||'Cliente')+'** · '+(c.atrasado?'atrasado, ':'')+(c.agendado||'')+(c.motivo?' · '+c.motivo:'')+(c.celular?'\n'+chatWa(c,'Hola '+nom1(c)+', le saluda '+yo+' de Banco Ripley. Quedamos en conversar'+(c.interes?' sobre su '+c.interes.split(', ')[0]:'')+'. ¿Tiene un minuto hoy?'):'')).join('\n')}
  if(/supervisor|mes|mensual/.test(t)){const r=T('resumen_ventas').execute({periodo:'mes'});
    return '**Resumen del mes** ('+short(r.desde)+' al '+short(r.hasta)+')\nDías trabajados: **'+r.dias_trabajados+'**\n'+res(r)+'\nPara enviarlo completo, usa **Reporte** › PDF o Excel.'}
  if(/semana/.test(t)){const r=T('resumen_ventas').execute({periodo:'semana'});return '**Esta semana**\n'+res(r)}
  if(/como voy|meta|hoy|cuanto llevo|resumen/.test(t)){const r=T('resumen_ventas').execute({periodo:'hoy'}),f=Math.max(0,(r.meta_tarjetas_dia||5)-r.tarjetas);
    return '**Hoy**\n'+res(r)+'\n'+(f?'Te faltan **'+f+'** tarjeta'+(f>1?'s':'')+' para tu meta de '+r.meta_tarjetas_dia+'.':'¡Meta cumplida! 🎉')}
  const words=t.split(/\s+/).filter(w=>w.length>2);
  const hit=clientes.filter(c=>{const n=nrm(c.nombre);return words.some(w=>n.split(' ').includes(w))}).slice(0,5);
  if(hit.length)return hit.map(c=>{const o=cliOut(c);return '**'+(o.nombre||'Cliente')+'** · '+o.estado+(o.interes?' · interés: '+o.interes:'')+(o.agendado?'\nAgendado: '+o.agendado:'')+(o.ultimo_contacto?'\nÚltimo: '+o.ultimo_contacto:'')+(o.nota?'\nNota: '+o.nota:'')+(o.celular?'\n'+chatWa(o,'Hola '+nom1(o)+', le saluda '+yo+' de Banco Ripley.'):'')}).join('\n\n');
  return 'Estoy en **modo básico** (sin IA). Puedo ayudarte con:\n- «¿A quién contacto hoy?»\n- «¿Cómo voy hoy?» · «resumen de la semana» · «resumen del mes»\n- «¿Qué me falta registrar?»\n- «mensaje para los que regresan»\n- «speech de tarjeta», «seguro de vida», «préstamo» u «objeciones»\n- El nombre de un cliente para ver su ficha.\nCon IA (llave en Ajustes) entiendo cualquier pregunta y puedo agendar o anotar por ti.'}
async function chatSend(txt){txt=String(txt||'').trim();if(!txt||chatBusy)return;
  if(!chatOk()){chat.push({r:'user',t:txt});let a;try{a=await chatBasic(txt)}catch(e){a='No pude armar la respuesta.'}chat.push({r:'bot',t:a});chatSave();$('#chatIn').value='';chatRender();return}
  chat.push({r:'user',t:txt});chatSave();$('#chatIn').value='';chatBusy={ctl:new AbortController(),txt:''};chatRender();
  const hist=chat.filter(m=>m.r==='user'||m.r==='bot').slice(-14);while(hist.length&&hist[0].r!=='user')hist.shift();
  const msgs=hist.map((m,i)=>({role:m.r==='user'?'user':'assistant',content:i===0?chatSys()+'\n\n---\n\n'+m.t:m.t}));
  try{const t=await chatLLM(msgs,{signal:chatBusy.ctl.signal,onText:x=>{if(chatBusy){chatBusy.txt=x;const w=$('#chatWait');if(w)w.innerHTML=chatFmt(x);const L=$('#chatLog');L.scrollTop=L.scrollHeight}}});
    chat.push({r:'bot',t:t||'(Sin respuesta)'})}
  catch(e){const c=e&&e.code;if(c!=='cancelled'&&!(e&&e.name==='AbortError'))chat.push({r:'info',t:c==='rate_limited'?'Demasiadas preguntas seguidas. Espera un momento.':c==='not_granted'?CHAT_NOIA:'No pude responder ahora. Intenta de nuevo.'})}
  chatBusy=null;chatSave();chatRender()}
$('#chatFab').onclick=()=>{$('#chatP').hidden=false;document.body.style.overflow='hidden';chatRender();setTimeout(()=>$('#chatIn').focus(),50)};
$('#chatX').onclick=()=>{$('#chatP').hidden=true;document.body.style.overflow=''};
$('#chatNew').onclick=()=>{if(chatBusy)chatBusy.ctl.abort();chat=[];chatSave();chatRender()};
$('#chatChips').onclick=e=>{const b=e.target.closest('button');if(b)chatSend(b.textContent)};
$('#chatF').onsubmit=e=>{e.preventDefault();if(chatBusy){chatBusy.ctl.abort();return}chatSend($('#chatIn').value)};
$('#chatIn').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#chatF').requestSubmit()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#chatP').hidden)$('#chatX').click()});
/* ---------- varios clientes a la vez ---------- */
const fechaTs=k=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(k)||k>=today())return Date.now();return new Date(k+'T12:00:00').getTime()};
const PROMPT_CLI1='Esta captura o foto tiene datos de UN posible cliente de Banco Ripley (Perú): puede ser una nota escrita a mano, una captura de WhatsApp, su DNI, una solicitud o una tarjeta. '
  +'Extrae SOLO lo que se lea con claridad, sin inventar: nombre completo, celular peruano (9 dígitos, empieza con 9), DNI (8 dígitos), en qué productos está interesado (tarjeta, préstamo o seguro, si se menciona) y una nota breve con otros datos útiles (monto de oferta, horario para llamar, lo que pidió). '
  +'Ignora números de tarjeta, claves y códigos. Responde únicamente con JSON: {"nombre": string o null, "celular": string o null, "dni": string o null, "interes": ["tarjeta"|"prestamo"|"seguro"], "nota": string o null}.';
let lote=[],lotBusy=false;
function lotAv(r){const a=[...r.av],d=onlyDigits(r.dni);
  if(d.length>=4){const o=clientes.find(c=>c.dni&&mismoDni(c.dni,d));if(o)a.push('Ya tienes a '+nomC(o)+' con este DNI.');
    if(lote.some(x=>x!==r&&x.inc&&mismoDni(x.dni,d)))a.push('Este DNI se repite en otra captura de esta lista.')}
  return a}
function lotAvHtml(r){const a=lotAv(r);return a.length?`<p class="aviso">${a.join('<br>')}</p>`:''}
function renderLote(){const el=$('#lotList');if(!el)return;
  el.innerHTML=lote.map(r=>`<li class="item lot${r.inc?'':' off'}" data-lk="${esc(r.k)}"><div class="thumbs" style="margin:0">${r.fotos.length?thumbs(r.fotos):'<div class="th up">'+(r.leyendo?'Leyendo…':'Sin foto')+'</div>'}</div>
    <div><label class="lk"><input type="checkbox" data-lf="inc"${r.inc?' checked':''}> Guardar este cliente${r.leyendo?' · leyendo…':''}</label>
    <input type="text" data-lf="nombre" placeholder="Nombre" maxlength="60" value="${esc(r.nombre)}" aria-label="Nombre">
    <input type="tel" data-lf="cel" placeholder="Celular (9 dígitos)" maxlength="12" inputmode="tel" value="${esc(r.cel)}" aria-label="Celular">
    <input type="text" data-lf="dni" placeholder="DNI" maxlength="8" inputmode="numeric" value="${esc(r.dni)}" aria-label="DNI">
    ${r.nota?`<p class="nota" style="margin:0">${esc(r.nota)}</p>`:''}<div data-lav>${lotAvHtml(r)}</div></div></li>`).join('');
  $('#lotActs').hidden=!lote.length;const n=lote.filter(r=>r.inc).length;$('#lotSave').textContent=n?'Guardar '+n+' cliente'+(n>1?'s':''):'Guardar clientes'}
const lotFix=()=>{$$('#lotList [data-lk]').forEach(li=>{const r=lote.find(x=>x.k===li.dataset.lk);if(r)li.querySelector('[data-lav]').innerHTML=lotAvHtml(r)})};
$('#lotList').addEventListener('input',e=>{const f=e.target.dataset.lf,li=e.target.closest('[data-lk]');if(!f||!li)return;const r=lote.find(x=>x.k===li.dataset.lk);if(!r)return;
  if(f==='inc'){r.inc=e.target.checked;li.classList.toggle('off',!r.inc);const n=lote.filter(x=>x.inc).length;$('#lotSave').textContent=n?'Guardar '+n+' cliente'+(n>1?'s':''):'Guardar clientes'}
  else{let v=e.target.value;if(f==='dni'){v=onlyDigits(v).slice(0,8);if(v!==e.target.value)e.target.value=v}r[f]=v}
  lotFix()});
$('#lotFile').onchange=async e=>{
  const files=[...e.target.files].slice(0,20);e.target.value='';if(!files.length)return;
  if(lotBusy){toast('Espera a que termine la lectura anterior');return}
  lotBusy=true;$('#lotUpL').style.opacity='.5';const fd=$('#lotFecha');if(fd&&!fd.value)fd.value=today();
  let ia=!!sampler,i=0,rep=0;
  for(const f of files){i++;$('#lotMsg').textContent='Leyendo captura '+i+' de '+files.length+'…';
    const h=await fileHash(f);
    if(h&&lote.some(r=>r.fotos.some(p=>p&&p.h===h))){rep++;continue}
    const r={k:newId(),inc:true,nombre:'',cel:'',dni:'',nota:'',int:[],fotos:[],av:[],leyendo:true};
    const o=h&&clientes.find(c=>(c.fotos||[]).some(p=>p&&p.h===h));
    if(o)r.av.push('Esta misma captura ya está guardada en '+nomC(o)+'.');
    lote.push(r);renderLote();
    try{const b=await compress(f,1600,.8);const p=await store.photo(b);if(h)p.h=h;r.fotos=[p];renderLote();
      if(ia){try{const x=await sampler.json(PROMPT_CLI1,{images:[b]})||{};
          if(typeof x.nombre==='string')r.nombre=x.nombre.trim().slice(0,60);
          const cel=onlyDigits(x.celular).replace(/^51(?=9\d{8}$)/,'');if(cel.length===9)r.cel=cel;
          const d=onlyDigits(x.dni);if(d.length===8)r.dni=d;
          r.int=Array.isArray(x.interes)?x.interes.map(String).filter(v=>['tarjeta','prestamo','seguro'].includes(v)):[];
          if(typeof x.nota==='string')r.nota=x.nota.trim().slice(0,300);
          if(!r.nombre&&!r.cel&&!r.dni)r.av.push('No se leyeron datos claros: llénalos a mano.')}
        catch(x){const c=x&&x.code;if(['not_granted','sampling_disabled','images_unavailable','not_declared','capability_disabled','capability_removed'].includes(c))ia=false;
          r.av.push(c==='rate_limited'?'Demasiadas lecturas seguidas: llénalo a mano.':'No se pudo leer: llénalo a mano.')}}
    }catch(x){r.av.push('No se pudo subir la foto.')}
    r.leyendo=false;renderLote()}
  lotBusy=false;$('#lotUpL').style.opacity='';
  $('#lotMsg').textContent=(ia?'Listo. Revisa cada cliente y pulsa «Guardar».':'Fotos listas. La lectura con IA no está disponible: escribe los datos de cada uno.')+(rep?' Omití '+rep+' captura'+(rep>1?'s':'')+' repetida'+(rep>1?'s':'')+' en esta lista.':'');
  if(rep)toast('Había capturas repetidas: solo dejé una')};
$('#lotClear').onclick=()=>{if(lotBusy)return;lote=[];renderLote();$('#lotMsg').textContent=''};
$('#lotSave').onclick=async()=>{
  if(lotBusy){toast('Espera a que terminen de leerse las capturas');return}
  const rows=lote.filter(r=>r.inc);if(!rows.length){toast('Marca al menos un cliente');return}
  for(const r of rows){const cel=onlyDigits(r.cel).replace(/^51(?=\d{9}$)/,'');
    if(!r.nombre.trim()&&!cel){toast('Falta nombre o celular en una captura (o desmárcala)');return}
    if(cel&&cel.length!==9){toast('Revisa el celular de '+(r.nombre||'una captura')+': deben ser 9 dígitos');return}}
  const fk=$('#lotFecha').value||today(),ts=fechaTs(fk),otro=fk<today();let n=0;$('#lotSave').disabled=true;
  for(const r of rows){const cel=onlyDigits(r.cel).replace(/^51(?=\d{9}$)/,''),dr=onlyDigits(r.dni);
    const c={id:newId(),nombre:r.nombre.trim().slice(0,60),cel,dni:dr.length===8&&cfg.dniModo!=='completo'?dr.slice(-4):dr,prox:'',hora:'',motivo:'',int:r.int,est:'prospecto',nota:r.nota,fotos:r.fotos,creado:ts,
      seg:[{ts,t:'alta',x:'Cliente registrado'+(otro?' (captura del '+short(fk)+')':'')}]};
    try{await store.saveCli(c);n++;lote=lote.filter(x=>x!==r)}catch(x){}}
  $('#lotSave').disabled=false;renderLote();render();
  $('#lotMsg').textContent=n===rows.length?'Guardé '+n+' cliente'+(n>1?'s':'')+'.':'Guardé '+n+' de '+rows.length+'. Los que quedan en la lista no se guardaron: intenta de nuevo.';
  toast('Guardé '+n+' cliente'+(n>1?'s':''));if(!lote.length)$('#lotAdd').open=false};
{const f=$('#lotFecha');if(f){f.value=today();f.max=today()}const g=$('#cFecha');if(g){g.value=today();g.max=today()}}
$('#cSave').onclick=async()=>{
  const nombre=$('#cNom').value.trim().slice(0,60),cel=onlyDigits($('#cCel').value).replace(/^51(?=\d{9}$)/,'');
  if(!nombre&&!cel){toast('Escribe al menos nombre o celular');return}
  if(cel&&cel.length!==9){toast('El celular debe tener 9 dígitos');return}
  const old=cliEdit&&clientes.find(c=>c.id===cliEdit);const dr=onlyDigits($('#cDni').value);
  const c={...(old||{}),seg:old?(old.seg||[]):[{ts:Date.now(),t:'alta',x:'Cliente registrado'}],id:cliEdit||newId(),nombre,cel,dni:dr.length===8&&cfg.dniModo!=='completo'?dr.slice(-4):dr,prox:$('#cProx').value||'',hora:/^\d{2}:\d{2}$/.test($('#cHora').value)?$('#cHora').value:'',motivo:$('#cMot').value.trim().slice(0,60),
    int:cform.int,est:cform.est,nota:$('#cNota').value.trim().slice(0,400),fotos:cform.fotos.filter(Boolean),creado:old?old.creado:Date.now()};
  {const fk=$('#cFecha').value;if(/^\d{4}-\d{2}-\d{2}$/.test(fk)&&fk!==(old&&old.creado?dkey(new Date(old.creado)):today())){c.creado=fechaTs(fk);if(c.seg[0]&&c.seg[0].t==='alta')c.seg=[{...c.seg[0],ts:c.creado},...c.seg.slice(1)]}}
  if(cUp){toast('Espera a que terminen de subir las fotos');return}
  const dup=dr.length>=4?otroConDni(dr):null;
  try{await store.saveCli(c);toast(dup?'Guardado. Ojo: '+(dup.nombre||'otro cliente')+' tiene el mismo DNI':cliEdit?'Cliente actualizado':'Cliente guardado');resetCli();$('#cliAdd').open=false}
  catch(x){toast('No se pudo guardar el cliente')}
  render()};
$('#cCancel').onclick=()=>{resetCli();$('#cliAdd').open=false;renderCli()};
$('#cliList').onclick=async e=>{
  if(await clientAction(e))return;
  const ce=e.target.closest('[data-ce]'),cd=e.target.closest('[data-cd]'),cv=e.target.closest('[data-cv]');
  if(ce){const c=clientes.find(x=>x.id===ce.dataset.ce);if(!c)return;cliEdit=c.id;cform={int:[...(c.int||[])],est:c.est||'prospecto',fotos:[...(c.fotos||[])]};cDupMsg('');
    $('#cFecha').value=c.creado?dkey(new Date(c.creado)):today();$('#cNom').value=c.nombre||'';$('#cCel').value=c.cel||'';$('#cDni').value=c.dni||'';$('#cProx').value=c.prox||'';$('#cHora').value=c.hora||'';$('#cMot').value=c.motivo||'';$('#cNota').value=c.nota||'';
    $('#cliAdd').open=true;renderCli();$('#cliAdd').scrollIntoView({behavior:'smooth'})}
  if(cd){const id=cd.dataset.cd;confirmDlg('¿Eliminar este cliente?',()=>store.delCli(id))}
  if(cv){const c=clientes.find(x=>x.id===cv.dataset.cv);if(!c)return;try{await store.saveCli(addSeg({...c,est:'vendido'},'vendido','Marcado como vendido'));toast('¡Marcado como vendido!')}catch(x){toast('No se pudo guardar')}}};

/* ---------- ajustes ---------- */
function ajustes(){
  openDlg(`<h2>Ajustes</h2>
  <div class="grid2"><div class="field"><label class="fl" for="mN">Meta diaria de tarjetas</label><input type="number" id="mN" min="1" max="99" inputmode="numeric"></div>
  <div class="field"><label class="fl" for="bM">Minutos de break</label><input type="number" id="bM" min="5" max="120" inputmode="numeric"></div></div>
  <div class="field"><label class="fl" for="vD">Código de vendedor por defecto</label><input type="text" id="vD" maxlength="20" autocomplete="off"></div>
  <h3 class="rh">Equipo</h3>
  <div class="grid2"><div class="field"><label class="fl" for="aL">Tu nombre para el equipo</label><input type="text" id="aL" maxlength="30" autocomplete="off" placeholder="Ej.: Jose Manuel"></div>
  <div class="field"><label class="fl" for="eC">Código del equipo</label><input type="text" id="eC" maxlength="30" autocomplete="off" placeholder="Ej.: RIPLEY-SJL" style="text-transform:uppercase"></div></div>
  <label class="ck" style="margin-bottom:6px"><input type="checkbox" id="eQ">Comparar con mi equipo (comparte solo mis totales, sin datos de clientes)</label>
  <label class="ck" style="margin-bottom:6px"><input type="checkbox" id="eS">Soy supervisor: veo los totales del equipo en Reporte y no aparezco en el ranking</label>
  <p class="note" style="margin:0 0 16px">Todos los del equipo escriben el mismo código. Con el código también comparten los horarios.</p>
  <div class="field"><label class="fl" for="wS">Nombre de la web donde registras los seguros</label><input type="text" id="wS" maxlength="40" autocomplete="off" placeholder="Por definir"></div>
  <div class="field"><span class="fl">DNI de clientes</span><div class="seg" id="dM"><button data-v="completo">Guardar completo (se ve oculto)</button><button data-v="ult4">Solo 4 últimos</button></div>
  <p class="note">Completo: en pantalla sale ••••1234 y lo ves entero con «Ver» por 15 segundos. Los reportes lo ocultan, salvo que marques «Mostrar celulares y DNI completos».</p></div>
  ${store!==local?'<h3 class="rh">Seguridad</h3><div class="row" style="margin-bottom:16px"><button class="ghost" id="pinC">Cambiar PIN</button><button class="ghost" id="pinB">Bloquear ahora</button></div>':''}<h3 class="rh">Lectura de fotos con IA</h3>
  <div class="field"><label class="fl" for="iK">Llave de la API de Anthropic</label><input type="password" id="iK" autocomplete="off" placeholder="sk-ant-…">
  <p class="note">Se guarda solo en este celular, nunca en la nube. Se crea en console.anthropic.com → API keys (ponle un límite de gasto).</p></div>
  <div class="field"><label class="fl" for="iM">Modelo</label><select id="iM"><option value="claude-haiku-5-5">Haiku 5.5 · rápido y barato (recomendado)</option><option value="claude-sonnet-5-5">Sonnet 5.5 · más preciso</option></select></div>
  <div class="row"><button class="ghost" data-close>Cancelar</button><button class="primary" id="okCfg">Guardar</button></div>`);
  $('#mN').value=cfg.meta;$('#vD').value=cfg.vendedor||'';$('#wS').value=cfg.webSeguros||'';$('#eC').value=cfg.equipoCod||'';
  $('#bM').value=brkMin();$('#aL').value=cfg.alias||'';$('#eQ').checked=!!cfg.equipo;$('#eS').checked=!!cfg.sup;$('#iK').value=iaCfg.llave||'';$('#iM').value=iaCfg.modelo||'claude-haiku-5-5';
  if($('#pinC')){$('#pinC').onclick=()=>{closeDlg();Candado.cambiar()};$('#pinB').onclick=()=>{closeDlg();Candado.bloquear()}}
  let modo=cfg.dniModo;const paintM=()=>$$('#dM button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===modo));paintM();
  $('#dM').onclick=e=>{const b=e.target.closest('button');if(b){modo=b.dataset.v;paintM()}};
  $('#okCfg').onclick=async()=>{const cod=$('#eC').value.trim().toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,30);
    const c={...cfg,meta:Math.max(1,Math.min(99,parseInt($('#mN').value)||5)),vendedor:$('#vD').value.trim().slice(0,20),dniModo:modo,webSeguros:$('#wS').value.trim().slice(0,40),
      alias:$('#aL').value.trim().slice(0,30),equipo:($('#eQ').checked||$('#eS').checked)&&!!cod,sup:$('#eS').checked&&!!cod,equipoCod:cod,brk:Math.max(5,Math.min(120,parseInt($('#bM').value)||45))};
    if(($('#eQ').checked||$('#eS').checked)&&!cod){toast('Escribe el código del equipo');return}
    iaCfg={llave:$('#iK').value.trim(),modelo:$('#iM').value};escribirLS('jg-ripley-ia',iaCfg);iaListo();
    const was={eq:cfg.equipo,cod:cfg.equipoCod};
    closeDlg();const prevV=cfg.vendedor;cfg=c;if(!editId&&(!$('#fVend').value||$('#fVend').value===prevV))$('#fVend').value=c.vendedor;
    render();try{if(was.eq&&(!c.equipo||was.cod!==cod)){try{await store.delEquipo(was.cod)}catch(x){}}await store.saveCfg(c);if(store===local&&was.cod!==cod)subEquipoLocal();if(c.equipo){lastEq='';syncEquipo(true)}toast('Ajustes guardados')}catch(x){toast('No se pudo guardar el ajuste')}}};
$('#metaBtn').onclick=ajustes;
function subEquipoLocal(){}

/* ---------- agenda ---------- */
function renderAgenda(){
  const t=today(),due=clientes.filter(cliDue).sort((a,b)=>((a.prox||'')+(a.hora||'')).localeCompare((b.prox||'')+(b.hora||'')));
  $('#agHoy').hidden=!due.length;
  $('#agT').textContent=due.length===1?'1 cliente para escribir hoy':due.length+' clientes para escribir hoy';
  $('#agList').innerHTML=due.map(c=>`<li class="item"><div class="it-top"><span class="hora">${esc(c.nombre||'Sin nombre')}</span><span class="tag ${c.prox<t?'pend':''}">${c.prox<t?'Atrasado · '+esc(citaTxt(c)):esc(c.hora?h12(c.hora):'Hoy')}</span></div>${c.motivo?`<p class="nota">${esc(c.motivo)}</p>`:''}${cliActs(c,false)}</li>`).join('');
}
function agendarDlg(c,regresa){
  const m=new Date();m.setDate(m.getDate()+1);
  openDlg(`<h2>${regresa?'¿Cuándo regresará '+esc(firstName(c.nombre)||'el cliente')+'?':'Agendar a '+esc(c.nombre||'cliente')}</h2>${regresa?'<p class="note" style="margin:-6px 0 12px">Queda como «Regresará» y ese día te aparece en «Hoy» para escribirle.</p>':''}
  <div class="grid2"><div class="field"><label class="fl" for="aD">Día</label><input type="date" id="aD"></div><div class="field"><label class="fl" for="aH">Hora</label><input type="time" id="aH"></div></div>
  <div class="field"><label class="fl" for="aM">Motivo</label><input type="text" id="aM" maxlength="60" placeholder="Ej.: oferta de préstamo"></div>
  <div class="row"><button class="ghost" data-close>Cancelar</button><button class="primary" id="okAg">Agendar</button></div>`);
  $('#aD').value=c.prox&&c.prox>=today()?c.prox:dkey(m);$('#aD').min=today();$('#aH').value=c.hora||'10:00';$('#aM').value=c.motivo||(regresa?'regresa a la tienda':'');
  $('#okAg').onclick=async()=>{const prox=$('#aD').value;if(!/^\d{4}-\d{2}-\d{2}$/.test(prox)){toast('Elige un día');return}
    const nc={...c,...(regresa?{est:'regresa'}:{}),prox,hora:/^\d{2}:\d{2}$/.test($('#aH').value)?$('#aH').value:'',motivo:$('#aM').value.trim().slice(0,60)};
    addSegIn(nc,regresa?'regresa':'agenda',(regresa?'Regresará el ':'Agendado para el ')+citaTxt(nc)+(nc.motivo?' — '+nc.motivo:''));
    try{await store.saveCli(nc)}catch(x){toast('No se pudo guardar');return}
    const cal=calLink(nc);
    openDlg(`<h2>${regresa?'Marcado: regresará ✓':'Agendado ✓'}</h2><p class="nota" style="font-size:15px">${esc(nc.nombre||'Cliente')} — ${esc(citaTxt(nc))}</p>
      <p class="note">Ese día aparecerá arriba en «Hoy». Para que tu celular te avise aunque no abras la app, agrégalo a tu calendario:</p>
      <a class="copy" style="display:flex;align-items:center;justify-content:center;text-decoration:none;color:var(--vi);background:var(--soft)" href="${esc(cal)}" target="_blank" rel="noopener">Agregar recordatorio a Google Calendar</a>
      <button class="copy" data-close>Cerrar</button>`)}}
async function clientAction(e){
  const ca=e.target.closest('[data-ca]'),cl=e.target.closest('[data-cl]'),cr=e.target.closest('[data-cr]'),ch=e.target.closest('[data-ch]');
  if(ch){const c=clientes.find(x=>x.id===ch.dataset.ch);if(c)histDlg(c);return true}
  if(cr){const c=clientes.find(x=>x.id===cr.dataset.cr);if(c)agendarDlg(c,true);return true}
  if(ca){const c=clientes.find(x=>x.id===ca.dataset.ca);if(c)agendarDlg(c);return true}
  if(cl){const c=clientes.find(x=>x.id===cl.dataset.cl);if(!c)return true;
    try{await store.saveCli(addSeg({...c,prox:'',hora:'',est:c.est==='prospecto'?'contactado':c.est,ultimo:today()},'whatsapp','Le escribí'+(c.motivo?' por '+c.motivo:'')));toast('Listo, marcado como contactado')}catch(x){toast('No se pudo guardar')}return true}
  return false}
$('#agList').onclick=clientAction;

/* ---------- reporte ---------- */
let repMode='dia',downloads=null;
const C={vi:'#4a1877',rojo:'#e63a3a',amar:'#f0a92e',lila:'#864c98',verde:'#1d7a50',gris:'#c9bcd8'};
const MESN=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const addD=(k,n)=>{const d=pk(k);d.setDate(d.getDate()+n);return dkey(d)};
const firstDay=()=>{const f=[...ventas.map(v=>v.fecha),...Object.keys(dias).filter(k=>+(dias[k]||{}).ab)].filter(Boolean).sort()[0];return f||today()};
function rangeOf(mode){const t=today();
  if(mode==='dia')return[day,day];
  if(mode==='todo')return[firstDay(),t];
  const d=pk(t);if(mode==='semana'){d.setDate(d.getDate()-((d.getDay()+6)%7));return[dkey(d),t]}
  d.setDate(1);return[dkey(d),t]}
function prevRange(mode,[a,b]){
  if(mode==='todo')return null;
  if(mode==='dia'){const prev=ventas.filter(v=>v.fecha<a).map(v=>v.fecha).sort().pop()||addD(a,-1);return[prev,prev]}
  if(mode==='semana')return[addD(a,-7),addD(b,-7)];
  return monthPrev([a,b])}
function monthPrev([a,b]){const d=pk(a);d.setMonth(d.getMonth()-1);const st=dkey(d);const fin=new Date(d.getFullYear(),d.getMonth()+1,0);const lim=pk(addD(st,pk(b).getDate()-1));return[st,dkey(lim>fin?fin:lim)]}
function monthOf(k){const d=pk(k),t=today();const a=dkey(new Date(d.getFullYear(),d.getMonth(),1)),e=dkey(new Date(d.getFullYear(),d.getMonth()+1,0));return[a,e<t?e:t]}
const inR=(k,r)=>!!r&&k>=r[0]&&k<=r[1];
const dayAb=k=>Number(dias[k]&&dias[k].ab)||0;
function metrics(r){if(!r)return null;const lst=ventas.filter(v=>inR(v.fecha,r)).sort((x,y)=>y.ts-x.ts),s=stats(lst);
  let ab=0,brk=0,nb=0;const dT=new Set(lst.map(v=>v.fecha));for(const [k,o] of Object.entries(dias)){if(!inR(k,r))continue;ab+=Number(o.ab)||0;if(+o.ab)dT.add(k);(o.breaks||[]).forEach(x=>{if(x&&x.f>x.i){brk+=(x.f-x.i)/60000;nb++}})}
  const n=lst.length,abE=ab?Math.max(ab,n):0,durs=lst.map(v=>+v.dur).filter(x=>x>0);
  return{lst,s,n,ab:abE,ef:abE?n/abE:null,seg:s.k[0]+s.k[1]+s.k[2],dur:durs.length?durs.reduce((x,y)=>x+y,0)/durs.length:null,nd:durs.length,brk,nb,dias:[...dT].sort(),nd2:dT.size}}
function repTitle(r){const[a,b]=r||rangeOf(repMode);if(repMode==='dia')return fmt(a).replace(/^./,c=>c.toUpperCase())+' de '+pk(a).getFullYear();
  if(repMode==='todo')return 'Todo lo trabajado: '+short(a)+'/'+pk(a).getFullYear()+' al '+short(b);
  return (repMode==='semana'?'Semana':'Mes')+': '+short(a)+' al '+short(b)}
const prevLbl=r=>!r?'':repMode==='dia'?'vs '+short(r[0]):repMode==='semana'?'vs semana anterior':'vs mes anterior';
function delta(cur,prev,isPct){if(prev==null||cur==null)return null;const d=isPct?Math.round((cur-prev)*100):Math.round((cur-prev)*100)/100;
  return{txt:(d>0?'+':'')+(isPct?d+' pts':(Number.isInteger(d)?d:d.toFixed(0))),cls:d>0?'up':d<0?'down':''}}
const dSol=(c,p)=>{if(p==null)return null;const d=c-p;return{txt:(d>0?'+':d<0?'-':'')+soles(Math.abs(d)),cls:d>0?'up':d<0?'down':''}};
const pl=(n,a,b)=>n+' '+(n===1?a:b);
function teamRows(r){return equipo.map(m=>{const o={id:m.id,yo:m.id===myUid,nom:String(m.alias||m.cod||'Asesor').slice(0,30),cod:String(m.cod||'').slice(0,20),t:0,p:0,m:0,s:0,n:0,ab:0};
  const ds=m.dias&&typeof m.dias==='object'?m.dias:{};for(const [k,x] of Object.entries(ds)){if(!inR(k,r)||!x)continue;o.t+=+x.t||0;o.p+=+x.p||0;o.m+=+x.m||0;o.s+=+x.s||0;o.n+=+x.n||0;o.ab+=+x.ab||0}
  o.ef=o.ab?o.n/Math.max(o.ab,o.n):null;return o}).sort((x,y)=>y.t-x.t||y.n-x.n)}
function tilesOf(M,P,prevTxt,metaDia){const s=M.s,Ps=P&&P.s;const d=(a,b)=>P?delta(a,b):null;return[
    {v:String(s.t),l:'Tarjetas',sub:'Automáticas '+s.a+' · Activas '+s.ac,d:d(s.t,Ps&&Ps.t)},
    {v:s.sil+' / '+s.gol,l:'Silver / Gold'},
    {v:String(s.p),l:'Préstamos',sub:'Automáticos '+s.pa+' · Activos '+s.pac,d:d(s.p,Ps&&Ps.p)},
    {v:soles(s.monto),l:'Monto en préstamos',d:P?dSol(s.monto,Ps.monto):null},
    {v:String(M.seg),l:'Seguros (KPI)',sub:'Préstamo '+s.k[0]+' · Tarjeta '+s.k[1]+' · Vida '+s.k[2],d:d(M.seg,P&&P.seg)},
    {v:M.ef==null?'—':Math.round(M.ef*100)+'%',l:'Efectividad',sub:M.ab?M.n+' ventas de '+M.ab+' clientes abordados':'Sin abordajes registrados',d:P&&M.ef!=null&&P.ef!=null?delta(M.ef,P.ef,true):null},
    metaDia?{v:Math.round(s.t/Math.max(1,cfg.meta)*100)+'%',l:'Meta del día ('+cfg.meta+' tarjetas)'}:{v:String(M.nd2),l:'Días trabajados',sub:M.nd2?(Math.round(s.t/M.nd2*10)/10)+' tarjetas por día':'',d:d(M.nd2,P&&P.nd2)},
    {v:M.dur==null?'—':mmss(M.dur),l:'Tiempo promedio por venta',sub:M.nd?pl(M.nd,'venta cronometrada','ventas cronometradas'):'Sin cronómetro'},
    {v:M.nb?Math.round(M.brk)+' min':'—',l:metaDia?'Break':'Break total',sub:M.nb?pl(M.nb,'salida','salidas')+(metaDia&&M.brk>brkMin()?' · se pasó':''):''}].map(t=>({...t,dl:t.d?prevTxt:''}))}
function textoPeriodo(M,P,quien,cuando,prevTxt){const s=M.s;if(!M.n&&!M.ab)return cuando+' no hay ventas registradas.';
  const y2=(a,b)=>[a,b].filter(Boolean).join(' y ');const partes=[];
  if(s.t)partes.push(pl(s.t,'tarjeta','tarjetas')+(s.a&&s.ac?' ('+y2(s.a+' '+(s.a===1?'automática':'automáticas'),s.ac+' '+(s.ac===1?'activa':'activas'))+')':' '+(s.a?(s.t===1?'automática':'automáticas'):(s.t===1?'activa':'activas'))));
  if(s.p)partes.push(pl(s.p,'préstamo','préstamos')+(s.pa&&s.pac?' ('+s.pa+' '+(s.pa===1?'automático':'automáticos')+' y '+s.pac+' '+(s.pac===1?'activo':'activos')+')':' '+(s.pa?(s.p===1?'automático':'automáticos'):(s.p===1?'activo':'activos')))+' por '+soles(s.monto));
  const sg=M.seg;if(sg)partes.push(pl(sg,'seguro','seguros'));
  let t=cuando+' '+quien+' registró '+pl(M.n,'venta','ventas')+(partes.length?': '+partes.join(', ').replace(/, ([^,]*)$/,' y $1'):'')+'.';
  if(M.ab)t+=' Abordó a '+pl(M.ab,'cliente','clientes')+', con una efectividad de '+Math.round(M.ef*100)+'%.';
  if(M.nd2>1)t+=' Trabajó '+pl(M.nd2,'día','días')+', con un promedio de '+(Math.round(s.t/M.nd2*10)/10)+' tarjetas por día.';
  if(P&&prevTxt){const dt=s.t-P.s.t;t+=' Frente al periodo anterior ('+prevTxt.replace(/^vs /,'')+'): '+(dt===0?'mismas tarjetas':(dt>0?dt+' '+(dt===1?'tarjeta más':'tarjetas más'):(-dt)+' '+(dt===-1?'tarjeta menos':'tarjetas menos')))+(s.monto!==P.s.monto?' y '+(s.monto>P.s.monto?soles(s.monto-P.s.monto)+' más':soles(P.s.monto-s.monto)+' menos')+' en préstamos':'')+'.'}
  if(s.pend)t+=' Quedan '+pl(s.pend,'registro pendiente','registros pendientes')+' (Valorados, seguros o préstamos).';
  return t}
function porDia(r){const out=[];const M=metrics(r);for(const k of M.dias){const L=ventas.filter(v=>v.fecha===k),s=stats(L),ab=dayAb(k),n=L.length;
    out.push({k,t:s.t,a:s.a,ac:s.ac,p:s.p,pa:s.pa,pac:s.pac,m:s.monto,sg:s.k[0]+s.k[1]+s.k[2],n,ab,ef:ab?Math.round(n/Math.max(ab,n)*100)+'%':'—'})}return out}
const cliEstados={prospecto:'Prospecto',contactado:'Contactado',regresa:'Regresará',vendido:'Vendido',no:'No interesado'};
function cliRows(full){const ord={regresa:1,prospecto:2,contactado:3,vendido:5,no:6};
  return [...clientes].sort((a,b)=>(cliDue(b)-cliDue(a))||((ord[a.est]||4)-(ord[b.est]||4))||String(a.prox||'9').localeCompare(String(b.prox||'9'))).map(c=>{const s=c.seg||[],l=s[s.length-1],cel=onlyDigits(c.cel);
    return{nom:(c.nombre||'Sin nombre')+(c.dni?' · DNI '+dniRep(c.dni):''),dni:c.dni?dniRep(c.dni):'—',est:cliEstados[c.est]||'Prospecto',int:(c.int||[]).map(i=>({tarjeta:'Tarjeta',prestamo:'Préstamo',seguro:'Seguro'})[i]).filter(Boolean).join(', ')||'—',
      cel:cel?(full?cel:'••••'+cel.slice(-3)):'—',prox:c.prox?citaTxt(c)+(cliDue(c)&&c.prox<today()?' (atrasado)':''):'—',ult:l?(SEGT[l.t]||'Nota')+' · '+short(dkey(new Date(l.ts))):'Sin contacto',n:s.length,mot:c.motivo||''}})}
function repData(){const r=rangeOf(repMode),pr=prevRange(repMode,r),M=metrics(r),P=metrics(pr),lst=M.lst,s=M.s;
  let c1;if(repMode==='dia'){const hs={};lst.forEach(v=>{const h=+String(v.hora||'0').slice(0,2);hs[h]=(hs[h]||0)+1});
    const ks=Object.keys(hs).map(Number);const a=ks.length?Math.min(...ks,10):10,b=ks.length?Math.max(...ks,20):20;
    c1=[];for(let h=a;h<=b;h++)c1.push({l:(h%12||12)+(h<12?'am':'pm'),v:hs[h]||0,c:C.vi})}
  else if(repMode==='todo'){const ms={};lst.forEach(v=>{if(v.tarjeta){const k=v.fecha.slice(0,7);ms[k]=(ms[k]||0)+1}});c1=[];
    for(let d=pk(r[0].slice(0,7)+'-01');dkey(d)<=r[1];d.setMonth(d.getMonth()+1)){const k=dkey(d).slice(0,7);c1.push({l:MESN[d.getMonth()].slice(0,3)+' '+String(d.getFullYear()).slice(2),v:ms[k]||0,c:C.vi})}}
  else{c1=[];for(let k=r[0];k<=r[1];k=addD(k,1)){const d=pk(k);c1.push({l:repMode==='semana'?DIAS[d.getDay()].slice(0,3):String(d.getDate()),v:ventas.filter(v=>v.fecha===k&&v.tarjeta).length,c:C.vi})}}
  let c4=[];
  if(repMode==='dia'){for(let i=6;i>=0;i--){const k=addD(r[0],-i);c4.push({l:DIAS[pk(k).getDay()].slice(0,3)+' '+pk(k).getDate(),v:ventas.filter(v=>v.fecha===k&&v.tarjeta).length,c:i?C.gris:C.vi})}}
  else if(repMode==='semana'){for(let i=5;i>=0;i--){const a=addD(r[0],-7*i),b=i?addD(a,6):r[1];c4.push({l:'sem '+short(a).split(' ')[1],v:ventas.filter(v=>inR(v.fecha,[a,b])&&v.tarjeta).length,c:i?C.gris:C.vi})}}
  else if(repMode==='todo'){const DL=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];const w=[0,0,0,0,0,0,0];lst.forEach(v=>{if(v.tarjeta)w[(pk(v.fecha).getDay()+6)%7]++});c4=DL.map((l,i)=>({l,v:w[i],c:C.vi}))}
  else{for(let i=5;i>=0;i--){const d=pk(r[0]);d.setMonth(d.getMonth()-i);const a=dkey(d),e=new Date(d.getFullYear(),d.getMonth()+1,0),b=i?dkey(e):r[1];
    c4.push({l:MESN[d.getMonth()].slice(0,3),v:ventas.filter(v=>inR(v.fecha,[a,b])&&v.tarjeta).length,c:i?C.gris:C.vi})}}
  const c2=[{l:'Tarjetas automáticas',v:s.a,c:C.vi},{l:'Tarjetas activas',v:s.ac,c:C.vi},{l:'Préstamos automáticos',v:s.pa,c:C.lila},{l:'Préstamos activos',v:s.pac,c:C.lila},{l:'KPI 1 · Seg. préstamo',v:s.k[0],c:C.amar},{l:'KPI 2 · Seg. tarjeta',v:s.k[1],c:C.amar},{l:'KPI 3 · Seg. vida',v:s.k[2],c:C.amar}];
  const c3=[{l:'Piso 1',v:s.piso[1],c:C.vi},{l:'Piso 2',v:s.piso[2],c:C.vi},{l:'Piso 3',v:s.piso[3],c:C.vi},{l:'Turno mañana',v:s.tm,c:C.rojo},{l:'Turno noche',v:s.tn,c:C.lila}];
  const team=teamRows(r),c5=team.map(m=>({l:(m.yo?'Tú · ':'')+m.nom,v:m.t,c:m.yo?C.rojo:C.vi}));
  const quien=cfg.alias||'Jose Manuel';
  const cuando=repMode==='dia'?'El '+fmt(r[0]):repMode==='semana'?'Esta semana':repMode==='mes'?'En lo que va de '+MESN[pk(r[0]).getMonth()]:'Desde el '+short(r[0])+'/'+pk(r[0]).getFullYear();
  // mes acumulado (en día: el mes del día elegido; en semana: el mes actual; en mes/todo: el periodo)
  const mr=repMode==='todo'?r:monthOf(repMode==='dia'?day:today()),mpr=repMode==='todo'?null:monthPrev(mr),MM=metrics(mr),MP=metrics(mpr);
  const mesNom=repMode==='todo'?'todo lo trabajado':MESN[pk(mr[0]).getMonth()];
  return{r,pr,M,P,lst,s,c1,c2,c3,c4,c5,team,quien,
    tiles:tilesOf(M,P,prevLbl(pr),repMode==='dia'),say:textoPeriodo(M,P,quien,cuando,prevLbl(pr)),
    mr,mpr,MM,MP,mesNom,mesTiles:tilesOf(MM,MP,repMode==='todo'?'':'vs mismo tramo de '+MESN[pk(mpr?mpr[0]:mr[0]).getMonth()],false),
    mesSay:textoPeriodo(MM,MP,quien,repMode==='todo'?'En todo lo trabajado':'En lo que va de '+mesNom,mpr?'vs '+MESN[pk(mpr[0]).getMonth()]:''),
    pd:porDia(mr),cl:cliRows($('#repCel')&&$('#repCel').checked)}}
function drawChart(cv,items,horiz,W,H,dark){
  const sc=2;cv.width=W*sc;cv.height=H*sc;const g=cv.getContext('2d');g.scale(sc,sc);g.clearRect(0,0,W,H);
  const ink=dark?'#f2ecf8':'#1c0f29',mute=dark?'#b1a3c1':'#6b5d7a',grid=dark?'#352348':'#e9e3f1';
  const mx=Math.max(1,...items.map(i=>i.v));g.font='600 12px Inter, sans-serif';g.textBaseline='middle';
  if(horiz){const lw=Math.min(170,W*.42),rh=Math.min(32,(H-8)/items.length);
    items.forEach((it,i)=>{const y=4+i*rh+rh/2,bw=(W-lw-44)*it.v/mx;
      g.fillStyle=mute;g.textAlign='left';g.fillText(it.l,0,y);
      g.fillStyle=grid;g.fillRect(lw,y-rh*.3,W-lw-44,rh*.6);g.fillStyle=it.c;g.fillRect(lw,y-rh*.3,Math.max(bw,it.v?3:0),rh*.6);
      g.fillStyle=ink;g.font='700 13px Sora, Inter, sans-serif';g.fillText(String(it.v),lw+bw+8,y);g.font='600 12px Inter, sans-serif'})}
  else{const top=18,bot=24,n=items.length,bw=(W)/n;
    [0,.5,1].forEach(f=>{const y=top+(H-top-bot)*(1-f);g.strokeStyle=grid;g.lineWidth=1;g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()});
    const skip=n>16?Math.ceil(n/12):1;
    items.forEach((it,i)=>{const h=(H-top-bot)*it.v/mx,x=i*bw+bw*.18,w=bw*.64,y=H-bot-h;
      g.fillStyle=it.c;g.fillRect(x,y,w,h);
      if(it.v){g.fillStyle=ink;g.textAlign='center';g.font='700 12px Sora, Inter, sans-serif';g.fillText(String(it.v),x+w/2,y-9)}
      if(i%skip===0){g.fillStyle=mute;g.textAlign='center';g.font='500 11px Inter, sans-serif';g.fillText(it.l,x+w/2,H-bot+13)}})}}
const isDark=()=>{const t=document.documentElement.dataset.theme;return t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches)};
function repRow(v){const prod=[v.tarjeta?('Tarjeta '+(v.tarjeta==='auto'?'automática':'activa')+(TIPO[v.tipo]?' '+TIPO[v.tipo]:'')+(v.ult4?' ••••'+v.ult4:'')):'',v.prestamo?'Préstamo '+(v.ptipo==='activo'?'activo':'automático')+' '+soles(v.monto):''].filter(Boolean).join(' + ');
  return{fecha:v.fecha,hora:v.hora||'',piso:'Piso '+v.piso,turno:TURNO[v.turno]||'',prod:prod||'—',seg:(v.kpi||[]).map(k=>KPI[k-1]).join(', ')||'—',dni:v.dni?dniRep(v.dni):'',dur:v.dur?mmss(v.dur):'',vend:v.vendedor||'',pend:pendOf(v).length?pendOf(v).length+' pendiente(s)':'Registrado',nota:v.nota||''}}
function renderRep(){
  $$('#repR button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===repMode));
  const D=repData(),{lst,s,c1,c2,c3,c4,c5,team,tiles,pr}=D;
  $('#repSub').textContent=repTitle(D.r)+(cfg.vendedor?' · Código '+cfg.vendedor:'')+' · '+pl(lst.length,'venta','ventas')+(pr?' · Comparado '+prevLbl(pr):'');
  $('#repSay').textContent=D.say;
  const tileH=T=>T.map(t=>`<div><b>${esc(t.v)}</b><span>${esc(t.l)}</span>${t.sub?`<span>${esc(t.sub)}</span>`:''}${t.d?`<span class="delta ${t.d.cls}">${esc(t.d.txt)} ${esc(t.dl)}</span>`:''}</div>`).join('');
  $('#repTiles').innerHTML=tileH(tiles);
  $('#ch1T').textContent=repMode==='dia'?'Ventas por hora':repMode==='todo'?'Tarjetas por mes':'Tarjetas por día';
  $('#ch4T').textContent=repMode==='dia'?'Tarjetas: últimos 7 días':repMode==='semana'?'Tarjetas: últimas 6 semanas':repMode==='todo'?'Tarjetas por día de la semana':'Tarjetas: últimos 6 meses';
  const dk=isDark();for(const [id,it,h] of [['ch1',c1,false],['ch4',c4,false],['ch2',c2,true],['ch3',c3,true],['ch5',c5,true]]){const cv=$('#'+id),r=cv.parentElement.getBoundingClientRect();if(r.width)drawChart(cv,it,h,r.width,r.height,dk)}
  // mes / por día
  $('#mesT').textContent=repMode==='todo'?'Detalle por día trabajado':'Lo que va de '+D.mesNom+' ('+pl(D.MM.nd2,'día trabajado','días trabajados')+')';
  $('#mesSay').textContent=repMode==='dia'||repMode==='semana'?D.mesSay:'';$('#mesTiles').innerHTML=repMode==='dia'||repMode==='semana'?tileH(D.mesTiles):'';
  $('#mesTab').innerHTML=D.pd.length?`<thead><tr><th>Día</th><th>Tarj.</th><th>Auto</th><th>Activa</th><th>Prést.</th><th>P. auto</th><th>P. activo</th><th>Monto</th><th>Seguros</th><th>Abord.</th><th>Efect.</th></tr></thead><tbody>${D.pd.map(x=>`<tr${x.k===day&&repMode==='dia'?' style="font-weight:700"':''}><td>${esc(short(x.k))}</td><td>${x.t}</td><td>${x.a}</td><td>${x.ac}</td><td>${x.p}</td><td>${x.pa}</td><td>${x.pac}</td><td>${esc(soles(x.m))}</td><td>${x.sg}</td><td>${x.ab||'—'}</td><td>${esc(x.ef)}</td></tr>`).join('')}</tbody><tfoot><tr><td>Total</td><td>${D.MM.s.t}</td><td>${D.MM.s.a}</td><td>${D.MM.s.ac}</td><td>${D.MM.s.p}</td><td>${D.MM.s.pa}</td><td>${D.MM.s.pac}</td><td>${esc(soles(D.MM.s.monto))}</td><td>${D.MM.seg}</td><td>${D.MM.ab||'—'}</td><td>${D.MM.ef==null?'—':Math.round(D.MM.ef*100)+'%'}</td></tr></tfoot>`:'<tbody><tr><td class="empty">Aún no hay días trabajados en este mes.</td></tr></tbody>';
  // equipo
  $('#ch5W').hidden=team.length<2;$('#ch5W').style.height=Math.max(120,team.length*34+10)+'px';
  if(!cfg.equipo&&!team.length)$('#eqNote').textContent='Activa «Comparar con mi equipo» en Ajustes. Cuando tus compañeros usen el contador y lo activen, aparecerán aquí con sus totales (sin datos de clientes).';
  else if(team.length<2)$('#eqNote').textContent='Por ahora solo estás tú. Cuando tus compañeros entren y activen «Comparar con mi equipo», verás el ranking y el total del equipo.';
  else $('#eqNote').textContent='Ranking por tarjetas en el periodo. Cada asesor comparte solo sus totales.';
  if(team.length){const T=team.reduce((a,m)=>({t:a.t+m.t,p:a.p+m.p,m:a.m+m.m,s:a.s+m.s,n:a.n+m.n,ab:a.ab+m.ab}),{t:0,p:0,m:0,s:0,n:0,ab:0});
    $('#eqTab').innerHTML=`<thead><tr><th>#</th><th>Asesor</th><th>Tarj.</th><th>Prést.</th><th>Monto</th><th>Seguros</th><th>Efect.</th></tr></thead><tbody>${team.map((m,i)=>`<tr${m.yo?' style="font-weight:700"':''}><td>${i+1}</td><td>${esc((m.yo?'Tú · ':'')+m.nom)}${m.cod?' <small>('+esc(m.cod)+')</small>':''}</td><td>${m.t}</td><td>${m.p}</td><td>${esc(soles(m.m))}</td><td>${m.s}</td><td>${m.ef==null?'—':Math.round(m.ef*100)+'%'}</td></tr>`).join('')}</tbody><tfoot><tr><td></td><td>Total equipo</td><td>${T.t}</td><td>${T.p}</td><td>${esc(soles(T.m))}</td><td>${T.s}</td><td>${T.ab?Math.round(T.n/Math.max(T.ab,T.n)*100)+'%':'—'}</td></tr></tfoot>`}
  else $('#eqTab').innerHTML='';
  const rows=lst.map(repRow);
  $('#repTab').innerHTML=rows.length?`<thead><tr><th>Fecha</th><th>Hora</th><th>Piso</th><th>Turno</th><th>Producto</th><th>Seguros</th><th>Tiempo</th><th>DNI</th><th>Registro</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(short(r.fecha))}</td><td>${esc(r.hora)}</td><td>${esc(r.piso)}</td><td>${esc(r.turno)}</td><td>${esc(r.prod)}</td><td>${esc(r.seg)}</td><td>${esc(r.dur)}</td><td>${esc(r.dni)}</td><td>${esc(r.pend)}</td></tr>`).join('')}</tbody>`:'<tbody><tr><td class="empty">Sin ventas en este periodo.</td></tr></tbody>';
  // clientes
  const cl=D.cl,due=clientes.filter(cliDue).length;$('#repNC').textContent=cl.length;
  $('#cliSay').textContent=cl.length?pl(cl.length,'cliente','clientes')+' en seguimiento: '+pl(due,'toca contactar hoy','tocan contactar hoy o están atrasados')+', '+pl(clientes.filter(c=>c.est==='regresa').length,'regresará','regresarán')+' y '+pl(clientes.filter(c=>c.est==='vendido').length,'ya compró','ya compraron')+'.':'Aún no hay clientes registrados.';
  $('#cliRep').innerHTML=cl.length?`<thead><tr><th>Cliente</th><th>Estado</th><th>Interés</th><th>Celular</th><th>Próximo contacto</th><th>Último contacto</th><th>Seg.</th></tr></thead><tbody>${cl.map(c=>`<tr><td>${esc(c.nom)}</td><td>${esc(c.est)}</td><td>${esc(c.int)}</td><td>${esc(c.cel)}</td><td>${esc(c.prox)}${c.mot?' <small>· '+esc(c.mot)+'</small>':''}</td><td>${esc(c.ult)}</td><td>${c.n}</td></tr>`).join('')}</tbody>`:'';
  const fotos=lst.flatMap(v=>[...(v.fotos||[]),...(v.fotosK||[])].filter(fotoOk));
  $('#repNF').textContent=fotos.length;$('#repFotos').innerHTML=thumbs(fotos.slice(0,60))+(fotos.length>60?`<p class="note">Y ${fotos.length-60} fotos más (todas van en el PDF).</p>`:'');
}
$('#repCel').onchange=()=>renderRep();
addEventListener('resize',()=>{if(view==='rep')renderRep()});
$('#repR').onclick=e=>{const b=e.target.closest('button');if(b){repMode=b.dataset.v;renderRep()}};
$('#goRep').onclick=()=>{repMode='dia';go('rep')};$('#goRep2').onclick=()=>{repMode='semana';go('rep')};$('#repBack').onclick=()=>go('hoy');
function loadLib(src,glob){return new Promise((res,rej)=>{if(window[glob])return res(window[glob]);const t=document.createElement('script');t.src=src;t.onload=()=>window[glob]?res(window[glob]):rej(new Error('lib'));t.onerror=()=>rej(new Error('lib'));document.head.appendChild(t)})}
async function imgData(url,max){const u=safeSrc(url);if(!u)return null;
  try{const b=u.startsWith('data:')?await (await fetch(u)).blob():await (await fetch(u)).blob();const bmp=await createImageBitmap(b);
    const k=Math.min(1,max/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);
    c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);return{d:c.toDataURL('image/jpeg',.72),w:c.width,h:c.height}}catch(e){return null}}
const fname=ext=>`Reporte-ventas-${repMode==='dia'?day:repMode+'-'+today()}${cfg.vendedor?'-'+cfg.vendedor.replace(/[^\w-]/g,''):''}.${ext}`;
async function saveFile(name,data,msgSel='#repMsg'){
  try{const blob=data instanceof Blob?data:new Blob([data]);const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);$(msgSel).textContent='Listo: '+name}
  catch(e){$(msgSel).textContent='No se pudo descargar.'}}
$('#dlPdf').onclick=async()=>{const btn=$('#dlPdf');btn.disabled=true;$('#repMsg').textContent='Armando el PDF…';
  try{await loadLib('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js','jspdf');
    const {jsPDF}=window.jspdf,doc=new jsPDF({unit:'mm',format:'a4'}),D=repData(),{lst,c1,c2,c3,c4,c5,team,tiles,pr}=D,rows=lst.map(repRow);
    const V=[74,24,119],INK=[28,15,41],MUT=[107,93,122],UP=[29,122,80],DN=[184,40,63],SOFT=[243,238,250];
    let y=0;
    const head=(t)=>{doc.setFillColor(...V);doc.rect(0,0,210,24,'F');doc.setFillColor(230,58,58);doc.rect(0,24,105,1.5,'F');doc.setFillColor(240,169,46);doc.rect(105,24,30,1.5,'F');doc.setFillColor(134,76,152);doc.rect(135,24,75,1.5,'F');
      doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(16);doc.text(t,14,12);doc.setFont('helvetica','normal');doc.setFontSize(9.5);
      doc.text(repTitle(D.r)+'  ·  Asesor financiero: '+(cfg.alias||'Jose Manuel Guzmán')+(cfg.vendedor?'  ·  Código '+cfg.vendedor:''),14,19);y=34};
    const page=t=>{doc.addPage();head(t)};
    const need=(h,t)=>{if(y+h>282)page(t||'Reporte de ventas (cont.)')};
    const sec=(t,h)=>{need((h||20)+8);doc.setTextColor(...INK);doc.setFont('helvetica','bold');doc.setFontSize(12);doc.text(t,14,y);y+=4};
    const para=(t,box)=>{doc.setFont('helvetica','normal');doc.setFontSize(9.6);const L=doc.splitTextToSize(t,box?174:182);const h=L.length*4.6+(box?7:2);need(h);
      if(box){doc.setFillColor(...SOFT);doc.roundedRect(14,y-1,182,h,2,2,'F');doc.setTextColor(...INK);doc.text(L,18,y+4.5)}else{doc.setTextColor(...MUT);doc.text(L,14,y+3)}y+=h+3};
    const tilesPdf=T=>{const rowsN=Math.ceil(T.length/3);need(rowsN*25);T.forEach((t,i)=>{const x=14+(i%3)*61,yy=y+Math.floor(i/3)*25;doc.setFillColor(...SOFT);doc.roundedRect(x,yy,58,22,2,2,'F');
      doc.setTextColor(...V);doc.setFont('helvetica','bold');doc.setFontSize(14);doc.text(String(t.v),x+4,yy+8);doc.setTextColor(...INK);doc.setFontSize(8.3);doc.text(t.l,x+4,yy+13.2);
      doc.setFont('helvetica','normal');doc.setFontSize(7.2);if(t.sub){doc.setTextColor(...MUT);doc.text(doc.splitTextToSize(t.sub,52)[0],x+4,yy+17)}
      if(t.d){doc.setTextColor(...(t.d.cls==='up'?UP:t.d.cls==='down'?DN:MUT));doc.setFont('helvetica','bold');doc.text(doc.splitTextToSize(t.d.txt+' '+t.dl,52)[0],x+4,yy+20.6)}});y+=rowsN*25+2};
    const chartImg=(it,h,H)=>{const cv=document.createElement('canvas');drawChart(cv,it,h,900,H||300,false);return cv.toDataURL('image/png')};
    const chart=(t,it,h,H)=>{const hh=182*(H||300)/900;sec(t,hh);doc.addImage(chartImg(it,h,H),'PNG',14,y,182,hh);y+=hh+6};
    const table=(cols,data,opt={})=>{const th=()=>{doc.setFillColor(...V);doc.rect(14,y-4.5,182,7,'F');doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(7.8);let x=15.5;cols.forEach(([c,w])=>{doc.text(c,x,y);x+=w});y+=7;doc.setFont('helvetica','normal')};
      need(18);y+=2;th();if(!data.length){doc.setTextColor(...MUT);doc.setFontSize(8.5);doc.text(opt.vacio||'Sin datos.',15.5,y);y+=7;return}
      data.forEach((r,i)=>{const cells=r.map((c,j)=>doc.splitTextToSize(String(c),cols[j][1]-2));const rh=Math.max(...cells.map(c=>c.length))*3.5+3;
        if(y+rh>285){page(opt.cont||'Reporte de ventas (cont.)');th()}
        if(i%2){doc.setFillColor(247,244,251);doc.rect(14,y-4,182,rh,'F')}doc.setFontSize(7.5);let x=15.5;cells.forEach((c,j)=>{doc.setTextColor(...(opt.rojo&&opt.rojo(r,j)?DN:INK));doc.setFont('helvetica',opt.bold&&opt.bold(r)?'bold':'normal');doc.text(c,x,y);x+=cols[j][1]});y+=rh});
      if(opt.total){doc.setFont('helvetica','bold');doc.setTextColor(...INK);doc.setFontSize(7.8);need(7);let x=15.5;opt.total.forEach((c,j)=>{doc.text(String(c),x,y);x+=cols[j][1]});y+=6}y+=4};
    // 1. resumen
    head('Reporte de ventas — Banco Ripley');
    sec('Resumen en simple',20);para(D.say,true);tilesPdf(tiles);
    chart(repMode==='dia'?'Ventas por hora':repMode==='todo'?'Tarjetas por mes':'Tarjetas por día',c1,false,270);
    // 2. mes / por día
    page(repMode==='todo'?'Detalle por día trabajado':'Lo que va de '+D.mesNom);
    if(repMode==='dia'||repMode==='semana'){sec('Resumen del mes',20);para(D.mesSay,true);tilesPdf(D.mesTiles)}
    sec(repMode==='todo'?'Cada día trabajado':'Día por día');
    table([['Día',18],['Tarj.',13],['Auto',13],['Activa',14],['Prést.',14],['P. auto',15],['P. act.',15],['Monto',25],['Seguros',17],['Abord.',16],['Efect.',22]],
      D.pd.map(x=>[short(x.k),x.t,x.a,x.ac,x.p,x.pa,x.pac,soles(x.m),x.sg,x.ab||'—',x.ef]),{vacio:'Aún no hay días trabajados.',cont:'Día por día (cont.)',bold:r=>repMode==='dia'&&r[0]===short(day),
       total:['Total',D.MM.s.t,D.MM.s.a,D.MM.s.ac,D.MM.s.p,D.MM.s.pa,D.MM.s.pac,soles(D.MM.s.monto),D.MM.seg,D.MM.ab||'—',D.MM.ef==null?'—':Math.round(D.MM.ef*100)+'%']});
    // 3. gráficos de comparación y productos
    page('Comparación y productos');
    chart(repMode==='dia'?'Tarjetas: últimos 7 días':repMode==='semana'?'Tarjetas: últimas 6 semanas':repMode==='todo'?'Tarjetas por día de la semana':'Tarjetas: últimos 6 meses',c4,false,250);
    chart('Productos vendidos',c2,true,300);chart('Tarjetas por piso y turno',c3,true,240);
    // 4. equipo
    sec('Comparación con el equipo');
    if(team.length){const T=team.reduce((a,m)=>({t:a.t+m.t,p:a.p+m.p,m:a.m+m.m,s:a.s+m.s,n:a.n+m.n,ab:a.ab+m.ab}),{t:0,p:0,m:0,s:0,n:0,ab:0});
      table([['#',8],['Asesor',62],['Tarj.',18],['Prést.',18],['Monto',30],['Seguros',20],['Efect.',20]],team.map((m,i)=>[i+1,(m.yo?'Tú · ':'')+m.nom,m.t,m.p,soles(m.m),m.s,m.ef==null?'—':Math.round(m.ef*100)+'%']),
        {bold:r=>String(r[1]).startsWith('Tú'),total:['','Total equipo',T.t,T.p,soles(T.m),T.s,T.ab?Math.round(T.n/Math.max(T.ab,T.n)*100)+'%':'—']})}
    else para($('#eqNote').textContent);
    // 5. detalle de ventas
    page('Detalle de ventas');
    table([['Fecha',15],['Hora',10],['Piso',12],['Turno',13],['Producto',50],['Seguros',33],['Tiempo',12],['DNI',14],['Registro',23]],
      rows.map(r=>[short(r.fecha),r.hora,r.piso,r.turno,r.prod,r.seg,r.dur,r.dni,r.pend]),{vacio:'Sin ventas en este periodo.',cont:'Detalle de ventas (cont.)',rojo:(r,j)=>j===8&&r[8]!=='Registrado'});
    // 6. clientes
    if($('#repCli').checked&&D.cl.length){page('Clientes para seguimiento');para($('#cliSay').textContent,true);
      table([['Cliente',38],['Estado',20],['Interés',24],['Celular',20],['Próximo contacto',32],['Último contacto',30],['Seg.',8]],D.cl.map(c=>[c.nom,c.est,c.int,c.cel,c.prox+(c.mot?' · '+c.mot:''),c.ult,c.n]),{cont:'Clientes para seguimiento (cont.)',rojo:(r,j)=>j===4&&/atrasado/.test(r[4])})}
    // 7. fotos
    const fotos=lst.flatMap(v=>[...(v.fotos||[]).map(f=>({f,v,k:'Ticket'})),...(v.fotosK||[]).map(f=>({f,v,k:'Seguro'}))]).filter(x=>fotoOk(x.f));
    if($('#repInc').checked&&fotos.length){page('Fotos de tickets y seguros');let k=0,i=0;
      for(const {f,v,k:kind} of fotos){i++;$('#repMsg').textContent='Agregando fotos… '+i+' de '+fotos.length;const im=await imgData(await fotoData(f),1200);if(!im)continue;
        if(k&&k%4===0)page('Fotos (cont.)');const col=k%2,row=Math.floor(k%4/2),bx=14+col*93,by=32+row*128,bw=89,bh=116;
        const rr=Math.min(bw/im.w,bh/im.h),w=im.w*rr,h=im.h*rr;doc.setDrawColor(228,220,238);doc.rect(bx,by,bw,bh);doc.addImage(im.d,'JPEG',bx+(bw-w)/2,by+(bh-h)/2,w,h);
        const q=repRow(v);doc.setTextColor(...MUT);doc.setFontSize(7.5);doc.text(doc.splitTextToSize(kind+' · '+short(q.fecha)+' '+q.hora+' · '+q.piso+' · '+q.prod,bw),bx,by+bh+4);k++}}
    const n=doc.getNumberOfPages();for(let i=1;i<=n;i++){doc.setPage(i);doc.setFontSize(7.5);doc.setTextColor(...MUT);doc.text('Página '+i+' de '+n+'  ·  Generado '+new Date().toLocaleString('es-PE')+(repFull()?'  ·  Uso interno: contiene DNI y celulares completos':'  ·  El DNI de los clientes va oculto'),14,292)}
    await saveFile(fname('pdf'),doc.output('blob'));
  }catch(e){$('#repMsg').textContent='No se pudo armar el PDF. Revisa tu conexión e intenta de nuevo.'}
  btn.disabled=false};
$('#dlXls').onclick=async()=>{const btn=$('#dlXls');btn.disabled=true;$('#repMsg').textContent='Armando el Excel…';
  try{await loadLib('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js','XLSX');
    const D=repData(),{lst,s,M,P,team,pr}=D,wb=XLSX.utils.book_new();
    const pc=x=>x==null?'':Math.round(x*100)+'%',pv=(f,d='')=>P?f(P):d;
    const res=[['Reporte de ventas — Banco Ripley'],['Periodo',repTitle(D.r)],['Asesor',cfg.alias||'Jose Manuel Guzmán'],['Código vendedor',cfg.vendedor||''],[],['Resumen en simple'],[D.say],[],['Indicador','Actual',P?'Anterior ('+prevLbl(pr).replace(/^vs /,'')+')':''],
      ['Tarjetas',s.t,pv(p=>p.s.t)],['Tarjetas automáticas',s.a,pv(p=>p.s.a)],['Tarjetas activas',s.ac,pv(p=>p.s.ac)],['Silver',s.sil,pv(p=>p.s.sil)],['Gold',s.gol,pv(p=>p.s.gol)],
      ['Préstamos',s.p,pv(p=>p.s.p)],['Préstamos automáticos',s.pa,pv(p=>p.s.pa)],['Préstamos activos',s.pac,pv(p=>p.s.pac)],['Monto préstamos (S/)',s.monto,pv(p=>p.s.monto)],
      ['KPI 1 · Seguro de préstamo',s.k[0],pv(p=>p.s.k[0])],['KPI 2 · Seguro de tarjeta',s.k[1],pv(p=>p.s.k[1])],['KPI 3 · Seguro de vida',s.k[2],pv(p=>p.s.k[2])],
      ['Ventas (registros)',M.n,pv(p=>p.n)],['Clientes abordados',M.ab,pv(p=>p.ab)],['Efectividad',pc(M.ef),pv(p=>pc(p.ef))],['Días trabajados',M.nd2,pv(p=>p.nd2)],['Tiempo promedio por venta',M.dur==null?'':mmss(M.dur),pv(p=>p.dur==null?'':mmss(p.dur))],['Minutos de break',Math.round(M.brk),pv(p=>Math.round(p.brk))],
      ['Tarjetas piso 1',s.piso[1],pv(p=>p.s.piso[1])],['Tarjetas piso 2',s.piso[2],pv(p=>p.s.piso[2])],['Tarjetas piso 3',s.piso[3],pv(p=>p.s.piso[3])],['Tarjetas turno mañana',s.tm,pv(p=>p.s.tm)],['Tarjetas turno noche',s.tn,pv(p=>p.s.tn)],['Pendientes de registro',s.pend,pv(p=>p.s.pend)]];
    if(repMode==='dia'||repMode==='semana')res.push([],['Lo que va de '+D.mesNom],[D.mesSay]);
    const w1=XLSX.utils.aoa_to_sheet(res);w1['!cols']=[{wch:34},{wch:22},{wch:22}];XLSX.utils.book_append_sheet(wb,w1,'Resumen');
    const w0=XLSX.utils.json_to_sheet(D.pd.length?D.pd.map(x=>({Día:x.k,Tarjetas:x.t,'T. automáticas':x.a,'T. activas':x.ac,Préstamos:x.p,'P. automáticos':x.pa,'P. activos':x.pac,'Monto (S/)':x.m,Seguros:x.sg,Ventas:x.n,Abordajes:x.ab,Efectividad:x.ef})):[{Día:'Sin días trabajados'}]);
    w0['!cols']=Array(12).fill({wch:13});XLSX.utils.book_append_sheet(wb,w0,repMode==='todo'?'Por día':'Mes por día');
    const data=lst.slice().reverse().map(v=>({Fecha:v.fecha,Hora:v.hora||'',Piso:+v.piso,Turno:TURNO[v.turno]||'',Tarjeta:v.tarjeta?(v.tarjeta==='auto'?'Automática':'Activa'):'',Tipo:TIPO[v.tipo]||'','Últimos 4':v.ult4||'',
      Préstamo:v.prestamo?(v.ptipo==='activo'?'Activo':'Automático'):'','Monto préstamo (S/)':v.prestamo?Number(v.monto)||0:'','KPI 1 Seg. préstamo':(v.kpi||[]).includes(1)?1:0,'KPI 2 Seg. tarjeta':(v.kpi||[]).includes(2)?1:0,'KPI 3 Seg. vida':(v.kpi||[]).includes(3)?1:0,
      'Tiempo de venta':v.dur?mmss(v.dur):'',DNI:v.dni?dniRep(v.dni):'','Código vendedor':v.vendedor||'','Registro':pendOf(v).length?'Pendiente: '+pendOf(v).map(t=>({valorados:'Valorados',seguros:'Seguros',prestamo:'Préstamo'})[t[0]]).join(', '):'Completo',Nota:v.nota||'',Fotos:(v.fotos||[]).length+(v.fotosK||[]).length}));
    const w2=XLSX.utils.json_to_sheet(data.length?data:[{Fecha:'Sin ventas en este periodo'}]);w2['!cols']=Object.keys(data[0]||{Fecha:1}).map(k=>({wch:Math.max(10,k.length+2)}));XLSX.utils.book_append_sheet(wb,w2,'Ventas');
    if(D.cl.length){const w4=XLSX.utils.json_to_sheet(D.cl.map(c=>({Cliente:c.nom.replace(/ · DNI .*$/,''),DNI:c.dni,Estado:c.est,Interés:c.int,Celular:c.cel,'Próximo contacto':c.prox,Motivo:c.mot,'Último contacto':c.ult,Seguimientos:c.n})));w4['!cols']=[{wch:26},{wch:12},{wch:14},{wch:20},{wch:14},{wch:22},{wch:24},{wch:20},{wch:12}];XLSX.utils.book_append_sheet(wb,w4,'Clientes')}
    if(team.length){const w3=XLSX.utils.json_to_sheet(team.map((m,i)=>({'#':i+1,Asesor:(m.yo?'Tú · ':'')+m.nom,Código:m.cod,Tarjetas:m.t,Préstamos:m.p,'Monto (S/)':m.m,Seguros:m.s,Ventas:m.n,Abordajes:m.ab,Efectividad:pc(m.ef)})));w3['!cols']=[{wch:4},{wch:24},{wch:12},{wch:10},{wch:10},{wch:12},{wch:10},{wch:10},{wch:10},{wch:12}];XLSX.utils.book_append_sheet(wb,w3,'Equipo')}
    const out=XLSX.write(wb,{type:'array',bookType:'xlsx'});await saveFile(fname('xlsx'),new Blob([out]));
  }catch(e){$('#repMsg').textContent='No se pudo armar el Excel. Revisa tu conexión e intenta de nuevo.'}
  btn.disabled=false};

const fotoOk=f=>!!f&&(!!f.fs||!!safeSrc(f.url));
const fotoData=async f=>f.fs?await getFoto(f.fs):safeSrc(f.url);
/* ---------- break, cronómetro y abordajes ---------- */
const brkMin=()=>Math.max(5,Math.min(120,+cfg.brk||45));
function mmss(sec){sec=Math.max(0,Math.floor(sec));const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),x=sec%60;return(h?h+':'+pad(m):m)+':'+pad(x)}
async function setDia(k,patch){const o={ab:0,breaks:[],...(dias[k]||{}),...patch};dias={...dias,[k]:o};render();try{await store.saveDia(k,o);syncEquipo()}catch(x){toast('No se pudo guardar')}}
async function setTimer(t){timer=t;render();try{await store.saveTimer(t)}catch(x){toast('No se pudo guardar el cronómetro')}}
$('#abBtn').onclick=()=>{if(!store)return;const k=today();setDia(k,{ab:dayAb(k)+1});toast('Abordaje '+(dayAb(k))+' registrado')};
$('#abMinus').onclick=()=>{if(!store)return;const k=today();if(dayAb(k)>0)setDia(k,{ab:dayAb(k)-1})};
$('#brkBtn').onclick=async()=>{if(!store)return;
  if(timer.brk){const ini=timer.brk,fin=Date.now(),k=dkey(new Date(ini));const br=[...((dias[k]&&dias[k].breaks)||[]),{i:ini,f:fin}];
    await setTimer({...timer,brk:null});await setDia(k,{breaks:br});const m=Math.round((fin-ini)/60000);toast('Break de '+m+' min'+(m>brkMin()?' (te pasaste '+(m-brkMin())+')':''))}
  else{await setTimer({...timer,brk:Date.now()});toast('Break iniciado: '+brkMin()+' min')}};
$('#vtBtn').onclick=async()=>{if(!store)return;
  if(timer.venta){toast('El tiempo se guarda al registrar la venta. Si no compró, usa «No compró» arriba.');return}
  await setTimer({...timer,venta:Date.now()});const k=today();setDia(k,{ab:dayAb(k)+1})};
$('#tbB').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.t;
  if(a==='brk')$('#brkBtn').click();
  if(a==='reg'){go('hoy');setTimeout(()=>$('#reg').scrollIntoView({behavior:'smooth'}),50)}
  if(a==='no'){await setTimer({...timer,venta:null});toast('Abordaje sin venta registrado')}};
let lastBar='';
function tick(){const bar=$('#tbar');
  if(!timer.brk&&!timer.venta){if(!bar.hidden)bar.hidden=true;lastBar='';return}
  bar.hidden=false;const now=Date.now();let T,S,B,late=false;
  if(timer.brk){const el=(now-timer.brk)/1000,rem=brkMin()*60-el;T=mmss(el);late=rem<0;S=late?'Te pasaste '+mmss(-rem)+' del break':'de break · quedan '+mmss(rem);
    if(timer.venta)S+=' · venta en curso';B='<button data-t="brk">Volver del break</button>'}
  else{T=mmss((now-timer.venta)/1000);S='venta en curso';B='<button data-t="reg">Registrar venta</button><button data-t="no">No compró</button>'}
  $('#tbT').textContent=T;$('#tbS').textContent=S;bar.classList.toggle('late',late);if(B!==lastBar){$('#tbB').innerHTML=B;lastBar=B}
  if(timer.venta&&view==='hoy')$('#vtBtn').textContent='Cronómetro en marcha: '+mmss((now-timer.venta)/1000)+' — se guarda al registrar'}
setInterval(tick,1000);
/* ---------- equipo ---------- */
let lastEq='',eqT;
function syncEquipo(force){if(!cfg.equipo||!store||!store.saveEquipo)return;if(cfg.sup){if(store.delEquipo)store.delEquipo().catch(()=>{});return}
  const lim=addD(today(),-120),agg={};
  for(const v of ventas){if(v.fecha<lim)continue;const o=agg[v.fecha]||(agg[v.fecha]={t:0,a:0,ac:0,p:0,m:0,s:0,n:0,ab:0});
    o.n++;if(v.tarjeta){o.t++;v.tarjeta==='auto'?o.a++:o.ac++}if(v.prestamo){o.p++;o.m+=Number(v.monto)||0}o.s+=(v.kpi||[]).length}
  for(const [k,d] of Object.entries(dias)){if(k<lim||!(+d.ab))continue;(agg[k]||(agg[k]={t:0,a:0,ac:0,p:0,m:0,s:0,n:0,ab:0})).ab=+d.ab}
  const doc={alias:cfg.alias||'',cod:cfg.vendedor||'',dias:agg},j=JSON.stringify(doc);
  if(j===lastEq&&!force)return;lastEq=j;clearTimeout(eqT);eqT=setTimeout(()=>{store.saveEquipo({...doc,upd:Date.now()}).catch(()=>{lastEq=''})},1500)}
/* ---------- seguimiento de clientes ---------- */
const SEGT={alta:'Registro',whatsapp:'WhatsApp',llamada:'Llamada',visita:'Visita',nota:'Nota',agenda:'Agendado',regresa:'Regresará',vendido:'Venta'};
const segItem=(t,x)=>({ts:Date.now(),t,x:String(x||'').slice(0,200)});
const addSeg=(c,t,x)=>({...c,seg:[...(c.seg||[]),segItem(t,x)].slice(-60)});
function addSegIn(c,t,x){c.seg=[...(c.seg||[]),segItem(t,x)].slice(-60)}
const fdt=ts=>{const d=new Date(ts);return short(dkey(d))+' '+h12(pad(d.getHours())+':'+pad(d.getMinutes()))};
function histDlg(c){
  const L=[...(c.seg||[])].reverse();let tipo='llamada';
  openDlg(`<h2>Seguimiento: ${esc(c.nombre||'Cliente')}</h2>
    <p class="note" style="margin:-6px 0 12px">${esc([onlyDigits(c.cel)?'Cel. '+onlyDigits(c.cel):'',c.prox?'Próximo: '+citaTxt(c):''].filter(Boolean).join(' · '))}</p>
    ${L.length?`<ul class="tl">${L.map(e=>`<li><b>${esc(SEGT[e.t]||'Nota')}</b>${e.x?' — '+esc(e.x):''}<small>${esc(fdt(e.ts))}</small></li>`).join('')}</ul>`:'<p class="empty">Aún no hay seguimiento.</p>'}
    <div class="field"><span class="fl">Agregar seguimiento</span><div class="seg" id="hT"><button data-v="llamada">Llamada</button><button data-v="whatsapp">WhatsApp</button><button data-v="visita">Visita</button><button data-v="nota">Nota</button></div></div>
    <div class="field"><label class="fl" for="hX">Qué pasó</label><textarea id="hX" maxlength="200" placeholder="Ej.: le interesa el préstamo, vuelve el sábado"></textarea></div>
    <div class="row"><button class="ghost" data-close>Cerrar</button><button class="primary" id="okH">Guardar</button></div>`);
  const paint=()=>$$('#hT button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===tipo));paint();
  $('#hT').onclick=e=>{const b=e.target.closest('button');if(b){tipo=b.dataset.v;paint()}};
  $('#okH').onclick=async()=>{const x=$('#hX').value.trim();if(!x&&tipo==='nota'){toast('Escribe la nota');return}
    const nc=addSeg({...c,ultimo:today(),est:c.est==='prospecto'?'contactado':c.est},tipo,x);
    try{await store.saveCli(nc);toast('Seguimiento guardado');histDlg(nc)}catch(e){toast('No se pudo guardar')}}}
function segList(){
  const EST={prospecto:'Prospecto',contactado:'Contactado',regresa:'Regresará',vendido:'Vendido',no:'No interesado'};
  const last=c=>{const s=c.seg||[];return s.length?s[s.length-1]:null};
  const L=[...clientes].sort((a,b)=>((last(b)||{}).ts||b.creado||0)-((last(a)||{}).ts||a.creado||0));
  const wk=Date.now()-7*864e5,contact=clientes.filter(c=>(c.seg||[]).some(e=>e.ts>wk&&['whatsapp','llamada','visita'].includes(e.t))).length;
  return `<p class="note" style="margin:4px 0 8px">${clientes.length} clientes · ${contact} contactados en los últimos 7 días · ${clientes.filter(c=>c.est==='vendido').length} vendidos</p>`+
    (L.length?L.map(c=>{const l=last(c);return `<li class="item"><div class="it-top"><span class="hora">${esc(c.nombre||'Sin nombre')}</span><span class="tag${c.est==='vendido'?' ok':c.est==='regresa'?' k':''}">${esc(EST[c.est]||'Prospecto')}</span><span class="tag">${(c.seg||[]).length} seguimiento(s)</span>${c.dni?`<span class="tag dni">DNI ${esc(maskDni(c.dni))}</span>`:''}</div>
      <p class="nota">${l?'Último: '+esc(SEGT[l.t]||'Nota')+' · '+esc(fdt(l.ts))+(l.x?' — '+esc(l.x):''):'Sin seguimiento aún'}</p>${c.prox?`<p class="nota"><span class="${cliDue(c)?'late':'cita'}">Próximo: ${esc(citaTxt(c))}</span></p>`:''}
      <div class="acts"><button data-ch="${esc(c.id)}">Ver historial</button>${waLink(c)?`<a class="wa" href="${esc(waLink(c))}" target="_blank" rel="noopener">WhatsApp</a>`:''}</div></li>`}).join(''):'<p class="empty">Aún no tienes clientes.</p>')}

/* ---------- análisis (tabla dinámica) ---------- */
const DIMS={dia:['Día',v=>[v.fecha]],semana:['Semana',v=>{const d=pk(v.fecha);d.setDate(d.getDate()-((d.getDay()+6)%7));return['Sem. del '+short(dkey(d))]}],
  mes:['Mes',v=>{const d=pk(v.fecha);return[MESL[d.getMonth()]+' '+d.getFullYear()]}],diasem:['Día de la semana',v=>[DIASL[(pk(v.fecha).getDay()+6)%7]]],
  hora:['Hora',v=>{const h=+String(v.hora||'0').slice(0,2);return[pad(h)+':00']}],piso:['Piso',v=>['Piso '+v.piso]],turno:['Turno',v=>[TURNO[v.turno]||'Sin turno']],
  producto:['Producto',v=>[v.tarjeta?'Tarjeta':null,v.prestamo?'Préstamo':null,(v.kpi||[]).length&&!v.tarjeta&&!v.prestamo?'Solo seguro':null].filter(Boolean)],
  tarjeta:['Tarjeta',v=>[v.tarjeta?(v.tarjeta==='auto'?'Automática':'Activa')+' '+(TIPO[v.tipo]||''):'Sin tarjeta']],
  seguro:['Seguro (KPI)',v=>(v.kpi||[]).length?(v.kpi||[]).map(k=>'KPI '+k+' · '+KPI[k-1]):['Sin seguro']],
  prestamo:['Préstamo',v=>[v.prestamo?(v.ptipo==='activo'?'Préstamo activo':'Préstamo automático'):'Sin préstamo']],
  registro:['Registro',v=>[pendOf(v).length?'Pendiente':'Completo']]};
const MESL=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'],DIASL=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const MEDS={ventas:['ventas',v=>1],tarjetas:['tarjetas',v=>v.tarjeta?1:0],prestamos:['préstamos',v=>v.prestamo?1:0],monto:['soles en préstamos',v=>v.prestamo?+v.monto||0:0],
  seguros:['seguros',v=>(v.kpi||[]).length],tiempo:['tiempo promedio por venta',v=>+v.dur||0]};
let ana={per:'mes',a:'',b:'',fila:'piso',col:'turno',med:'tarjetas',fp:[],ft:[],fpr:[]};
try{Object.assign(ana,leerLS('jg-ripley-ana',{}))}catch(e){}
function anaRango(){const t=today();if(ana.per==='rango')return[ana.a||'0000',ana.b||t];if(ana.per==='todo')return['0000',t];
  if(ana.per==='hoy')return[t,t];const d=pk(t);if(ana.per==='semana'){d.setDate(d.getDate()-((d.getDay()+6)%7));return[dkey(d),t]}
  if(ana.per==='anio'){return[d.getFullYear()+'-01-01',t]}d.setDate(1);return[dkey(d),t]}
function anaDatos(){const r=anaRango();let L=ventas.filter(v=>v.fecha>=r[0]&&v.fecha<=r[1]);
  if(ana.fp.length)L=L.filter(v=>ana.fp.includes(String(v.piso)));if(ana.ft.length)L=L.filter(v=>ana.ft.includes(v.turno));
  if(ana.fpr.length)L=L.filter(v=>ana.fpr.some(p=>p==='tarjeta'?v.tarjeta:p==='prestamo'?v.prestamo:(v.kpi||[]).length));
  const fd=DIMS[ana.fila][1],cd=ana.col?DIMS[ana.col][1]:()=>['Total'],mf=MEDS[ana.med][1],prom=ana.med==='tiempo';
  const cell={},rows=new Set(),cols=new Set();
  for(const v of L){const m=mf(v);if(prom&&!m)continue;for(const f of fd(v))for(const c of cd(v)){rows.add(f);cols.add(c);const k=f+'\u0001'+c;const o=cell[k]||(cell[k]={s:0,n:0});o.s+=m;o.n++}}
  const ord=(arr,dim)=>{arr=[...arr];if(['dia','hora','semana'].includes(dim))return arr.sort();if(dim==='diasem')return arr.sort((x,y)=>DIASL.indexOf(x)-DIASL.indexOf(y));
    if(dim==='mes')return arr.sort((x,y)=>{const[a1,b1]=x.split(' '),[a2,b2]=y.split(' ');return(+b1-+b2)||MESL.indexOf(a1)-MESL.indexOf(a2)});return arr.sort()};
  const R=ord(rows,ana.fila),Cc=ord(cols,ana.col);const val=o=>!o?0:prom?(o.n?o.s/o.n:0):o.s;
  const rowTot=f=>{let s=0,n=0;Cc.forEach(c=>{const o=cell[f+'\u0001'+c];if(o){s+=o.s;n+=o.n}});return prom?(n?s/n:0):s};
  const colTot=c=>{let s=0,n=0;R.forEach(f=>{const o=cell[f+'\u0001'+c];if(o){s+=o.s;n+=o.n}});return prom?(n?s/n:0):s};
  let gs=0,gn=0;Object.values(cell).forEach(o=>{gs+=o.s;gn+=o.n});const tot=prom?(gn?gs/gn:0):(ana.col?R.reduce((a,f)=>a+rowTot(f),0):gs);
  return{r,L,R,Cc,cell,val,rowTot,colTot,tot,prom}}
const fmtM=(x,prom)=>prom?mmss(x):ana.med==='monto'?soles(Math.round(x*100)/100):String(Math.round(x*100)/100);
function anaTexto(D){const nm=MEDS[ana.med][0],per=ana.per==='hoy'?'hoy':ana.per==='semana'?'esta semana':ana.per==='mes'?'este mes':ana.per==='anio'?'este año':ana.per==='todo'?'en total':'del '+short(D.r[0])+' al '+short(D.r[1]);
  if(!D.L.length)return'No hay ventas '+per+' con estos filtros.';
  const rs=D.R.map(f=>[f,D.rowTot(f)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);let t;
  if(D.prom)t=`El ${nm} ${per} fue de ${fmtM(D.tot,true)}.`;else t=`${per.charAt(0).toUpperCase()+per.slice(1)} sumas ${fmtM(D.tot)} ${nm}`+(ana.med==='ventas'?'.':` en ${D.L.length} venta${D.L.length===1?'':'s'}.`);
  if(rs.length){const [f,x]=rs[0];t+=` Lo más alto por ${DIMS[ana.fila][0].toLowerCase()}: ${f} con ${fmtM(x,D.prom)}${!D.prom&&D.tot?' ('+Math.round(x/D.tot*100)+'%)':''}.`;
    if(rs.length>1){const [g,y]=rs[rs.length-1];t+=` Lo más bajo: ${g} con ${fmtM(y,D.prom)}.`}}
  if(ana.col&&!D.prom){let best=null;for(const f of D.R)for(const c of D.Cc){const v=D.val(D.cell[f+'\u0001'+c]);if(!best||v>best[2])best=[f,c,v]}if(best&&best[2])t+=` La combinación más fuerte es ${best[0]} con ${best[1]} (${fmtM(best[2])}).`}
  return t}
function renderAna(){
  const sel=(id,obj,v,none)=>{$(id).innerHTML=(none?'<option value="">'+none+'</option>':'')+Object.entries(obj).map(([k,x])=>`<option value="${k}"${k===v?' selected':''}>${esc(x[0].charAt(0).toUpperCase()+x[0].slice(1))}</option>`).join('')};
  sel('#aFila',DIMS,ana.fila);sel('#aCol',DIMS,ana.col,'(Nada)');sel('#aMed',MEDS,ana.med);
  $$('#aPer button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===ana.per));$('#aRango').hidden=ana.per!=='rango';$('#aA').value=ana.a||'';$('#aB').value=ana.b||'';
  $$('#aFP button').forEach(b=>b.setAttribute('aria-pressed',ana.fp.includes(b.dataset.v)));$$('#aFT button').forEach(b=>b.setAttribute('aria-pressed',ana.ft.includes(b.dataset.v)));$$('#aFR button').forEach(b=>b.setAttribute('aria-pressed',ana.fpr.includes(b.dataset.v)));
  const D=anaDatos();$('#aTxt').textContent=anaTexto(D);
  const head=`<thead><tr><th>${esc(DIMS[ana.fila][0])}</th>${ana.col?D.Cc.map(c=>`<th>${esc(c)}</th>`).join(''):''}<th>Total</th>${D.prom?'':'<th>%</th>'}</tr></thead>`;
  const body=D.R.map(f=>`<tr><td>${esc(f)}</td>${ana.col?D.Cc.map(c=>`<td>${esc(fmtM(D.val(D.cell[f+'\u0001'+c]),D.prom))}</td>`).join(''):''}<td><b>${esc(fmtM(D.rowTot(f),D.prom))}</b></td>${D.prom?'':`<td>${D.tot?Math.round(D.rowTot(f)/D.tot*100):0}%</td>`}</tr>`).join('');
  const foot=`<tfoot><tr><td>Total</td>${ana.col?D.Cc.map(c=>`<td>${esc(fmtM(D.colTot(c),D.prom))}</td>`).join(''):''}<td>${esc(fmtM(D.tot,D.prom))}</td>${D.prom?'':'<td>100%</td>'}</tr></tfoot>`;
  $('#aTab').innerHTML=D.R.length?head+'<tbody>'+body+'</tbody>'+foot:'<tbody><tr><td class="empty">Sin datos para mostrar.</td></tr></tbody>';
  const items=D.R.map(f=>({l:f,v:Math.round(D.rowTot(f)*100)/100,c:C.vi}));const cv=$('#aCh'),w=cv.parentElement;
  const horiz=items.length>8||D.R.some(f=>f.length>8);w.style.height=(horiz?Math.max(140,items.length*30+10):240)+'px';
  const rr=w.getBoundingClientRect();if(rr.width)drawChart(cv,items.map(x=>D.prom?{...x,v:Math.round(x.v)}:x),horiz,rr.width,rr.height,isDark());
  try{escribirLS('jg-ripley-ana',ana)}catch(e){}}
const anaSet=p=>{Object.assign(ana,p);renderAna()};
$('#aPer').onclick=e=>{const b=e.target.closest('button');if(b)anaSet({per:b.dataset.v})};
$('#aFila').onchange=e=>anaSet({fila:e.target.value});$('#aCol').onchange=e=>anaSet({col:e.target.value===ana.fila?'':e.target.value});$('#aMed').onchange=e=>anaSet({med:e.target.value});
$('#aA').onchange=e=>anaSet({a:e.target.value});$('#aB').onchange=e=>anaSet({b:e.target.value});
const tog=(arr,v)=>arr.includes(v)?arr.filter(x=>x!==v):[...arr,v];
$('#aFP').onclick=e=>{const b=e.target.closest('button');if(b)anaSet({fp:tog(ana.fp,b.dataset.v)})};
$('#aFT').onclick=e=>{const b=e.target.closest('button');if(b)anaSet({ft:tog(ana.ft,b.dataset.v)})};
$('#aFR').onclick=e=>{const b=e.target.closest('button');if(b)anaSet({fpr:tog(ana.fpr,b.dataset.v)})};
$('#aPreset').onclick=e=>{const b=e.target.closest('button');if(!b)return;const P={piso:{fila:'piso',col:'turno',med:'tarjetas'},hora:{fila:'hora',col:'',med:'ventas'},dia:{fila:'diasem',col:'',med:'tarjetas'},seg:{fila:'seguro',col:'',med:'ventas'},mes:{fila:'mes',col:'producto',med:'ventas',per:'anio'},monto:{fila:'semana',col:'',med:'monto'}}[b.dataset.v];if(P)anaSet(P)};
$('#aCopy').onclick=()=>{const D=anaDatos();copy(anaTexto(D)+'\n\n'+D.R.map(f=>f+': '+fmtM(D.rowTot(f),D.prom)).join('\n'))};
$('#aXls').onclick=async()=>{$('#aMsg').textContent='Armando el Excel…';try{await loadLib('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js','XLSX');
  const D=anaDatos(),wb=XLSX.utils.book_new(),num=x=>D.prom?mmss(x):Math.round(x*100)/100;
  const aoa=[[anaTexto(D)],[],[DIMS[ana.fila][0],...(ana.col?D.Cc:[]),'Total']];D.R.forEach(f=>aoa.push([f,...(ana.col?D.Cc.map(c=>num(D.val(D.cell[f+'\u0001'+c]))):[]),num(D.rowTot(f))]));
  aoa.push(['Total',...(ana.col?D.Cc.map(c=>num(D.colTot(c))):[]),num(D.tot)]);const w=XLSX.utils.aoa_to_sheet(aoa);w['!cols']=[{wch:24},...D.Cc.map(()=>({wch:14})),{wch:12}];XLSX.utils.book_append_sheet(wb,w,'Análisis');
  const w2=XLSX.utils.json_to_sheet(D.L.map(v=>({Fecha:v.fecha,Hora:v.hora,Piso:+v.piso,Turno:TURNO[v.turno]||'',Tarjeta:v.tarjeta?(v.tarjeta==='auto'?'Automática':'Activa'):'',Tipo:TIPO[v.tipo]||'',Préstamo:v.prestamo?'Sí':'','Monto (S/)':v.prestamo?+v.monto||0:'',Seguros:(v.kpi||[]).map(k=>'KPI '+k).join(', '),Tiempo:v.dur?mmss(v.dur):''})));XLSX.utils.book_append_sheet(wb,w2,'Datos');
  await saveFile('Analisis-ventas-'+today()+'.xlsx',new Blob([XLSX.write(wb,{type:'array',bookType:'xlsx'})]),'#aMsg')}catch(e){$('#aMsg').textContent='No se pudo armar el Excel. Revisa tu conexión.'}};

/* ---------- horarios ---------- */
const DSEM=[['lu','Lun'],['ma','Mar'],['mi','Mié'],['ju','Jue'],['vi','Vie'],['sa','Sáb'],['do','Dom']],TOPT=[['','—'],['M','Mañana'],['N','Noche'],['D','Descanso']];
let horEdit=null;
function renderHor(){
  const H=horEdit||horario,f=H.filas||[],hoyK=DSEM[(new Date().getDay()+6)%7][0];
  $('#horSub').textContent=cfg.equipoCod?'Horario compartido del equipo '+cfg.equipoCod+'. Cualquiera del equipo puede editarlo.':'Horario solo tuyo. Para compartirlo, pon el código del equipo en Ajustes.';
  const by=t=>f.filter(x=>x.d&&x.d[hoyK]===t).map(x=>x.n+(x.b?' (break '+x.b+')':'')).join(', ')||'—';
  $('#horHoy').innerHTML=`<div><b>Mañana</b><span>${esc(by('M'))}</span></div><div><b>Noche</b><span>${esc(by('N'))}</span></div><div><b>Descanso</b><span>${esc(by('D'))}</span></div>`;
  const ed=!!horEdit;$('#horEd').textContent=ed?'Guardar horario':'Editar horario';$('#horAdd').hidden=!ed;$('#horCan').hidden=!ed;
  $('#horTab').innerHTML=`<thead><tr><th>Asesor</th>${DSEM.map(([k,l])=>`<th${k===hoyK?' class="hoyc"':''}>${l}</th>`).join('')}<th>Break</th>${ed?'<th></th>':''}</tr></thead><tbody>${f.length?f.map((x,i)=>`<tr><td>${ed?`<input type="text" data-hn="${i}" value="${esc(x.n)}" maxlength="30" style="min-width:110px">`:esc(x.n)}</td>${DSEM.map(([k])=>{const v=(x.d||{})[k]||'';return `<td${k===hoyK?' class="hoyc"':''}>${ed?`<select data-hd="${i}" data-k="${k}">${TOPT.map(([o,l])=>`<option value="${o}"${o===v?' selected':''}>${l}</option>`).join('')}</select>`:`<span class="tt t${v||'x'}">${esc((TOPT.find(o=>o[0]===v)||TOPT[0])[1])}</span>`}</td>`}).join('')}<td>${ed?`<input type="time" data-hb="${i}" value="${esc(x.b||'')}">`:esc(x.b?h12(x.b):'—')}</td>${ed?`<td><button class="rv" data-hx="${i}" aria-label="Quitar fila">Quitar</button></td>`:''}</tr>`).join(''):`<tr><td colspan="9" class="empty">Aún no hay horarios. Toca «Editar horario» para agregarlos.</td></tr>`}</tbody>`}
$('#horEd').onclick=async()=>{if(!horEdit){horEdit=JSON.parse(JSON.stringify(horario||{filas:[]}));if(!horEdit.filas.length){const names=[...new Set([cfg.alias||'Yo',...equipo.map(m=>m.alias||m.cod).filter(Boolean)])];horEdit.filas=names.map(n=>({n,d:{},b:''}))}renderHor();return}
  const h={filas:horEdit.filas.filter(x=>x.n.trim()).map(x=>({n:x.n.trim().slice(0,30),d:x.d||{},b:x.b||''})),upd:Date.now()};
  try{await store.saveHorario(h);horario=h;horEdit=null;renderHor();toast('Horario guardado')}catch(e){toast('No se pudo guardar: '+RipleyNube.mensajeError(e))}};
$('#horCan').onclick=()=>{horEdit=null;renderHor()};
$('#horAdd').onclick=()=>{horEdit.filas.push({n:'',d:{},b:''});renderHor()};
$('#horTab').addEventListener('input',e=>{if(!horEdit)return;const t=e.target;if(t.dataset.hn!=null)horEdit.filas[+t.dataset.hn].n=t.value;if(t.dataset.hb!=null)horEdit.filas[+t.dataset.hb].b=t.value});
$('#horTab').addEventListener('change',e=>{if(!horEdit)return;const t=e.target;if(t.dataset.hd!=null){const r=horEdit.filas[+t.dataset.hd];r.d={...(r.d||{}),[t.dataset.k]:t.value}}});
$('#horTab').addEventListener('click',e=>{const b=e.target.closest('[data-hx]');if(b&&horEdit){horEdit.filas.splice(+b.dataset.hx,1);renderHor()}});

/* ---------- respaldo ---------- */
$('#bkExp').onclick=async()=>{$('#bkMsg').textContent='Preparando respaldo…';
  try{const fotos={};for(const v of [...ventas,...clientes.map(c=>({fotos:c.fotos}))])for(const f of [...(v.fotos||[]),...(v.fotosK||[])])if(f&&f.fs&&!fotos[f.fs]){const d=await getFoto(f.fs);if(d)fotos[f.fs]=d}
    const {horario:_h,...c}=cfg;const data={app:'contador-ripley',version:1,creado:new Date().toISOString(),cfg:c,ventas,clientes,dias,horario,fotos};
    await saveFile('Respaldo-contador-ripley-'+today()+'.json',new Blob([JSON.stringify(data)],{type:'application/json'}),'#bkMsg')}catch(e){$('#bkMsg').textContent='No se pudo armar el respaldo.'}};
$('#bkFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f||!store)return;
  let o;try{o=JSON.parse(await f.text())}catch(x){$('#bkMsg').textContent='Ese archivo no es un respaldo válido.';return}
  const V=Array.isArray(o.ventas)?o.ventas:[],Cl=Array.isArray(o.clientes)?o.clientes:[],Dd=o.dias&&typeof o.dias==='object'?o.dias:{},Fo=o.fotos&&typeof o.fotos==='object'?o.fotos:{};
  openDlg(`<h2>¿Importar el respaldo?</h2><p class="nota" style="font-size:15px">${V.length} ventas, ${Cl.length} clientes y ${Object.keys(Dd).length} días. Las ventas o clientes que ya existan con el mismo código se reemplazan.</p><div class="row" style="margin-top:14px"><button class="ghost" data-close>Cancelar</button><button class="primary" id="okImp">Importar</button></div>`);
  $('#okImp').onclick=()=>{closeDlg();importData(o,'#bkMsg')}};
async function importData(o,msgSel){const V=Array.isArray(o.ventas)?o.ventas:[],Cl=Array.isArray(o.clientes)?o.clientes:[],Dd=o.dias&&typeof o.dias==='object'?o.dias:{},Fo=o.fotos&&typeof o.fotos==='object'?o.fotos:{};const msg=t=>{const el=$(msgSel);if(el)el.textContent=t;toast(t)};let n=0;const tot=V.length+Cl.length;{
    const toFoto=async p=>{if(!p)return null;const d=p.fs?Fo[p.fs]:(typeof p.url==='string'&&p.url.startsWith('data:image/')?p.url:(p.d||''));if(!d||!String(d).startsWith('data:image/'))return null;return await store.photo(await (await fetch(d)).blob())};
    try{for(const v of V){if(!v||!v.id||!v.fecha)continue;const nv={...v,fotos:[],fotosK:[]};for(const p of v.fotos||[]){const x=await toFoto(p);if(x)nv.fotos.push(x)}for(const p of v.fotosK||[]){const x=await toFoto(p);if(x)nv.fotosK.push(x)}
        await store.save(nv);n++;const el=$(msgSel);if(el)el.textContent='Importando… '+n+' de '+tot}
      for(const c of Cl){if(!c||!c.id)continue;const nc={...c,fotos:[]};for(const p of c.fotos||[]){const x=await toFoto(p);if(x)nc.fotos.push(p.h?{...x,h:p.h}:x)}await store.saveCli(nc);n++;const el=$(msgSel);if(el)el.textContent='Importando… '+n+' de '+tot}
      for(const [k,d] of Object.entries(Dd))if(/^\d{4}-\d{2}-\d{2}$/.test(k))await store.saveDia(k,d);
      if(o.cfg&&typeof o.cfg==='object'){const c={...cfg};['meta','vendedor','webSeguros','brk','alias','links','dniModo'].forEach(k=>{if(o.cfg[k]!=null&&!(k==='vendedor'&&cfg.vendedor))c[k]=o.cfg[k]});await store.saveCfg(c)}
      syncEquipo(true);msg('Listo: importé '+n+' registros.');return true}catch(x){msg('Se detuvo la importación en '+n+' de '+tot+'. Puedes volver a intentarlo.');return false}}}
$('#bkOut').onclick=async()=>{if(store===local){escribirLS('jg-ripley-modo','');escribirLS('jg-ripley-subir','1');location.reload();return}cerrarSesion(false)};
$('#goAj').onclick=ajustes;
$('#masMenu').onclick=e=>{const b=e.target.closest('[data-go]');if(b)go(b.dataset.go)};
$$('.back').forEach(b=>b.onclick=()=>go('res'));

/* ---------- simulador ---------- */
function simular(){
  const P=Math.max(0,Number($('#sMonto').value)||0),n=Math.max(1,Math.min(120,parseInt($('#sPlazo').value)||1));
  const tea=Math.max(0,Number($('#sTea').value)||0)/100,d=Math.max(0,Number($('#sDesg').value)||0)/100,fijo=Math.max(0,Number($('#sFijo').value)||0);
  const i=Math.pow(1+tea,1/12)-1,c=i>0?P*i/(1-Math.pow(1+i,-n)):P/n;
  let saldo=P,int=0,seg=0;const rows=[],pays=[];
  for(let k=1;k<=n;k++){const ik=saldo*i,am=c-ik,sk=saldo*d+fijo;int+=ik;seg+=sk;pays.push(c+sk);
    rows.push([k,saldo,am,ik,sk,c+sk]);saldo=Math.max(0,saldo-am)}
  // TCEA: tasa que iguala pagos con el monto (bisección)
  let lo=0,hi=1;const pv=r=>pays.reduce((a,p,k)=>a+p/Math.pow(1+r,k+1),0);
  if(P>0){for(let t=0;t<100;t++){const m=(lo+hi)/2;pv(m)>P?lo=m:hi=m}}
  const tcea=P>0?Math.pow(1+(lo+hi)/2,12)-1:0;
  return{P,n,tea,i,c,int,seg,total:P+int+seg,tcea,rows,primera:pays[0]||0}}
const pct=x=>(x*100).toLocaleString('es-PE',{maximumFractionDigits:2})+'%';
function renderSim(){
  const r=simular();$$('#sPlazoP button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===r.n));
  $('#simRes').innerHTML=[['main',soles(r.primera.toFixed(2)),'Cuota mensual'+(r.seg?' (1.ª cuota, con seguros)':'')],['',pct(r.i),'TEM'],['',pct(r.tcea),'TCEA referencial'],
    ['',soles(r.int.toFixed(2)),'Total intereses'],['',soles(r.total.toFixed(2)),'Total a pagar']]
    .map(([k,v,l])=>`<div class="${k}"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('');
  $('#simTab').innerHTML=`<thead><tr><th>Mes</th><th>Saldo</th><th>Capital</th><th>Interés</th><th>Seguros</th><th>Cuota</th></tr></thead><tbody>${r.rows.map(x=>`<tr><td>${x[0]}</td>${x.slice(1).map(v=>`<td>${v.toFixed(2)}</td>`).join('')}</tr>`).join('')}</tbody>`;
}
for(const id of ['sMonto','sTea','sPlazo','sDesg','sFijo'])$('#'+id).addEventListener('input',renderSim);
$('#sPlazoP').onclick=e=>{const b=e.target.closest('button');if(b){$('#sPlazo').value=b.dataset.v;renderSim()}};
$('#simCopy').onclick=()=>{const r=simular();copy(`Simulación referencial de préstamo — Banco Ripley\nMonto: ${soles(r.P)}\nPlazo: ${r.n} meses\nTEA: ${pct(r.tea)}\nCuota mensual aprox.: ${soles(r.primera.toFixed(2))}\nTotal a pagar aprox.: ${soles(r.total.toFixed(2))}\nTCEA referencial: ${pct(r.tcea)}\n*Sujeto a evaluación. Las condiciones finales las indica el banco.`)};

/* ---------- enlaces ---------- */
function renderLinks(){
  const L=cfg.links||[];
  $('#linkList').innerHTML=L.length?L.map((l,i)=>`<div class="lk"><a href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.n||l.u)}<small>${esc(l.u.replace(/^https?:\/\//,''))}</small></a><button data-ld="${i}" aria-label="Quitar ${esc(l.n)}">×</button></div>`).join('')
    :'<p class="empty">Aún no tienes enlaces.</p>'}
async function saveLinks(links){const c={...cfg,links};cfg=c;render();try{await store.saveCfg(c)}catch(x){toast('No se pudo guardar')}}
$('#lSave').onclick=()=>{const n=$('#lNom').value.trim().slice(0,40);let u=$('#lUrl').value.trim();
  if(u&&!/^https?:\/\//i.test(u))u='https://'+u;
  try{const x=new URL(u);if(!/^https?:$/.test(x.protocol))throw 0}catch(e){toast('Escribe una dirección web válida');return}
  saveLinks([...(cfg.links||[]),{n:n||u,u}]);$('#lNom').value='';$('#lUrl').value='';$('#linkAdd').open=false;toast('Enlace guardado')};
$('#linkList').onclick=e=>{const b=e.target.closest('[data-ld]');if(!b)return;const i=+b.dataset.ld,l=(cfg.links||[])[i];if(!l)return;
  openDlg(`<h2>¿Quitar «${esc(l.n)}»?</h2><div class="row" style="margin-top:14px"><button class="ghost" data-close>Cancelar</button><button class="primary" id="okL" style="background:var(--bad)">Quitar</button></div>`);
  $('#okL').onclick=()=>{closeDlg();saveLinks(cfg.links.filter((_,k)=>k!==i))}};

/* ---------- navegación ---------- */
$('#copyDay').onclick=()=>copy(report('Reporte '+fmt(day)+' — Piso '+form.piso+' · Turno '+TURNO[form.turno],ofDay(day)));
$('#copyRange').onclick=()=>{const st=rangeStart();copy(report('Resumen '+({semana:'de la semana',mes:'del mes',todo:'total'})[range],ventas.filter(v=>v.fecha>=st&&v.fecha<=today())))};
$('#rRange').onclick=e=>{const b=e.target.closest('button');if(!b)return;range=b.dataset.v;renderRes()};
$('#qDni').addEventListener('input',e=>{query=e.target.value;renderRes()});
const HASH={hoy:'#hoy',pen:'#pendientes',cli:'#clientes',sim:'#simulador',res:'#mas',rep:'#reporte',ana:'#analisis',hor:'#horarios'};
function go(v){view=v;try{history.replaceState(null,'',HASH[v])}catch(e){}render();scrollTo(0,0)}
$$('nav button').forEach(b=>b.onclick=()=>go(b.dataset.view));
$('#tiles').addEventListener('click',e=>{if(e.target.closest('#pendTile'))go('pen')});
$('#tiles').addEventListener('keydown',e=>{if(e.target.closest('#pendTile')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();go('pen')}});
const fromHash=()=>{const h=location.hash;view=h==='#analisis'?'ana':h==='#horarios'?'hor':h==='#reporte'?'rep':h==='#resumen'||h==='#mas'?'res':h==='#simulador'?'sim':h==='#pendientes'?'pen':h==='#clientes'?'cli':'hoy'};
addEventListener('hashchange',()=>{fromHash();render()});
fromHash();resetInputs();render();renderSim();$('#login').hidden=leerLS('jg-ripley-modo','')==='local';init();
/* ---------- instalar como app ---------- */
let instEv=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;$('#instBar').hidden=false});
$('#instBtn').onclick=async()=>{if(instEv){instEv.prompt();try{await instEv.userChoice}catch(e){}instEv=null;$('#instBar').hidden=true}else openDlg('<h2>Instalar en iPhone</h2><p class="nota" style="font-size:15px">En Safari toca Compartir y luego «Agregar a pantalla de inicio».</p><button class="copy" data-close>Entendido</button>')};
if(/iphone|ipad/i.test(navigator.userAgent)&&!navigator.standalone&&!leerLS('jg-ripley-ios',false)){$('#instBar').hidden=false;$('#instTxt').textContent='Agrégala a tu pantalla de inicio';escribirLS('jg-ripley-ios',true)}
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(()=>{}));

}
