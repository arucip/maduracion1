'use strict';

// ---- Datos: [pauta, percentilo 90° en meses] por grupo, según la planilla ----
const GRUPOS = [
  {t: 'Recién nacido a 2 años', p: [
    ['Sonrisa social', 2], ['Sostiene la cabeza', 2.5], ['Moro completo simétrico', 3],
    ['Junta manos', 5], ['Sentado sin sostén', 8], ['Juega a las escondidas', 8.5],
    ['Se resiste a que le quiten un juguete', 8.5], ['Prehensión pinza cubital', 7],
    ['Silabeo ma-ma-ma-pa-pa- no específico', 10], ['Entiende el no', 10],
    ['Se para solo', 11.5], ['Prehensión pinza radial', 12], ['Camina solo', 15],
    ['Come solo', 17], ['Imita en tareas del hogar', 19], ['Mamá – papá específico', 20],
    ['Patea pelota', 21], ['Palabra frase', 23]]},
  {t: '2,0 a 2,99 años', p: [
    ['Señala dos figuras', 27], ['Lanza pelota al examinador', 29],
    ['Controla el esfínter diurno', 33], ['Se quita ropa o zapatos', 34]]},
  {t: '3,0 a 3,99 años', p: [
    ['Dice frase completa', 38], ['Dice su nombre completo', 44],
    ['Se para en un pie 5 segundos', 46], ['Aparea colores', 46]]},
  {t: '4,0 a 4,99 años', p: [
    ['Cumple dos indicaciones consecutivas', 56], ['Salta en un pie', 57],
    ['Reconoce tres colores', 57], ['Dibuja persona 3 partes', 58]]},
  {t: '5,0 a 5,99 años', p: [
    ['Camina talón punta', 62], ['Sabe por qué es de día o de noche', 66],
    ['Dibuja persona 6 partes', 69], ['Retrocede talón punta', 72]]},
  {t: '6 a 12 años', p: [
    ['Sabe su propio cumpleaños o domicilio', 72], ['Hace sumas simples', 72],
    ['Utiliza sustantivos irregulares correctamente', 72], ['Capaz de saltar', 72],
    ['Copia un triángulo', 72], ['Colorea dentro de las líneas en un libro para colorear', 72],
    ['Lee 4 o más palabras', 84], ['Entiende el humor y bromas comunes', 84],
    ['Capaz de repetir una secuencia física de movimientos', 84],
    ['Muestra buen control y agarre de lápiz, peine', 84],
    ['Capaz de usar un cuchillo para extender y cortar', 84],
    ['Puede articular cosas que aún no han sucedido', 90],
    ['Tiene amistades basadas en intereses comunes', 96],
    ['Capaz de usar herramientas / utensilios domésticos comunes', 96],
    ['Capaz de participar en saltos y movimientos rítmicos', 96],
    ['Las preocupaciones se centran en la escuela, la salud y el daño personal', 108],
    ['Aprecia múltiples significados de palabras, juegos de palabras, metáforas', 108],
    ['Es capaz de dar instrucciones', 132],
    ['Se concentra en los juegos orientados a las reglas y competencias', 132],
    ['Las preocupaciones se centran en amigos y la aceptación del grupo', 132],
    ['Capaz de lavar y secar el cabello', 132],
    ['Prefiere las amistades del mismo sexo', 144],
    ['Perfecciona la coordinación perceptivo-motora', 144]]},
  {t: '13 a 16 años', p: [
    ['Puede articular una secuencia lógica de eventos abstractos (discusiones más efectivas)', 156],
    ['Entiende la ironía y el sarcasmo', 168],
    ['Prefiere a los amigos por sobre los miembros de la familia', 180],
    ['Estructuras gramaticales refinadas, como la voz pasiva', 180],
    ['Es capaz de usar el razonamiento deductivo en la resolución de problemas', 192],
    ['Utiliza la abstracción como método de comunicación y razonamiento lógico', 192]]}
];

const PAUTAS = [];
GRUPOS.forEach((g, gi) => g.p.forEach(([n, m], i) => PAUTAS.push({id: gi + '-' + i, g: gi, n, m})));

// ---- Estado (solo en memoria) ----
const S = {modo: 'fn', fn: '', anios: '', meses: '', eg: '', perdio: '', ans: {}, cls: '', obs: ''};
let EDAD = null;
const $ = id => document.getElementById(id);

