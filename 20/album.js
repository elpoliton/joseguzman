/* album.js — «Jose y Ange», el álbum de la pareja (politon.pe/joseguzman/20).
   Datos en Firestore (proyecto organizador-politon), visibles solo para los dos miembros:
     apps/pareja/usuarios/{uid}      → { pareja: <id> }  (a qué álbum pertenece cada cuenta)
     parejas/{id}                    → { miembros:[uid,uid], nombres:{uid:texto}, desde:'AAAA-MM-DD' }
     parejas/{id}/fotos/{f}          → ficha con miniatura; el archivo va en parejas/{id}/fotos/{f}/trozos/{n}
     parejas/{id}/cosas/{c}          → tipo: 'nota' | 'plan' | 'evento'
   Reglas: tools/pareja-firestore.rules */
(() => {
'use strict';
const DESDE = '2026-12-20', DIA = 'El día que dijiste que sí', TROZO = 900000, MAX = 20 * 1024 * 1024, PASO = 150;
const PRIMERAS = [
  {n:1, tipo:'foto',  mime:'image/jpeg', nombre:'nosotros.jpg', texto:'Tu sonrisa y la mía, esa noche', sticker:'heart'},
  {n:2, tipo:'foto',  mime:'image/jpeg', nombre:'mesa.jpg',     texto:'Nuestra mesa junto al mar',      sticker:'mono'},
  {n:3, tipo:'foto',  mime:'image/jpeg', nombre:'jugos.jpg',    texto:'Piña para ti, mango para mí',    sticker:'mango'},
  {n:4, tipo:'video', mime:'video/mp4',  nombre:'flores.mp4',   texto:'Tú con tus flores',              sticker:'flor'}
];
const STK = ['', 'heart', 'mono', 'mango', 'flor', 'star', 'manos'];
const STKN = {'':'Sin sticker', heart:'Corazón', mono:'Monito', mango:'Mango', flor:'Girasol', star:'Estrella', manos:'Manos con corazón'};

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stk = (n, cls = 'sticker') => STK.includes(n) && n ? `<svg viewBox="0 0 100 100" class="${cls}" aria-hidden="true"><use href="#${n}"/></svg>` : '';
const img = src => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(src || '') ? `<img src="${src}" alt="">` : '';
const guarda = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
const lee = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
const azar = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghijkmnopqrstuvwxyz234567'[b % 31]).join('');

/* ---------- Fechas (siempre AAAA-MM-DD en hora local) ---------- */
const p2 = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const fecha = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const valida = s => /^\d{4}-\d\d-\d\d$/.test(s || '');
const hoy = () => iso(new Date());
const larga = s => valida(s) ? fecha(s).toLocaleDateString('es-PE', {day:'numeric', month:'long', year:'numeric'}) : '';
const mesDe = s => fecha(s).toLocaleDateString('es-PE', {month:'long', year:'numeric'});
const mesCorto = s => fecha(s).toLocaleDateString('es-PE', {month:'short'}).replace('.', '');
const entre = (a, b) => Math.round((Date.UTC(...ymd(b)) - Date.UTC(...ymd(a))) / 864e5);
const ymd = s => { const [a, m, d] = s.split('-').map(Number); return [a, m - 1, d]; };
const enMes = (a, m, d) => iso(new Date(a, m, Math.min(d, new Date(a, m + 1, 0).getDate())));
const cuando = s => { const n = entre(hoy(), s); return n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : n > 0 ? `En ${n} días` : larga(s); };
/* Un color distinto para cada evento: el ángulo áureo separa los tonos y nunca se reutiliza un índice en uso. */
const color = i => `hsl(${Math.round((338 + i * 137.508) % 360)} 68% ${i % 2 ? 34 : 40}%)`;
const colorLibre = () => { const u = new Set(S.cosas.filter(c => c.tipo === 'evento').map(c => c.color)); let i = 0; while (u.has(i)) i++; return i; };

/* ---------- Estado ---------- */
const S = {u:null, F:null, id:'', p:null, fotos:[], dia:[], cosas:[], limite:PASO, filtro:'todo', actividad:'', mes:null, sel:hoy(), tab:'inicio'};
let cortes = [], corteFotos = null;
const ref = () => S.F.db.collection('parejas').doc(S.id);
const ahora = () => S.F.fb.firestore.FieldValue.serverTimestamp();
const nombre = uid => (S.p && S.p.nombres && S.p.nombres[uid]) || 'Tu pareja';
const desde = () => valida(S.p && S.p.desde) ? S.p.desde : DESDE;
const falla = e => {
  console.error(e);
  if (e && e.code === 'permission-denied') return 'Firebase no dio permiso para esto.';
  if (e && e.code === 'resource-exhausted') return 'Se llegó al límite gratuito de hoy en Firebase. Prueba mañana.';
  return Nube.mensajeError(e);
};
const avisa = (t, ms = 5000) => { const a = $('#aviso'); a.textContent = t; a.hidden = !t; clearTimeout(avisa.t); if (t && ms) avisa.t = setTimeout(() => { a.hidden = true; }, ms); };

/* ---------- Enlaces especiales: #abrir-<clave> (una sola vez) y #unir-<álbum> ---------- */
const leeHash = () => {
  const h = location.hash.slice(1); let m;
  if ((m = /^abrir-([\w-]{43})$/.exec(h))) guarda('ja-clave', m[1]);
  else if ((m = /^unir-([a-z2-7]{24})$/.exec(h))) guarda('ja-unir', m[1]);
  else if (h === '20') { history.replaceState(null, '', '#propuesta'); return; }
  else return;
  history.replaceState(null, '', location.pathname);
};
leeHash();

/* ---------- Entrada ---------- */
const puerta = html => { $('#app').hidden = true; $('#puerta').hidden = false; $('#puertaCuerpo').innerHTML = html; };
const pideGoogle = msg => {
  puerta(`<p>${lee('ja-unir') ? 'Te invitaron a este álbum. Entra con tu cuenta de Google para abrirlo.' : 'Nuestras fotos, notas, planes y fechas. Solo para nosotros dos.'}</p>
    <button class="btn" id="entrar">Entrar con Google</button><p id="msgE" role="status">${esc(msg || '')}</p>`);
  $('#entrar').onclick = async () => {
    $('#msgE').textContent = '';
    try { await Nube.entrar(); }
    catch (e) { $('#msgE').textContent = falla(e) + ' Si abriste el enlace desde WhatsApp o Instagram, ábrelo en Chrome o Safari.'; }
  };
};
const REGLAS = `match /parejas/{p} {
  allow get: if request.auth != null && request.auth.uid in resource.data.miembros;
  allow create: if request.auth != null && request.resource.data.miembros == [request.auth.uid];
  allow update: if request.auth != null && (
    (request.auth.uid in resource.data.miembros
      && request.resource.data.miembros == resource.data.miembros)
    ||
    (!(request.auth.uid in resource.data.miembros)
      && resource.data.miembros.size() == 1
      && request.resource.data.miembros == resource.data.miembros.concat([request.auth.uid])
      && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['miembros']))
  );
  match /{coleccion}/{resto=**} {
    allow read, write: if request.auth != null
      && request.auth.uid in get(/databases/$(database)/documents/parejas/$(p)).data.miembros;
  }
}`;
const pideReglas = () => {
  puerta(`<div class="pasos"><h3>Falta un permiso en Firebase</h3>
    <p>Se hace una sola vez y protege el álbum para que solo ustedes dos lo vean.</p>
    <ol><li>Abre las <a href="https://console.firebase.google.com/project/organizador-politon/firestore/rules" target="_blank" rel="noopener">reglas de Firestore</a>.</li>
    <li>Pega este bloque justo después de la línea <code>match /databases/{database}/documents {</code>, sin borrar lo demás.</li>
    <li>Pulsa «Publicar» y vuelve aquí.</li></ol>
    <pre id="reglas" tabindex="0"></pre>
    <div class="accs"><button class="sec" id="copia">Copiar bloque</button><button class="btn" id="otra">Ya lo publiqué</button></div></div>
    <button class="sec" id="fuera">Usar otra cuenta</button>`);
  $('#reglas').textContent = REGLAS;
  $('#copia').onclick = async e => { try { await navigator.clipboard.writeText(REGLAS); e.target.textContent = 'Copiado'; } catch (x) { getSelection().selectAllChildren($('#reglas')); } };
  $('#otra').onclick = () => entra(); $('#fuera').onclick = salir;
};
const salir = async () => {
  cierra();
  try { await Nube.salir(); if (S.F) { await S.F.db.terminate(); await S.F.db.clearPersistence(); } } catch (e) { console.warn(e); }
  location.replace(location.pathname);
};

const punteroRef = () => S.F.db.collection('apps').doc('pareja').collection('usuarios').doc(S.u.uid);
const miNombre = () => (S.u.displayName || '').split(' ')[0] || 'Yo';

async function entra() {
  puerta('<p>Abriendo el álbum…</p>');
  try {
    const unir = lee('ja-unir'), pt = await punteroRef().get(), mio = pt.exists ? pt.data().pareja : '';
    if (unir && unir !== mio) {
      try { await S.F.db.collection('parejas').doc(unir).update({miembros: S.F.fb.firestore.FieldValue.arrayUnion(S.u.uid)}); }
      catch (e) {
        if (e.code !== 'permission-denied' && e.code !== 'not-found') throw e;
        guarda('ja-unir', null);
        puerta(`<p>Esta invitación no se pudo usar. Puede que el álbum ya tenga a sus dos personas o que el enlace esté incompleto. Pide uno nuevo.</p><button class="btn" id="seguir">Continuar</button>`);
        $('#seguir').onclick = entra; return;
      }
      await punteroRef().set({pareja: unir});
      await S.F.db.collection('parejas').doc(unir).update({['nombres.' + S.u.uid]: miNombre()});
      S.id = unir;
    } else S.id = mio;
    guarda('ja-unir', null);
    if (!S.id) {
      if (!lee('ja-clave')) {
        puerta(`<p>Hola, ${esc(miNombre())}. Tu cuenta todavía no está en ningún álbum. Si te invitaron, abre el enlace de invitación que te enviaron.</p>
          <button class="btn" id="crear">Crear un álbum nuevo</button><button class="sec" id="fuera">Usar otra cuenta</button>`);
        $('#crear').onclick = () => crea().catch(errorEntrada); $('#fuera').onclick = salir; return;
      }
      await crea(); return;
    }
    abre();
  } catch (e) { errorEntrada(e); }
}
const errorEntrada = e => {
  if (e && e.code === 'permission-denied') return pideReglas();
  puerta(`<p>${esc(falla(e))}</p><button class="btn" id="otra">Reintentar</button>`); $('#otra').onclick = entra;
};
async function crea() {
  const id = azar(24);
  await S.F.db.collection('parejas').doc(id).set({miembros:[S.u.uid], nombres:{[S.u.uid]: miNombre()}, desde:DESDE, creado:ahora()});
  await punteroRef().set({pareja:id});
  S.id = id; abre();
}

const cierra = () => { cortes.forEach(f => f()); cortes = []; if (corteFotos) corteFotos(); corteFotos = null; };
const filas = q => q.docs.map(d => ({...d.data({serverTimestamps:'estimate'}), id:d.id}));
function abre() {
  cierra(); let primera = true;
  cortes.push(ref().onSnapshot(d => {
    if (!d.exists) return;
    S.p = d.data();
    if (primera) { primera = false; $('#puerta').hidden = true; $('#app').hidden = false; ruta(); primerasFotos(); } else pinta();
  }, errorEntrada));
  cortes.push(ref().collection('cosas').onSnapshot(q => { S.cosas = filas(q); pinta(); }, e => avisa(falla(e), 0)));
  cortes.push(ref().collection('fotos').where('actividad', '==', DIA).onSnapshot(q => { S.dia = filas(q).sort((a, b) => a.id < b.id ? -1 : 1); if (S.tab === 'propuesta') pinta(); }, e => avisa(falla(e), 0)));
  escuchaFotos();
}
function escuchaFotos() {
  if (corteFotos) corteFotos();
  corteFotos = ref().collection('fotos').orderBy('fecha', 'desc').limit(S.limite).onSnapshot(q => { S.fotos = filas(q); pinta(); }, e => avisa(falla(e), 0));
}

/* ---------- Archivos ---------- */
const carga = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error('Este formato de foto no se puede abrir aquí. Guárdala como JPG y vuelve a intentar.')); i.src = src; });
const reduce = (el, w, h, max, q) => {
  const k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(el, 0, 0, c.width, c.height);
  return q === undefined ? c : c.toDataURL('image/jpeg', q);
};
const cuadroVideo = url => new Promise(ok => {
  const v = document.createElement('video'); let fin = false;
  const sale = r => { if (!fin) { fin = true; v.removeAttribute('src'); v.load(); ok(r); } };
  v.muted = true; v.playsInline = true; v.preload = 'auto';
  v.onloadeddata = () => { v.currentTime = Math.min(1.5, (v.duration || 2) / 2); };
  v.onseeked = () => { try { sale(reduce(v, v.videoWidth, v.videoHeight, 420, .68)); } catch (e) { sale(''); } };
  v.onerror = () => sale(''); setTimeout(() => sale(''), 9000);
  v.src = url;
});
/* Prepara un archivo: las fotos se achican a 1600 px (y pierden la ubicación del celular). */
async function prepara(blob, nom) {
  const url = URL.createObjectURL(blob);
  try {
    if (/^image\//.test(blob.type) || /\.(jpe?g|png|webp|heic|heif)$/i.test(nom)) {
      const i = await carga(url), c = reduce(i, i.naturalWidth, i.naturalHeight, 1600);
      const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .84));
      return {tipo:'foto', mime:'image/jpeg', blob:b, mini:reduce(i, i.naturalWidth, i.naturalHeight, 420, .7)};
    }
    if (/^video\//.test(blob.type)) return {tipo:'video', mime:blob.type, blob, mini:await cuadroVideo(url)};
    return {tipo:'doc', mime:blob.type || 'application/octet-stream', blob, mini:''};
  } finally { URL.revokeObjectURL(url); }
}
async function sube(id, a, ficha, avance = () => {}) {
  if (a.blob.size > MAX) throw new Error(`«${ficha.nombre}» pesa ${Math.round(a.blob.size / 1048576)} MB y el máximo es 20 MB. Recórtalo o agrégalo como enlace.`);
  const b = new Uint8Array(await a.blob.arrayBuffer()), n = Math.ceil(b.length / TROZO), r = ref().collection('fotos').doc(id);
  for (let i = 0; i < n; i++) {
    await r.collection('trozos').doc(String(i)).set({d: S.F.fb.firestore.Blob.fromUint8Array(b.slice(i * TROZO, (i + 1) * TROZO))});
    avance((i + 1) / n);
  }
  await r.set({...ficha, tipo:a.tipo, mime:a.mime, mini:a.mini, trozos:n, bytes:b.length, de:S.u.uid, creado:ahora()});
}
const abiertos = new Map();
async function archivo(f) {
  if (abiertos.has(f.id)) return abiertos.get(f.id);
  const r = ref().collection('fotos').doc(f.id).collection('trozos');
  const ds = await Promise.all(Array.from({length:f.trozos}, (_, i) => r.doc(String(i)).get()));
  if (ds.some(d => !d.exists)) throw new Error('Este archivo está incompleto.');
  // Solo fotos, videos y PDF se abren en la página; lo demás se descarga.
  const seguro = /^(image\/jpeg|video\/[\w.+-]+|application\/pdf)$/.test(f.mime) ? f.mime : 'application/octet-stream';
  const u = URL.createObjectURL(new Blob(ds.map(d => d.data().d.toUint8Array()), {type:seguro}));
  abiertos.set(f.id, u); return u;
}
async function borraArchivo(f) {
  const r = ref().collection('fotos').doc(f.id);
  await r.delete();
  for (let i = 0; i < (f.trozos || 0); i++) await r.collection('trozos').doc(String(i)).delete();
  if (abiertos.has(f.id)) { URL.revokeObjectURL(abiertos.get(f.id)); abiertos.delete(f.id); }
}
/* Primera vez: pasa las fotos y el video del 20 de diciembre (cifrados en r/) al álbum. */
let pasando = false;
async function primerasFotos() {
  const k = lee('ja-clave'); if (!k || pasando) return; pasando = true;
  try {
    const raw = Uint8Array.from(atob(k.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    for (const x of PRIMERAS) {
      const id = 'dia-' + x.n;
      if ((await ref().collection('fotos').doc(id).get()).exists) continue;
      avisa(`Guardando las fotos y el video del 20 de diciembre: ${x.n} de ${PRIMERAS.length}…`, 0);
      const r = await fetch('r/' + x.n + '.bin'); if (!r.ok) throw new Error('No se encontró uno de los archivos.');
      const b = new Uint8Array(await r.arrayBuffer());
      const claro = await crypto.subtle.decrypt({name:'AES-GCM', iv:b.slice(0, 12)}, key, b.slice(12));
      await sube(id, await prepara(new Blob([claro], {type:x.mime}), x.nombre), {nombre:x.nombre, texto:x.texto, sticker:x.sticker, fecha:DESDE, actividad:DIA});
    }
    guarda('ja-clave', null); avisa('');
  } catch (e) { avisa('No se pudieron guardar todas las fotos del 20 de diciembre. Se intentará otra vez cuando vuelvas a entrar. ' + falla(e), 0); }
  pasando = false;
}

/* ---------- Pestañas ---------- */
const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const TABS = {
  inicio:['Inicio', ic('<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>')],
  album:['Álbum', ic('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="M4 17l5-4 3 2 4-4 5 5"/>')],
  notas:['Notas', ic('<path d="M5 4h14v10l-6 6H5z"/><path d="M19 14h-6v6M8.5 8.5h7M8.5 12h4"/>')],
  planes:['Planes', ic('<path d="M4 6.5l1.6 1.6L8.500 5M4 16.500l1.600 1.600L8.500 15M12 7h8M12 17h8"/>')],
  calendario:['Fechas', ic('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>')],
  propuesta:['Propuesta', ic('<path d="M12 20C5 14.500 3 11 4.500 7.800 6 5 10 5 12 8.500 14 5 18 5 19.500 7.800 21 11 19 14.500 12 20z"/>')]
};
$('#nav').innerHTML = Object.entries(TABS).map(([k, [t, i]]) => `<a href="#${k}" data-t="${k}">${i}${t}</a>`).join('');
const ruta = () => {
  const h = location.hash.slice(1); const antes = S.tab; S.tab = TABS[h] ? h : 'inicio';
  document.querySelectorAll('#nav a').forEach(a => a.dataset.t === S.tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  for (const k in TABS) $('#s-' + k).hidden = k !== S.tab;
  pinta(); if (antes !== S.tab) scrollTo(0, 0);
};
addEventListener('hashchange', () => { leeHash(); if (lee('ja-unir') && S.u) return entra(); if (S.id && !$('#app').hidden) { ruta(); primerasFotos(); } });
const pinta = () => { if (!S.p || $('#app').hidden) return; const ns = S.p.miembros.map(nombre); $('#marca').textContent = ns.length === 2 ? ns.join(' y ') : 'Jose y Ange'; PINTA[S.tab](); };

/* ---------- Piezas ---------- */
const polaroid = f => {
  const ext = (f.tipo === 'enlace' ? 'Enlace' : (f.nombre || '').split('.').pop().slice(0, 5).toUpperCase() || 'DOC');
  return `<button class="pol" data-ver="${esc(f.id)}"><span class="im">${img(f.mini) || `<span class="ext">${esc(f.tipo === 'video' ? '' : ext)}</span>`}${f.tipo === 'video' ? '<span class="play"></span>' : ''}</span>
    <span class="c">${esc(f.texto || (f.tipo === 'doc' ? f.nombre : '') || 'Sin título')}</span><small>${esc(larga(f.fecha))}</small>${stk(f.sticker, 'sticker stk')}</button>`;
};
const vacio = (s, t, b) => `<div class="vacio">${stk(s)}<p>${t}</p>${b || ''}</div>`;
/* Todo lo que cae en un rango de fechas */
function agenda(a, b) {
  const r = [];
  const suma = (f, x) => { if (f >= a && f <= b) r.push({...x, dia:f}); };
  for (const c of S.cosas) {
    if (c.tipo === 'plan' && valida(c.fecha)) suma(c.fecha, {k:'plan', id:c.id, t:c.titulo, d:c.estado === 'hecho' ? 'Plan cumplido' : 'Plan', col:'#2a7d38'});
    if (c.tipo === 'evento' && valida(c.fecha)) {
      const x = {k:'evento', id:c.id, t:c.titulo, h:c.hora || '', d:[c.hora, c.lugar].filter(Boolean).join(' · '), col:color(c.color || 0)};
      if (c.repite === 'anual') { const [, m, d] = ymd(c.fecha); for (let y = +a.slice(0, 4); y <= +b.slice(0, 4); y++) { const f = enMes(y, m, d); if (f >= c.fecha) suma(f, x); } }
      else suma(c.fecha, x);
    }
  }
  const [y0, m0, d0] = ymd(desde()), [ya, ma] = ymd(a), [yb, mb] = ymd(b);
  for (let m = ya * 12 + ma; m <= yb * 12 + mb; m++) {
    const n = m - (y0 * 12 + m0); if (n < 0) continue;
    suma(enMes(Math.floor(m / 12), m % 12, d0), {k:'mes', t:n === 0 ? 'El día que empezó todo' : n % 12 === 0 ? `${n / 12} ${n === 12 ? 'año' : 'años'} juntos` : `${n} ${n === 1 ? 'mes' : 'meses'} juntos`, d:'Aniversario', col:'#cf2b5c'});
  }
  return r.sort((p, q) => p.dia < q.dia ? -1 : p.dia > q.dia ? 1 : (p.h || '') < (q.h || '') ? -1 : 1);
}
const filaAgenda = e => `<${e.k === 'mes' ? 'div' : `button data-${e.k}="${esc(e.id)}"`} class="fila"><span class="f" style="background:${e.col}"><b>${+e.dia.slice(8)}</b>${esc(mesCorto(e.dia))}</span><span class="x"><b>${esc(e.t)}</b><small>${esc([cuando(e.dia), e.d].filter(Boolean).join(' · '))}</small></span></${e.k === 'mes' ? 'div' : 'button'}>`;
const notaHTML = n => {
  const q = Object.keys(n.quiere || {}).length, yo = n.quiere && n.quiere[S.u.uid];
  return `<article class="nota c${[0, 1, 2, 3].includes(n.papel) ? n.papel : 0}">${stk(n.sticker, 'sticker stk')}${n.fija ? '<span class="fija">Fijada</span>' : ''}<div class="tx">${esc(n.texto)}</div>
    <div class="pie"><span>${esc(nombre(n.de))}${n.creado && n.creado.toDate ? ', ' + esc(n.creado.toDate().toLocaleDateString('es-PE', {day:'numeric', month:'short'})) : ''}</span>
    <button data-corazon="${esc(n.id)}" aria-pressed="${!!yo}" aria-label="Me encanta"><svg viewBox="0 0 24 24" fill="${yo ? '#cf2b5c' : 'none'}" stroke="#cf2b5c" stroke-width="2"><path d="M12 20C5 14.500 3 11 4.500 7.800 6 5 10 5 12 8.500 14 5 18 5 19.500 7.800 21 11 19 14.500 12 20z"/></svg>${q || ''}</button>
    <button data-nota="${esc(n.id)}">Editar</button></div></article>`;
};
const notasOrden = () => S.cosas.filter(c => c.tipo === 'nota').sort((a, b) => (!!b.fija - !!a.fija) || ((b.creado?.seconds || 9e12) - (a.creado?.seconds || 9e12)));

/* ---------- Pantallas ---------- */
const PINTA = {
  inicio() {
    const n = entre(desde(), hoy()), prox = agenda(hoy(), iso(new Date(Date.now() + 370 * 864e5))).filter((e, i, l) => e.k !== 'mes' || l.findIndex(x => x.k === 'mes') === i).slice(0, 5), nota = notasOrden()[0];
    $('#s-inicio').innerHTML = `
      <div class="juntos"><div><span class="n">${Math.max(0, n)}</span><span class="t">${n === 1 ? 'día' : 'días'} juntos</span><p>Desde el ${esc(larga(desde()))}</p></div>
        <svg viewBox="0 0 320 220" role="img" aria-label="Dos monitos abrazando un mango"><use href="#pareja"/></svg></div>
      ${S.p.miembros.length < 2 ? `<div class="vacio" style="margin-top:18px"><p>Falta tu pareja en este álbum. Envíale la invitación para que entre con su cuenta de Google.</p><button class="btn" data-hacer="invitar">Invitar</button></div>` : ''}
      <div class="rapido"><button data-hacer="foto">${stk('mono')}Subir fotos</button><button data-hacer="nota">${stk('heart')}Dejar una nota</button><button data-hacer="plan">${stk('mango')}Anotar un plan</button><button data-hacer="evento">${stk('flor')}Guardar una fecha</button></div>
      <div class="dos"><div><div class="tit"><h2>Lo que viene</h2><a href="#calendario">Ver fechas</a></div>${prox.map(filaAgenda).join('')}</div>
        <div><div class="tit"><h2>Última nota</h2><a href="#notas">Ver notas</a></div>${nota ? notaHTML(nota) : vacio('heart', 'Aquí aparecerá la última nota que se dejen.')}</div></div>
      <div class="tit"><h2>Fotos recientes</h2><a href="#album">Ver álbum</a></div>
      ${S.fotos.length ? `<div class="fotos">${S.fotos.slice(0, 5).map(polaroid).join('')}</div>` : vacio('mono', 'Todavía no hay fotos.')}`;
  },
  album() {
    const T = {todo:'Todo', foto:'Fotos', video:'Videos', doc:'Documentos y enlaces'};
    const act = [...new Set(S.fotos.map(f => f.actividad).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
    if (!act.includes(S.actividad)) S.actividad = '';
    const v = S.fotos.filter(f => (S.filtro === 'todo' || f.tipo === S.filtro || (S.filtro === 'doc' && f.tipo === 'enlace')) && (!S.actividad || f.actividad === S.actividad));
    let h = '', m = '';
    for (const f of v) { const k = f.fecha.slice(0, 7); if (k !== m) { h += (m ? '</div>' : '') + `<h3 class="mes">${esc(mesDe(f.fecha).replace(/^./, c => c.toUpperCase()))}</h3><div class="fotos">`; m = k; } h += polaroid(f); }
    $('#s-album').innerHTML = `<div class="cab"><h2>Nuestro álbum</h2><div class="accs"><button class="sec" data-hacer="enlace">Agregar enlace</button><button class="btn" data-hacer="foto">Subir archivos</button></div></div>
      <div class="chips" role="group" aria-label="Filtrar por tipo">${Object.entries(T).map(([k, t]) => `<button data-filtro="${k}" aria-pressed="${S.filtro === k}">${t}</button>`).join('')}</div>
      ${act.length ? `<div class="chips" role="group" aria-label="Filtrar por actividad">${act.map(a => `<button data-act="${esc(a)}" aria-pressed="${S.actividad === a}">${esc(a)}</button>`).join('')}</div>` : ''}
      ${v.length ? h + '</div>' : vacio('mono', S.fotos.length ? 'No hay nada con este filtro.' : 'Suban su primera foto, video o documento.')}
      ${S.fotos.length >= S.limite ? '<p style="text-align:center;margin-top:26px"><button class="sec" data-hacer="mas">Ver más antiguos</button></p>' : ''}`;
  },
  notas() {
    const v = notasOrden();
    $('#s-notas').innerHTML = `<div class="cab"><h2>Notas</h2><button class="btn" data-hacer="nota">Nueva nota</button></div>${v.length ? `<div class="notas">${v.map(notaHTML).join('')}</div>` : vacio('heart', 'Déjense mensajes, recordatorios o algo bonito.')}`;
  },
  planes() {
    const P = S.cosas.filter(c => c.tipo === 'plan'), E = {idea:'Ideas', marcha:'En marcha', hecho:'Cumplidos'};
    const orden = (a, b) => (a.fecha || '9999') < (b.fecha || '9999') ? -1 : 1;
    $('#s-planes').innerHTML = `<div class="cab"><h2>Planes</h2><button class="btn" data-hacer="plan">Nuevo plan</button></div>
      ${P.length ? `<div class="cols">${Object.entries(E).map(([k, t]) => { const v = P.filter(p => (E[p.estado] ? p.estado : 'idea') === k).sort(orden); return `<div><h3>${t} <i>${v.length}</i></h3>${v.map(p => `<div class="fila plan${k === 'hecho' ? ' ok' : ''}"><button class="marca-ok" data-ok="${esc(p.id)}" aria-pressed="${k === 'hecho'}" aria-label="Cumplido: ${esc(p.titulo)}"></button><button class="x" data-plan="${esc(p.id)}"><b>${esc(p.titulo)}</b>${p.detalle || p.fecha ? `<small>${esc([larga(p.fecha), p.detalle].filter(Boolean).join(' · ').slice(0, 140))}</small>` : ''}</button>${stk(p.sticker, 'sticker mini')}</div>`).join('') || '<p class="nota-p" style="padding:14px 0">Nada por aquí.</p>'}</div>`; }).join('')}</div>` : vacio('mango', 'Un viaje, un voluntariado juntos, una receta con mango: anótenlo aquí.')}`;
    document.querySelectorAll('.plan .mini').forEach(s => { s.style.cssText = 'width:34px;flex:none'; });
  },
  calendario() {
    if (!S.mes) S.mes = hoy().slice(0, 7);
    const [y, m] = S.mes.split('-').map(Number), n = new Date(y, m, 0).getDate(), hueco = (new Date(y, m - 1, 1).getDay() + 6) % 7;
    const ev = agenda(S.mes + '-01', S.mes + '-' + p2(n)), fo = new Set(S.fotos.map(f => f.fecha));
    let g = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'].map(d => `<div class="ds">${d}</div>`).join('') + '<div></div>'.repeat(hueco);
    for (let i = 1; i <= n; i++) {
      const f = S.mes + '-' + p2(i), e = ev.filter(x => x.dia === f);
      g += `<button class="dia${f === hoy() ? ' hoy' : ''}" data-dia="${f}" aria-pressed="${S.sel === f}" aria-label="${esc(larga(f))}${e.length ? ', ' + esc(e.map(x => x.t).join(', ')) : ''}${fo.has(f) ? ', con fotos' : ''}"><span class="num">${i}</span><span class="ps">${e.slice(0, 5).map(x => x.k === 'mes' ? '<svg viewBox="0 0 100 100"><use href="#heart"/></svg>' : `<i style="background:${x.col}"></i>`).join('')}${fo.has(f) ? '<svg viewBox="0 0 100 100"><use href="#mono"/></svg>' : ''}</span></button>`;
    }
    const d = agenda(S.sel, S.sel), fs = S.fotos.filter(f => f.fecha === S.sel);
    $('#s-calendario').innerHTML = `<div class="cab"><h2>Fechas</h2><button class="btn" data-hacer="evento">Nueva fecha</button></div>
      <div class="cal"><div><div class="mesnav"><button class="icono" data-mes="-1" aria-label="Mes anterior">${ic('<path d="M15 5l-7 7 7 7"/>')}</button><h3>${esc(mesDe(S.mes + '-01'))}</h3><button class="icono" data-mes="1" aria-label="Mes siguiente">${ic('<path d="M9 5l7 7-7 7"/>')}</button></div><div class="grilla">${g}</div></div>
      <div><h3 style="margin-bottom:6px">${esc(larga(S.sel))}</h3>${d.map(filaAgenda).join('')}${fs.length ? `<div class="fotos" style="margin-top:18px">${fs.map(polaroid).join('')}</div>` : ''}${!d.length && !fs.length ? '<p class="nota-p" style="padding:10px 0">Este día está libre.</p>' : ''}
      <p style="margin-top:16px"><button class="sec" data-hacer="evento">Agregar en este día</button></p></div></div>`;
  },
  propuesta() {
    $('#s-propuesta').innerHTML = `<div class="prop"><svg viewBox="0 0 200 200" class="sticker" aria-hidden="true"><use href="#heart" width="200" height="200"/></svg><div><h2>La página con la que te lo pedí</h2><p>Está tal como la viste: la carta, los monitos, los vales, el juego de mangos y la pregunta.</p><a class="btn" href="propuesta/">Volver a verla</a></div></div>
      <div class="tit"><h2>${DIA}</h2></div>${S.dia.length ? `<div class="fotos">${S.dia.map(polaroid).join('')}</div>` : vacio('heart', 'Las fotos de ese día aparecerán aquí.')}`;
  }
};

/* ---------- Formularios ---------- */
const dlg = $('#dlg'), visor = $('#visor');
const campoStk = v => `<div class="campo" role="group" aria-label="Sticker">Sticker<div class="ops">${STK.map(s => `<label title="${STKN[s]}"><input type="radio" name="sticker" value="${s}" aria-label="${STKN[s]}"${(v || '') === s ? ' checked' : ''}>${stk(s) || 'No'}</label>`).join('')}</div></div>`;
const campoAct = v => `<label>Actividad<input name="actividad" maxlength="80" list="acts" value="${esc(v)}" placeholder="Paseo, voluntariado, cumpleaños…"><datalist id="acts">${[...new Set(S.fotos.map(f => f.actividad).filter(Boolean))].map(a => `<option value="${esc(a)}">`).join('')}</datalist></label>`;
function form(titulo, cuerpo, guardar, {borrar, boton = 'Guardar'} = {}) {
  dlg.innerHTML = `<form class="form" method="dialog"><h2>${titulo}</h2>${cuerpo}<p class="err" role="alert" hidden></p>
    <div class="accs">${borrar ? '<button type="button" class="borrar">Borrar</button>' : '<span style="margin-right:auto"></span>'}<button type="button" class="sec cancelar">Cancelar</button><button class="btn">${boton}</button></div></form>`;
  const f = dlg.querySelector('form'), er = f.querySelector('.err'), bt = f.querySelector('.btn');
  const corre = async fn => { bt.disabled = true; er.hidden = true; try { if (!navigator.onLine) throw new Error('No hay internet. Inténtalo cuando vuelva la conexión.'); await fn(); dlg.close(); } catch (e) { er.textContent = e.code ? falla(e) : e.message; er.hidden = false; } bt.disabled = false; };
  f.onsubmit = e => { e.preventDefault(); const d = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])); corre(() => guardar(d, f)); };
  f.querySelector('.cancelar').onclick = () => dlg.close();
  if (borrar) { let seguro = false; f.querySelector('.borrar').onclick = e => { if (!seguro) { seguro = true; e.target.textContent = 'Sí, borrar para siempre'; return; } corre(borrar); }; }
  if (!dlg.open) dlg.showModal();
}
const cosa = id => S.cosas.find(c => c.id === id);
const guardaCosa = (id, d) => id ? ref().collection('cosas').doc(id).update({...d, cambio:ahora()}) : ref().collection('cosas').add({...d, de:S.u.uid, creado:ahora()});
const borraCosa = c => c && (() => ref().collection('cosas').doc(c.id).delete());

const HACER = {
  foto() {
    form('Subir al álbum', `<label>Fotos, videos o documentos<input type="file" name="fs" multiple required></label>
      <p class="nota-p">Hasta 20 MB por archivo. Las fotos se guardan livianas y sin la ubicación del celular.</p>
      <label>Título o recuerdo<input name="texto" maxlength="160"></label>
      <div class="par"><label>Fecha<input type="date" name="fecha" required value="${S.tab === 'calendario' ? S.sel : hoy()}"></label>${campoAct(S.actividad)}</div>${campoStk('')}
      <div class="prog" hidden><i></i></div><p class="nota-p" id="pt" role="status"></p>`,
    async (d, f) => {
      const fs = [...f.elements.fs.files], pr = f.querySelector('.prog'); pr.hidden = false;
      for (let i = 0; i < fs.length; i++) {
        if (fs[i].subido) continue;
        f.querySelector('#pt').textContent = `Subiendo ${i + 1} de ${fs.length}…`;
        await sube(azar(20), await prepara(fs[i], fs[i].name), {nombre:fs[i].name.slice(0, 120), texto:d.texto, fecha:d.fecha, actividad:d.actividad, sticker:d.sticker}, k => { pr.firstChild.style.width = ((i + k) / fs.length * 100) + '%'; });
        fs[i].subido = true; // si otro falla, al reintentar no se repite este
      }
    }, {boton:'Subir'});
    dlg.querySelector('[name=fs]').onchange = e => { const f = e.target.files[0]; if (f && f.lastModified && S.tab !== 'calendario') dlg.querySelector('[name=fecha]').value = iso(new Date(f.lastModified)); };
  },
  enlace() {
    form('Agregar enlace', `<p class="nota-p">Para videos largos, carpetas de Drive, canciones o reservas.</p><label>Enlace<input type="url" name="url" required placeholder="https://"></label><label>Título<input name="texto" maxlength="160" required></label>
      <div class="par"><label>Fecha<input type="date" name="fecha" required value="${hoy()}"></label>${campoAct(S.actividad)}</div>${campoStk('')}`,
    d => { if (!/^https?:\/\//i.test(d.url)) throw new Error('El enlace debe empezar con https://'); return ref().collection('fotos').add({...d, tipo:'enlace', nombre:'', mini:'', trozos:0, de:S.u.uid, creado:ahora()}); });
  },
  nota(id) {
    const c = cosa(id);
    form(c ? 'Editar nota' : 'Nueva nota', `<label>Mensaje<textarea name="texto" required maxlength="3000">${esc(c?.texto)}</textarea></label>
      <div class="campo" role="group" aria-label="Color del papel">Papel<div class="ops">${['Mango', 'Rosa', 'Verde', 'Celeste'].map((t, i) => `<label class="c${i}" title="${t}"><input type="radio" name="papel" value="${i}" aria-label="${t}"${(c?.papel || 0) === i ? ' checked' : ''}></label>`).join('')}</div></div>${campoStk(c?.sticker)}
      <label class="chk"><input type="checkbox" name="fija"${c?.fija ? ' checked' : ''}>Fijar arriba</label>`,
    d => guardaCosa(id, {tipo:'nota', texto:d.texto, papel:+d.papel, sticker:d.sticker, fija:!!d.fija}), {borrar:borraCosa(c)});
  },
  plan(id) {
    const c = cosa(id), e = c?.estado || 'idea';
    form(c ? 'Editar plan' : 'Nuevo plan', `<label>¿Qué quieren hacer?<input name="titulo" required maxlength="140" value="${esc(c?.titulo)}"></label><label>Detalles<textarea name="detalle" maxlength="3000">${esc(c?.detalle)}</textarea></label>
      <div class="par"><label>Estado<select name="estado">${[['idea', 'Idea'], ['marcha', 'En marcha'], ['hecho', 'Cumplido']].map(([k, t]) => `<option value="${k}"${e === k ? ' selected' : ''}>${t}</option>`).join('')}</select></label><label>Fecha (opcional)<input type="date" name="fecha" value="${esc(c?.fecha)}"></label></div>${campoStk(c?.sticker)}`,
    d => guardaCosa(id, {tipo:'plan', titulo:d.titulo, detalle:d.detalle, estado:d.estado, fecha:d.fecha, sticker:d.sticker}), {borrar:borraCosa(c)});
  },
  evento(id) {
    const c = cosa(id);
    form(c ? 'Editar fecha' : 'Nueva fecha', `<label>¿Qué hay ese día?<input name="titulo" required maxlength="140" value="${esc(c?.titulo)}"></label>
      <div class="par"><label>Fecha<input type="date" name="fecha" required value="${esc(c?.fecha || (S.tab === 'calendario' ? S.sel : hoy()))}"></label><label>Hora (opcional)<input type="time" name="hora" value="${esc(c?.hora)}"></label></div>
      <label>Lugar (opcional)<input name="lugar" maxlength="140" value="${esc(c?.lugar)}"></label>
      <label class="chk"><input type="checkbox" name="anual"${c?.repite === 'anual' ? ' checked' : ''}>Se repite cada año</label>
      ${c ? `<p><a href="${esc(google(c))}" target="_blank" rel="noopener">Agregar a Google Calendar</a></p>` : ''}`,
    async d => { await guardaCosa(id, {tipo:'evento', titulo:d.titulo, fecha:d.fecha, hora:d.hora, lugar:d.lugar, repite:d.anual ? 'anual' : '', color:c ? (c.color || 0) : colorLibre()}); S.sel = d.fecha; S.mes = d.fecha.slice(0, 7); pinta(); }, {borrar:borraCosa(c)});
  },
  mas() { S.limite += PASO; escuchaFotos(); },
  async invitar() {
    const u = location.origin + location.pathname + '#unir-' + S.id;
    dlg.innerHTML = `<div class="form"><h2>Invitar a tu pareja</h2><p>Envíale este enlace. Al abrirlo entra con su cuenta de Google y ya verá todo. Solo sirve para una persona; después deja de funcionar.</p>
      <label>Enlace de invitación<input readonly value="${esc(u)}"></label><p class="nota-p">No lo publiques: quien lo use primero ocupará ese lugar.</p>
      <div class="accs"><button class="sec" id="cp">Copiar</button><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Nuestro álbum: ' + u)}">Enviar por WhatsApp</a><button class="sec" id="cx">Cerrar</button></div></div>`;
    dlg.querySelector('#cp').onclick = async e => { try { await navigator.clipboard.writeText(u); e.target.textContent = 'Copiado'; } catch (x) { dlg.querySelector('input').select(); } };
    dlg.querySelector('#cx').onclick = () => dlg.close();
    if (!dlg.open) dlg.showModal();
  }
};
const google = c => {
  const d = c.fecha.replace(/-/g, ''), sig = iso(new Date(fecha(c.fecha).getTime() + 26 * 36e5)).replace(/-/g, '');
  let f = d + '/' + sig;
  if (c.hora) { const ini = fecha(c.fecha); const [h, m] = c.hora.split(':').map(Number); ini.setHours(h, m); const fin = new Date(ini.getTime() + 36e5), z = x => iso(x).replace(/-/g, '') + 'T' + p2(x.getHours()) + p2(x.getMinutes()) + '00'; f = z(ini) + '/' + z(fin); }
  return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({action:'TEMPLATE', text:c.titulo, dates:f, ctz:'America/Lima', location:c.lugar || '', ...(c.repite === 'anual' ? {recur:'RRULE:FREQ=YEARLY'} : {})});
};
$('#btnAjustes').onclick = () => {
  const m = S.p.miembros;
  form('Ajustes', m.map(u => `<label>Nombre de ${u === S.u.uid ? 'esta cuenta' : 'tu pareja'}<input name="n_${esc(u)}" required maxlength="30" value="${esc(nombre(u))}"></label>`).join('') +
    `<label>Juntos desde<input type="date" name="desde" required value="${esc(desde())}"></label>
     <p class="nota-p">Entraste como ${esc(S.u.email)}.</p><div class="accs">${m.length < 2 ? '<button type="button" class="sec" data-hacer="invitar">Invitar a tu pareja</button>' : ''}<button type="button" class="sec" id="sal">Cerrar sesión</button></div>`,
  d => ref().update({desde:d.desde, nombres:Object.fromEntries(m.map(u => [u, d['n_' + u]]))}));
  dlg.querySelector('#sal').onclick = salir;
};

/* ---------- Visor ---------- */
let turno = 0;
const lista = () => S.tab === 'propuesta' ? S.dia : S.tab === 'calendario' ? S.fotos.filter(f => f.fecha === S.sel) : S.tab === 'inicio' ? S.fotos.slice(0, 5) : S.fotos.filter(f => (S.filtro === 'todo' || f.tipo === S.filtro || (S.filtro === 'doc' && f.tipo === 'enlace')) && (!S.actividad || f.actividad === S.actividad));
async function ver(id) {
  const l = lista(), i = l.findIndex(f => f.id === id), f = l[i]; if (!f) return;
  const t = ++turno;
  visor.innerHTML = `<div class="vis"><div class="marco">${f.tipo === 'enlace' ? `<p style="padding:30px;overflow-wrap:anywhere"><a href="${/^https?:\/\//i.test(f.url) ? esc(f.url) : '#'}" target="_blank" rel="noopener noreferrer">${esc(f.url)}</a></p>` : img(f.mini).replace('<img', '<img class="previa"') || '<p>Abriendo…</p>'}</div>
    <div class="info"><div class="c">${esc(f.texto || f.nombre)}</div><p>${esc([larga(f.fecha), f.actividad, 'lo subió ' + nombre(f.de)].filter(Boolean).join(' · '))}</p>
    <div class="accs">${l.length > 1 ? `<button class="sec" data-ir="${esc(l[(i - 1 + l.length) % l.length].id)}">Anterior</button><button class="sec" data-ir="${esc(l[(i + 1) % l.length].id)}">Siguiente</button>` : ''}<button class="sec" id="ed">Editar</button><span id="dl" hidden></span><button class="sec" id="cv">Cerrar</button></div></div></div>`;
  visor.querySelector('#cv').onclick = () => visor.close();
  visor.querySelector('#ed').onclick = () => { visor.close(); editaFoto(f); };
  if (!visor.open) visor.showModal();
  if (f.tipo === 'enlace') return;
  const marco = visor.querySelector('.marco');
  try {
    const u = await archivo(f); if (t !== turno) return;
    if (f.tipo === 'foto') marco.innerHTML = `<img src="${u}" alt="${esc(f.texto || 'Foto')}">`;
    else if (f.tipo === 'video') marco.innerHTML = `<video src="${u}" controls playsinline autoplay></video>`;
    else marco.innerHTML = f.mime === 'application/pdf' ? `<p style="padding:30px"><a href="${u}" target="_blank">Abrir el PDF</a></p>` : `<p style="padding:30px">Descárgalo para abrirlo.</p>`;
    visor.querySelector('#dl').outerHTML = `<a class="sec" download="${esc(f.nombre || 'recuerdo')}" href="${u}">Descargar</a>`;
  } catch (e) { if (t === turno) marco.innerHTML = `<p style="padding:30px">${esc(e.code ? falla(e) : e.message)}</p>`; }
}
visor.addEventListener('close', () => { turno++; visor.innerHTML = ''; });
visor.addEventListener('keydown', e => { const b = visor.querySelectorAll('[data-ir]'); if (b.length && e.target.tagName !== 'VIDEO') { if (e.key === 'ArrowLeft') ver(b[0].dataset.ir); if (e.key === 'ArrowRight') ver(b[1].dataset.ir); } });
const editaFoto = f => form('Editar recuerdo', `<label>Título o recuerdo<input name="texto" maxlength="160" value="${esc(f.texto)}"></label>
  <div class="par"><label>Fecha<input type="date" name="fecha" required value="${esc(f.fecha)}"></label>${campoAct(f.actividad || '')}</div>${campoStk(f.sticker)}`,
  d => ref().collection('fotos').doc(f.id).update({...d, cambio:ahora()}), {borrar:() => borraArchivo(f)});

/* ---------- Clics ---------- */
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || !S.p) return; const d = b.dataset;
  try {
    if (d.hacer) HACER[d.hacer]();
    else if (d.ver) ver(d.ver);
    else if (d.ir) ver(d.ir);
    else if (d.nota) HACER.nota(d.nota);
    else if (d.plan) HACER.plan(d.plan);
    else if (d.evento) HACER.evento(d.evento);
    else if (d.filtro) { S.filtro = d.filtro; pinta(); }
    else if (d.act) { S.actividad = S.actividad === d.act ? '' : d.act; pinta(); }
    else if (d.dia) { S.sel = d.dia; pinta(); $(`[data-dia="${d.dia}"]`).focus({preventScroll:true}); }
    else if (d.mes) { const [y, m] = S.mes.split('-').map(Number); S.mes = iso(new Date(y, m - 1 + +d.mes, 1)).slice(0, 7); pinta(); $(`[data-mes="${d.mes}"]`).focus({preventScroll:true}); }
    else if (d.ok) { const c = cosa(d.ok); await guardaCosa(d.ok, {estado:c.estado === 'hecho' ? 'idea' : 'hecho'}); }
    else if (d.corazon) { const c = cosa(d.corazon), q = {...(c.quiere || {})}; q[S.u.uid] ? delete q[S.u.uid] : q[S.u.uid] = true; await ref().collection('cosas').doc(c.id).update({quiere:q}); }
  } catch (x) { avisa(falla(x)); }
});
[dlg, visor].forEach(x => x.addEventListener('click', e => { if (e.target === x && x === visor) x.close(); }));
addEventListener('offline', () => avisa('Sin internet. Se ve lo último guardado en este equipo.', 0));
addEventListener('online', () => avisa(''));
addEventListener('visibilitychange', () => { if (!document.hidden) pintaSiCambioDia(); });
let diaVisto = hoy();
const pintaSiCambioDia = () => { if (diaVisto !== hoy()) { diaVisto = hoy(); pinta(); } };

/* ---------- Arranque ---------- */
Nube.cargar().then(async F => {
  S.F = F;
  try { await F.db.enablePersistence({synchronizeTabs:true}); } catch (e) { console.warn('Sin copia local', e.code); }
  await Nube.alCambiarUsuario(u => { S.u = u; if (u) entra(); else { cierra(); S.p = null; S.id = ''; pideGoogle(); } });
}).catch(e => { puerta(`<p>No se pudo conectar. Revisa tu internet e inténtalo otra vez.</p><button class="btn" id="otra">Reintentar</button>`); $('#otra').onclick = () => location.reload(); console.error(e); });
})();