// ---- Utilidades ----
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const fmtN = n => (Math.round(n * 10) / 10).toString().replace('.', ',');

function fmtEdad(m) {
  if (m < 24) {
    if (Math.abs(m - 12) < 0.05) return '1 año';
    if (Math.abs(m - 1) < 0.05) return '1 mes';
    return fmtN(m) + ' meses';
  }
  let y = Math.floor(m / 12), r = Math.round(m - y * 12);
  if (r === 12) { y++; r = 0; }
  return y + (y === 1 ? ' año' : ' años') + (r ? ' y ' + r + (r === 1 ? ' mes' : ' meses') : '');
}

function calcEdad() {
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  let m;
  if (S.modo === 'fn') {
    if (!S.fn) return null;
    const d = new Date(S.fn + 'T00:00:00');
    if (isNaN(d)) return null;
    if (d > hoy) return {err: 'La fecha de nacimiento es posterior a hoy.'};
    m = (hoy - d) / 864e5 / 30.4375;
  } else {
    if (S.anios === '' && S.meses === '') return null;
    m = (+S.anios || 0) * 12 + (+S.meses || 0);
  }
  if (m > 18 * 12 + 11) return {err: 'La edad supera el rango de la herramienta (hasta 18 años).'};
  const eg = +S.eg;
  let corr = null;
  if (m < 24 && eg >= 22 && eg < 37) corr = Math.max(0, m - (40 - eg) * 7 / 30.4375);
  return {cron: m, corr, uso: corr !== null ? corr : m};
}

// ---- Render ----
function renderEdad() {
  EDAD = calcEdad();
  const info = $('edad-info');
  info.classList.remove('err');
  $('msg-corr').classList.toggle('on', !!(EDAD && !EDAD.err && EDAD.cron < 24));
  if (!EDAD) { info.textContent = ''; }
  else if (EDAD.err) { info.textContent = EDAD.err; info.classList.add('err'); }
  else {
    let t = 'Edad: ' + fmtEdad(EDAD.cron);
    if (EDAD.corr !== null) t += ' · Edad corregida: ' + fmtEdad(EDAD.corr) + ' (se usa esta)';
    else if (EDAD.cron < 24) t += ' · Si fue prematuro, ingresá la edad gestacional para corregir.';
    info.textContent = t;
  }
  renderLista();
}

// Segmento = el que termina en la edad ingresada: 2 a → RN-2 a; 3 a → 2,0-2,99; 6 a → 5,0-5,99; 13 a → 6-12; 14 a → 13-16
const LIM = [24, 36, 48, 60, 72, 156];
function segmento(m) { let i = 0; while (i < LIM.length && m > LIM[i] + 0.001) i++; return i; }
const esperable = p => EDAD && !EDAD.err && p.m <= EDAD.uso + 0.001;

function pautasAplicables() {
  if (!EDAD || EDAD.err) return {seg: -1, act: [], prev: [], fallback: false};
  let seg = segmento(EDAD.uso);
  let act = PAUTAS.filter(p => p.g === seg && esperable(p));
  let fallback = false;
  // Sin pautas para la edad específica: se muestra la categoría inmediata anterior
  if (!act.length && seg > 0) { seg--; act = PAUTAS.filter(p => p.g === seg); fallback = true; }
  return {seg, act, prev: PAUTAS.filter(p => p.g < seg), fallback};
}

function itemHtml(p) {
  const a = S.ans[p.id] || {};
  const esp = esperable(p);
  const cls = (a.ok === 'no' && esp ? ' bandera' : a.ok === 'si' ? ' ok' : '') + (esp ? '' : ' fut');
  return '<div class="pauta' + cls + '" data-id="' + p.id + '" data-esp="' + (esp ? 1 : 0) + '">' +
    '<div class="pn">' + esc(p.n) + '<span class="p90">p90°: ' + fmtEdad(p.m) + (esp ? '' : ' · aún no esperable a esta edad') + '</span></div>' +
    '<fieldset class="resp"><legend class="q">¿Cumplió a edad menor que el p90°?</legend>' +
    '<label class="op si"><input type="radio" name="ok-' + p.id + '" value="si"' + (a.ok === 'si' ? ' checked' : '') + '><span>✓ Sí</span></label>' +
    '<label class="op no"><input type="radio" name="ok-' + p.id + '" value="no"' + (a.ok === 'no' ? ' checked' : '') + '><span>✕ No</span></label></fieldset>' +
    '<label class="ed">¿A qué edad cumplió? <input type="text" data-f="edad" placeholder="ej. 14 meses" value="' + esc(a.edad || '') + '"></label>' +
    '<div class="alerta">Alerta ⚠️: no adquirió la pauta para la edad p90°</div></div>';
}

const prevAbierto = {};

function renderLista() {
  const ok = EDAD && !EDAD.err;
  $('vacio').hidden = !!ok;
  $('contenido').hidden = !ok;
  if (!ok) return;
  const {seg, act, fallback} = pautasAplicables();
  let html = '';
  if (fallback) html += '<div class="info">No hay pauta para esa edad específica, se muestra la categoría inmediata anterior.</div>';
  html += '<section class="card"><h3>' + esc(GRUPOS[seg].t) + '</h3>' +
    (act.length ? act.map(itemHtml).join('') : '<p>No hay pautas para esa edad específica.</p>') + '</section>';
  if (seg > 0) {
    html += '<h2 class="prevt">Edades anteriores <small>(opcional, para registrar otras pautas)</small></h2>';
    for (let gi = 0; gi < seg; gi++) {
      const items = PAUTAS.filter(p => p.g === gi);
      html += '<details class="prev" data-g="' + gi + '"' + (prevAbierto[gi] ? ' open' : '') + '><summary>' +
        esc(GRUPOS[gi].t) + ' (' + items.length + ')</summary>' + items.map(itemHtml).join('') + '</details>';
    }
  }
  $('lista').innerHTML = html;
  renderResumen();
}

function contar() {
  const {act, prev} = pautasAplicables();
  const todas = act.concat(prev);
  const no = todas.filter(p => esperable(p) && (S.ans[p.id] || {}).ok === 'no');
  const si = todas.filter(p => (S.ans[p.id] || {}).ok === 'si');
  const esp = act.filter(esperable);
  const sin = esp.filter(p => !(S.ans[p.id] || {}).ok).length;
  return {act, esp, no, si, sin};
}

function renderResumen() {
  const c = contar();
  let t = 'Pautas esperables en el segmento: ' + c.esp.length + ' · Cumplidas: ' + c.si.length +
    ' · No cumplidas (Alerta ⚠️): ' + c.no.length + ' · Sin responder: ' + c.sin;
  if (S.perdio === 'si') t += ' · Refiere pérdida de pautas madurativas';
  $('resumen').textContent = t;
}

function textoResultado() {
  const c = contar();
  const L = [];
  L.push('MADURACIÓN POR ANAMNESIS');
  L.push('Fecha: ' + new Date().toLocaleDateString('es-AR'));
  if (EDAD && !EDAD.err) {
    L.push('Edad: ' + fmtEdad(EDAD.cron) + (EDAD.corr !== null ? ' · Edad corregida: ' + fmtEdad(EDAD.corr) : ''));
  }
  L.push('¿Perdió pautas madurativas?: ' + (S.perdio === 'si' ? 'Sí' : S.perdio === 'no' ? 'No' : 'sin responder'));
  L.push('');
  L.push('Segmento de edad: ' + GRUPOS[pautasAplicables().seg].t + ' · pautas esperables: ' + c.esp.length);
  const linea = p => {
    const a = S.ans[p.id] || {};
    return '- ' + p.n + ' (p90°: ' + fmtEdad(p.m) + ')' + (a.edad ? ' — cumplió a: ' + a.edad : '');
  };
  L.push('No cumplidas (Alerta ⚠️): ' + c.no.length);
  c.no.forEach(p => L.push(linea(p)));
  L.push('Cumplidas: ' + c.si.length);
  c.si.forEach(p => L.push(linea(p)));
  if (c.sin) L.push('Sin responder: ' + c.sin);
  L.push('');
  L.push('Por anamnesis, la maduración es: ' + (S.cls || 'sin definir'));
  if (S.obs.trim()) L.push('Observaciones: ' + S.obs.trim());
  L.push('');
  L.push('Fuentes: Lejarraga y col., Arch Arg Pediatr 1996;94:355-367; Lejarraga H., PRONAP-SAP 2016;2:11-50; Caplin D, Cooper M., Comprehensive Pediatric Hospital Medicine, Elsevier 2007, cap. 215.');
  return L.join('\n');
}

function textoBreve() {
  const c = contar();
  const lin = p => '• ' + p.n + ' (p90°: ' + fmtEdad(p.m) + ')' +
    (((S.ans[p.id] || {}).edad || '').trim() ? ' — cumplió a: ' + S.ans[p.id].edad.trim() : '');
  const L = [];
  L.push('Maduración por anamnesis');
  L.push('Fecha: ' + new Date().toLocaleDateString('es-AR'));
  L.push('Edad: ' + fmtEdad(EDAD.cron) + (EDAD.corr !== null ? ' (corregida: ' + fmtEdad(EDAD.corr) + ')' : ''));
  L.push('Pautas esperables: ' + c.esp.length);
  if (S.perdio === 'si') L.push('Refiere pérdida de pautas madurativas');
  L.push('No cumplidas (Alerta ⚠️): ' + c.no.length);
  c.no.forEach(p => L.push(lin(p)));
  L.push('Cumplidas: ' + c.si.length);
  c.si.forEach(p => L.push(lin(p)));
  L.push('');
  L.push('Por anamnesis, la maduración es: ' + (S.cls || 'sin definir'));
  return L.join('\n');
}

function aviso(t) {
  $('estado').textContent = t;
  setTimeout(() => { $('estado').textContent = ''; }, 3000);
}

// ---- Eventos ----
function setModo(m) {
  S.modo = m;
  $('m-fn').setAttribute('aria-selected', m === 'fn');
  $('m-ed').setAttribute('aria-selected', m === 'ed');
  $('box-fn').hidden = m !== 'fn';
  $('box-ed').hidden = m !== 'ed';
  renderEdad();
}

document.addEventListener('DOMContentLoaded', () => {
  const hoy = new Date();
  $('hoy').textContent = hoy.toLocaleDateString('es-AR');
  const iso = hoy.getFullYear() + '-' + String(hoy.getMonth() + 1).padStart(2, '0') + '-' + String(hoy.getDate()).padStart(2, '0');
  $('fn').max = iso;

  $('m-fn').onclick = () => setModo('fn');
  $('m-ed').onclick = () => setModo('ed');
  [['fn', 'fn'], ['anios', 'anios'], ['meses', 'meses'], ['eg', 'eg']].forEach(([id, k]) =>
    $(id).addEventListener('input', e => { S[k] = e.target.value; renderEdad(); }));

  $('obs').addEventListener('input', e => { S.obs = e.target.value; });

  document.addEventListener('change', e => {
    const t = e.target;
    if (t.name === 'perdio') { S.perdio = t.value; renderResumen(); }
    else if (t.name === 'cls') { S.cls = t.value; }
    else if (t.name && t.name.startsWith('ok-')) {
      const row = t.closest('.pauta'), id = row.dataset.id;
      (S.ans[id] = S.ans[id] || {}).ok = t.value;
      row.classList.toggle('bandera', t.value === 'no' && row.dataset.esp === '1');
      row.classList.toggle('ok', t.value === 'si');
      renderResumen();
    }
  });
  $('lista').addEventListener('toggle', e => { if (e.target.dataset.g) prevAbierto[e.target.dataset.g] = e.target.open; }, true);
  $('lista').addEventListener('input', e => {
    if (e.target.dataset.f === 'edad') {
      const id = e.target.closest('.pauta').dataset.id;
      (S.ans[id] = S.ans[id] || {}).edad = e.target.value;
    }
  });

  const copiar = async t => {
    try { await navigator.clipboard.writeText(t); aviso('Resultados copiados.'); }
    catch (_) {
      const ta = document.createElement('textarea');
      ta.value = t; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); aviso('Resultados copiados.'); } catch (__) { aviso('No se pudo copiar.'); }
      ta.remove();
    }
  };
  const compartir = t => navigator.share
    ? navigator.share({title: 'Maduración por anamnesis', text: t}).catch(() => {})
    : copiar(t);
  $('b-copiar').onclick = () => copiar(textoResultado());
  $('b-compartir').onclick = () => compartir(textoResultado());
  $('b-breve').onclick = () => compartir(textoBreve());
  $('b-imprimir').onclick = () => window.print();

  renderEdad();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
});
