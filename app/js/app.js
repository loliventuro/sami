import { html, icono } from './html.js';
import { abrir, guardar, hacerCopia, leerCopia, esEnlace, nuevoId, pasarAManana, tocarDia, verDia, CLAVE } from './datos.js';
import { diaEscrito, esFecha, esHora, hoy as fechaDeHoy, lunesDe, minutosAhora, moverMes, sumar } from './fechas.js';
import { firma, quedo, siguiente } from './reglas.js';
import { evento } from './calendario.js';
import { fichas } from './fichas.js';
import { hoy } from './vistas/hoy.js';
import { semana } from './vistas/semana.js';
import { proyectos } from './vistas/proyectos.js';
import { areas } from './vistas/areas.js';
import { rutinas } from './vistas/rutinas.js';
import { notas } from './vistas/notas.js';
import { avisos } from './vistas/avisos.js';
import { ajustes } from './vistas/ajustes.js';

const VISTAS = { hoy: ['Hoy', hoy], semana: ['Semana', semana], proyectos: ['Proyectos', proyectos], areas: ['Áreas', areas], rutinas: ['Rutinas', rutinas], notas: ['Notas', notas], avisos: ['Avisos', avisos], ajustes: ['Ajustes', ajustes] };
const $ = (s) => document.querySelector(s);
const hoja = $('#hoja'), ficha = $('#ficha'), mensaje = $('#mensaje');

let { datos, ilegible } = abrir(localStorage);
const ui = { vista: 'hoy', hoy: fechaDeHoy(), ahora: minutosAhora(), fecha: fechaDeHoy(), semana: fechaDeHoy(), mes: null, nota: null, proyecto: null, completo: null, abiertas: new Set() };
let copiaLeida = null, deshacer = null, reloj = 0;

// ---------------------------------------------------------------- guardar y dibujar
function salvar() {
  try { guardar(localStorage, datos); return true; } catch {
    avisar('No se pudo guardar: el iPad no tiene lugar. Guardá una copia desde Ajustes y liberá espacio.', null, true);
    return false;
  }
}
/** El único camino para cambiar los datos. Con `borrado`, ofrece deshacer. */
function cambiar(fn, { dibuja = true, borrado } = {}) {
  const antes = borrado ? structuredClone(datos) : null;
  if (deshacer) callar();
  fn(datos);
  if (salvar() && borrado) avisar(borrado, ['Deshacer', () => { datos = antes; salvar(); dibujar(); }]);
  if (dibuja) dibujar();
}

function dibujar() {
  const activo = document.activeElement, clave = hoja.contains(activo) ? JSON.stringify(activo.dataset) : null;
  document.documentElement.dataset.tapa = datos.ajustes.tapa;
  document.documentElement.dataset.acabado = datos.ajustes.acabado;
  document.documentElement.dataset.luz = datos.ajustes.luz;
  const tenue = datos.ajustes.luz === 'tenue';
  const solapas = Object.entries(VISTAS).map(([k, [n]]) => html`<button type="button" data-accion="ir" data-vista="${k}" ${k === ui.vista && html`aria-current="page"`}>${icono(k)}<span>${n}</span></button>`);
  solapas.splice(-1, 0, html`<button type="button" data-accion="luz">${icono(tenue ? 'rutinas' : 'luna')}<span>${tenue ? 'Más luz' : 'Tenue'}</span></button>`);
  $('#solapas').innerHTML = html`<span class="marca"><small>${datos.ajustes.nombre}</small>Sami</span>${solapas}`;
  hoja.className = `v-${ui.vista}`;
  hoja.innerHTML = VISTAS[ui.vista][1](datos, ui);
  $('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--marco').trim();
  hoja.querySelectorAll('.crece, .alto').forEach(crecer);
  if (clave && clave !== '{}') [...hoja.querySelectorAll('button,input,textarea')].find((e) => JSON.stringify(e.dataset) === clave)?.focus({ preventScroll: true });
}
const escribiendo = () => hoja.querySelector('input:focus, textarea:focus');
function ir(vista) { ui.vista = vista; dibujar(); hoja.scrollTop = 0; }
function crecer(t) { t.style.height = 'auto'; t.style.height = `${t.scrollHeight + 2}px`; }

function avisar(texto, accion, queda) {
  clearTimeout(reloj);
  deshacer = accion?.[1] ?? null;
  mensaje.innerHTML = html`<span>${texto}</span>${accion && html`<button type="button" data-accion="mensaje">${accion[0]}</button>`}<button type="button" data-accion="callar" aria-label="Cerrar mensaje">${icono('cruz')}</button>`;
  mensaje.hidden = false;
  if (!queda) reloj = setTimeout(callar, 8000);
}
function callar() { clearTimeout(reloj); deshacer = null; mensaje.hidden = true; }

function abrirFicha(cual, d = {}) {
  ficha.innerHTML = fichas[cual](datos, ui, d);
  mostrarCampos();
  if (!ficha.open) ficha.showModal();
  if (!d.id && !d.resumen) ficha.querySelector('input[name=titulo]')?.focus();
}
function mostrarCampos() {
  const s = ficha.querySelector('[name=repite]')?.value === 'semanal';
  ficha.querySelectorAll('.semanal').forEach((e) => { e.hidden = !s; });
  ficha.querySelectorAll('.no-semanal').forEach((e) => { e.hidden = s; });
  const forma = ficha.querySelector('[name=forma]')?.value;
  ficha.querySelectorAll('.si-dia').forEach((e) => { e.hidden = forma !== 'dia'; });
  ficha.querySelectorAll('.si-mes').forEach((e) => { e.hidden = forma !== 'mes'; });
}

/** Entrega un archivo: primero la hoja de compartir del iPad, y si no existe, descarga. */
async function entregar(nombre, tipo, contenido) {
  const archivo = new File([contenido], nombre, { type: tipo });
  if (navigator.canShare?.({ files: [archivo] })) {
    try { await navigator.share({ files: [archivo] }); return true; } catch (e) { if (e.name === 'AbortError') return false; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(archivo);
  a.download = nombre;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  return true;
}

// ---------------------------------------------------------------- lo que hace cada botón
const alternar = (lista, id) => { const i = lista.indexOf(id); if (i < 0) lista.push(id); else lista.splice(i, 1); };
const de = (lista, id) => datos[lista].find((x) => x.id === id);
const quitar = (lista, id) => { datos[lista] = datos[lista].filter((x) => x.id !== id); };

const acciones = {
  ir: (d) => { ui.proyecto = null; ir(d.vista); },
  abrirProyecto: (d) => { ui.proyecto = d.id; ir('proyectos'); },
  mensaje: () => { const f = deshacer; callar(); f?.(); },
  callar,
  ficha: (d) => abrirFicha(d.ficha, d),
  cerrarFicha: () => ficha.close(),
  sinFecha: () => { ficha.querySelector('[name=fecha]').value = ''; },
  moverDia: (d) => { ui.fecha = sumar(ui.fecha, Number(d.dias)); ui.mes = null; dibujar(); },
  irHoy: () => { ui.fecha = ui.hoy; ui.mes = null; dibujar(); },
  moverMes: (d) => { ui.mes = moverMes(ui.mes ?? ui.fecha, Number(d.meses)); dibujar(); },
  elegirDia: (d) => { ui.fecha = d.fecha; ui.mes = null; dibujar(); },
  moverSemana: (d) => { ui.semana = sumar(ui.semana, Number(d.dias)); dibujar(); },
  irSemana: () => { ui.semana = ui.hoy; dibujar(); },
  abrirDia: (d) => { ui.fecha = d.fecha; ui.mes = null; ir('hoy'); },
  completo: () => { ui.completo = ui.completo === ui.fecha ? null : ui.fecha; dibujar(); },
  prioridad: (d) => cambiar(() => { const p = tocarDia(datos, ui.fecha).prioridades[d.i]; p.hecha = !p.hecha; }),
  traerAyer: () => cambiar(() => {
    const quedaron = verDia(datos, sumar(ui.fecha, -1)).prioridades.filter((p) => p.texto.trim() && !p.hecha);
    quedaron.forEach((p, i) => { tocarDia(datos, ui.fecha).prioridades[i].texto = p.texto; });
  }),
  rutina: (d) => cambiar(() => alternar(tocarDia(datos, d.fecha).rutinas[d.cual], d.id)),
  borrarPaso: (d) => cambiar(() => { datos.rutinas[d.cual] = datos.rutinas[d.cual].filter((p) => p.id !== d.id); }, { borrado: 'Paso borrado.' }),
  pasada: (d) => cambiar(() => { const h = de('horas', d.id); h.pasada = !h.pasada; }),
  tarea: (d) => cambiar(() => { const t = de('tareas', d.id); t.hecha = !t.hecha; }),
  tareaHoy: (d) => cambiar(() => { de('tareas', d.id).fecha = ui.hoy; }),
  pasarAManana: () => {
    const prueba = structuredClone(datos), manana = siguiente(datos, ui.hoy), sobran = pasarAManana(prueba, quedo(prueba, ui.hoy), manana);
    const otro = manana !== sumar(ui.hoy, 1) && `l ${diaEscrito(manana, ui.hoy)}`;
    const dice = sobran ? `${otro ? `E${otro}` : 'Mañana'} ya tiene sus tres prioridades. ${sobran === 1 ? 'Quedó 1' : `Quedaron ${sobran}`} acá.` : `Pasado a${otro || ' mañana'}.`;
    cambiar(() => { datos = prueba; }, { borrado: dice });
  },
  avisoHecho: (d) => cambiar(() => alternar(de('avisos', d.id).hechos, d.fecha)),
  borrarReunion: (d) => { ficha.close(); cambiar(() => { quitar('reuniones', d.id); }, { borrado: 'Reunión borrada. Sus notas quedan en Notas.' }); },
  borrarHoras: (d) => { ficha.close(); cambiar(() => quitar('horas', d.id), { borrado: 'Horas borradas.' }); },
  borrarTarea: (d) => { ficha.close(); cambiar(() => quitar('tareas', d.id), { borrado: 'Tarea borrada.' }); },
  borrarVacaciones: (d) => { ficha.close(); cambiar(() => quitar('vacaciones', d.id), { borrado: 'Vacaciones borradas.' }); },
  borrarProyecto: (d) => {
    ficha.close();
    cambiar(() => {
      for (const t of datos.tareas) if (t.proyecto === d.id) t.proyecto = null;
      quitar('proyectos', d.id);
    }, { borrado: 'Proyecto borrado. Sus tareas quedan en Áreas.' });
  },
  borrarFechaClave: (d) => { ficha.close(); cambiar(() => { const p = de('proyectos', d.id); p.fechas = p.fechas.filter((f) => f.id !== d.paso); }, { borrado: 'Fecha clave borrada.' }); },
  borrarAviso: (d) => {
    const pasado = de('avisos', d.id).pasado;
    ficha.close();
    cambiar(() => quitar('avisos', d.id), { borrado: pasado ? 'Aviso borrado. En el Calendario del iPad hay que borrarlo aparte.' : 'Aviso borrado.' });
  },
  notaNueva: () => {
    const n = { id: nuevoId(), reunion: null, titulo: '', fecha: ui.hoy, cuerpo: '', rutina: [], pasos: [] };
    ui.nota = n.id;
    cambiar(() => datos.notas.push(n));
    hoja.querySelector('.grande').focus();
  },
  abrirNota: (d) => { ui.nota = d.id; dibujar(); },
  notaDeReunion: (d) => {
    ficha.close();
    let n = datos.notas.find((x) => x.reunion === d.id);
    if (!n) {
      const r = de('reuniones', d.id);
      n = { id: nuevoId(), reunion: r.id, titulo: r.titulo, fecha: r.fecha, cuerpo: '', rutina: [], pasos: [] };
      cambiar(() => datos.notas.push(n), { dibuja: false });
    }
    ui.nota = n.id;
    ir('notas');
  },
  notaRutina: (d) => cambiar(() => alternar(de('notas', d.id).rutina, d.paso)),
  borrarProximo: (d) => cambiar(() => { const n = de('notas', d.id); n.pasos = n.pasos.filter((p) => p.id !== d.paso); }, { borrado: 'Próximo paso borrado.' }),
  borrarNota: (d) => cambiar(() => quitar('notas', d.id), { borrado: 'Nota borrada.' }),
  tapa: (d) => cambiar(() => { datos.ajustes.tapa = d.tapa; }),
  acabado: (d) => cambiar(() => { datos.ajustes.acabado = d.valor; }),
  luz: () => cambiar(() => { datos.ajustes.luz = datos.ajustes.luz === 'tenue' ? 'plena' : 'tenue'; }),
  async alCalendario(d) {
    const a = de('avisos', d.id);
    if (await entregar(`${a.titulo.replace(/[^\p{L}\p{N} ]/gu, '').trim() || 'aviso'}.ics`, 'text/calendar', evento(a, ui.hoy))) {
      cambiar(() => { a.pasado = firma(a); });
    }
  },
  async exportar() {
    if (await entregar(`sami-copia-${ui.hoy}.json`, 'application/json', hacerCopia(datos))) {
      cambiar(() => { datos.ajustes.ultimaCopia = ui.hoy; });
    }
  },
  elegirCopia: () => $('#copia').click(),
};

// ---------------------------------------------------------------- lo que se escribe sobre la hoja
const campos = {
  prioridad: (d, v) => { tocarDia(datos, ui.fecha).prioridades[d.i].texto = v; },
  foco: (d, v) => { datos.semanas[d.lunes] = { foco: v }; },
  paso: (d, v) => { datos.rutinas[d.cual].find((p) => p.id === d.id).texto = v; },
  notaTitulo: (d, v) => { de('notas', d.id).titulo = v; },
  notaCuerpo: (d, v) => { de('notas', d.id).cuerpo = v; },
  recordar: (d, v) => { de('proyectos', d.id).recordar = v; },
  nombre: (d, v) => { datos.ajustes.nombre = v; },
  area: (d, v) => { datos.areas.find((a) => a.id === d.id).nombre = v; },
};
/** Al salir de un campo: lo que no puede quedar vacío vuelve a tener algo. */
const alSalir = {
  paso: (d, v) => { if (!v.trim()) acciones.borrarPaso(d); },
  area: (d, v) => { if (!v.trim()) cambiar(() => { datos.areas.find((a) => a.id === d.id).nombre = `Área ${d.id.slice(1)}`; }); },
  notaTitulo: () => dibujar(),
  // El resumen se pone al día, salvo que se siga escribiendo: redibujar cierra el teclado del iPad.
  prioridad: () => { if (!escribiendo()) dibujar(); },
};
const cambios = {
  meta: (v) => cambiar(() => { datos.ajustes.meta = Number(v); }),
  async copia(_, campo) {
    const f = campo.files[0];
    campo.value = '';
    if (!f) return;
    try {
      copiaLeida = leerCopia(await f.text());
      const c = copiaLeida, n = (x, uno, varios) => `${x.length} ${x.length === 1 ? uno : varios}`;
      abrirFicha('copia', { resumen: `Tiene ${n(c.reuniones, 'reunión', 'reuniones')}, ${n(c.horas, 'carga de horas', 'cargas de horas')}, ${n(c.tareas, 'tarea', 'tareas')}, ${n(c.notas, 'nota', 'notas')}, ${n(c.avisos, 'aviso', 'avisos')} y ${n(c.proyectos, 'proyecto', 'proyectos')}.` });
    } catch { avisar('Ese archivo no es una copia de Sami. Buscá uno que empiece con “sami-copia”.'); }
  },
};

// ---------------------------------------------------------------- formularios
const guardarEn = (lista, id, valores, nuevos = {}) => cambiar(() => {
  if (id) Object.assign(de(lista, id), valores); else datos[lista].push({ id: nuevoId(), ...nuevos, ...valores });
});
const renglon = (v, fn) => { const texto = v.texto.trim(); if (texto) cambiar(() => fn(texto)); };
/** Cada uno devuelve un texto si falta algo; si no, la ficha se cierra. */
const formularios = {
  reunion(v, d) {
    if (!esFecha(v.fecha) || !esHora(v.hora)) return 'Falta el día o la hora.';
    guardarEn('reuniones', d.id, { titulo: v.titulo.trim() || 'Reunión', fecha: v.fecha, hora: v.hora, dur: Number(v.dur), area: v.area });
  },
  horas(v, d) {
    if (!esFecha(v.fecha)) return 'Falta el día.';
    guardarEn('horas', d.id, { min: Number(v.min), fecha: v.fecha, area: v.area, detalle: v.detalle.trim() }, { pasada: false });
  },
  tarea(v, d) {
    if (!v.texto.trim()) return 'Escribí qué hay que hacer.';
    guardarEn('tareas', d.id, { texto: v.texto.trim(), area: v.area, fecha: v.fecha || null, proyecto: v.proyecto || null });
  },
  proyecto(v, d) {
    const valores = { nombre: v.titulo.trim(), estado: v.estado, area: v.area, enlace: v.enlace.trim() };
    if (!valores.nombre) return 'Escribí el nombre.';
    if (valores.enlace && !esEnlace(valores.enlace)) return 'La dirección tiene que empezar con https://';
    ui.proyecto = d.id || nuevoId();
    cambiar(() => { if (d.id) Object.assign(de('proyectos', d.id), valores); else datos.proyectos.push({ id: ui.proyecto, ...valores, recordar: '', fechas: [] }); });
  },
  fechaClave(v, d) {
    const texto = v.titulo.trim(), cuando = { dia: v.dia, mes: `${v.anio}-${v.mes}`, nada: null }[v.forma];
    if (!texto) return 'Escribí qué es.';
    if (v.forma === 'dia' && !esFecha(v.dia)) return 'Elegí el día.';
    cambiar(() => {
      const { fechas } = de('proyectos', d.id), f = fechas.find((x) => x.id === d.paso);
      if (f) Object.assign(f, { texto, cuando }); else fechas.push({ id: nuevoId(), texto, cuando });
    });
  },
  vacaciones(v, d) {
    if (!esFecha(v.desde) || !esFecha(v.hasta)) return 'Faltan las fechas.';
    if (v.hasta < v.desde) return 'La vuelta no puede ser antes de la salida.';
    guardarEn('vacaciones', d.id, { desde: v.desde, hasta: v.hasta });
  },
  aviso(v, d, form) {
    const dias = form.getAll('dias').map(Number), semanal = v.repite === 'semanal';
    if (!v.titulo.trim()) return 'Escribí qué es.';
    if (semanal && !dias.length) return 'Elegí al menos un día.';
    if (!esHora(v.hora) || (!semanal && !esFecha(v.fecha))) return 'Falta la fecha o la hora.';
    guardarEn('avisos', d.id, {
      titulo: v.titulo.trim(), tipo: v.tipo, repite: v.repite, hora: v.hora, fecha: esFecha(v.fecha) ? v.fecha : ui.hoy, dias, antes: semanal ? 0 : Number(v.antes),
    }, { hechos: [], pasado: null });
  },
  pasoATarea(v, d) {
    cambiar(() => {
      const p = de('notas', d.id).pasos.find((x) => x.id === d.paso), id = nuevoId();
      datos.tareas.push({ id, texto: p.texto, area: v.area, hecha: false, fecha: v.fecha || null, proyecto: null });
      p.tarea = id;
    });
  },
  copia() { ui.nota = null; cambiar(() => { datos = copiaLeida; }, { borrado: 'Copia recuperada.' }); },
  tareaNueva: (v, d) => renglon(v, (texto) => datos.tareas.push({ id: nuevoId(), texto, area: d.area, hecha: false, fecha: null, proyecto: d.proyecto || null })),
  pasoNuevo: (v, d) => renglon(v, (texto) => datos.rutinas[d.cual].push({ id: nuevoId(), texto })),
  proximoNuevo: (v, d) => renglon(v, (texto) => de('notas', d.id).pasos.push({ id: nuevoId(), texto, tarea: null })),
};

// ---------------------------------------------------------------- escuchar
document.addEventListener('click', (e) => {
  if (e.target === ficha) return ficha.close();
  const b = e.target.closest('[data-accion]');
  if (b) acciones[b.dataset.accion](b.dataset);
});
document.addEventListener('input', (e) => {
  const c = e.target.dataset?.campo;
  if (c) cambiar(() => campos[c](e.target.dataset, e.target.value), { dibuja: false });
  if (e.target.matches('.crece, .alto')) crecer(e.target);
});
document.addEventListener('change', (e) => {
  const { cambio, campo } = e.target.dataset ?? {};
  if (cambio) cambios[cambio](e.target.value, e.target);
  // Se espera al toque que sacó el foco: redibujar antes se lo comería.
  if (campo) setTimeout(() => { if (e.target.isConnected) alSalir[campo]?.(e.target.dataset, e.target.value); }, 200);
  if (['repite', 'forma'].includes(e.target.name)) mostrarCampos();
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target, form = new FormData(f), enHoja = hoja.contains(f);
  const falta = formularios[f.dataset.form](Object.fromEntries(form), f.dataset, form);
  if (falta) { const p = f.querySelector('.error'); p.textContent = falta; p.hidden = false; } else if (enHoja) {
    [...hoja.querySelectorAll('form')].find((x) => JSON.stringify(x.dataset) === JSON.stringify(f.dataset))?.querySelector('input').focus();
  } else ficha.close();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.matches('input[data-campo], .alto')) { e.preventDefault(); e.target.blur(); }
});
hoja.addEventListener('toggle', (e) => {
  const a = e.target.dataset.area;
  if (a) ui.abiertas[e.target.open ? 'add' : 'delete'](a);
}, true);
// Sami abierto dos veces: la otra ventana guardó, así que se lee de nuevo.
window.addEventListener('storage', (e) => { if (e.key === CLAVE && e.newValue) { datos = abrir(localStorage).datos; dibujar(); } });

function marcarHora() {
  const antes = ui.hoy;
  ui.hoy = fechaDeHoy();
  ui.ahora = minutosAhora();
  if (ui.hoy !== antes) {
    if (ui.fecha === antes) ui.fecha = ui.hoy;
    if (lunesDe(ui.semana) === lunesDe(antes)) ui.semana = ui.hoy;
    return dibujar();
  }
  // Sólo si nadie está escribiendo: redibujar cortaría lo que se está tipeando.
  if (['hoy', 'semana'].includes(ui.vista) && !escribiendo()) dibujar();
}
setInterval(marcarHora, 60000);
const medir = () => hoja.querySelectorAll('.crece, .alto').forEach(crecer);
window.addEventListener('resize', medir);
document.fonts.ready.then(medir);
document.addEventListener('visibilitychange', () => { if (!document.hidden) marcarHora(); });

dibujar();
if (ilegible) avisar('No se pudo leer lo que había guardado. No se borró: quedó apartado. Si tenés una copia, recuperala desde Ajustes.', null, true);
navigator.storage?.persist?.();

if ('serviceWorker' in navigator) {
  const habia = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (habia) location.reload(); });
  navigator.serviceWorker.register('sw.js').then((r) => {
    const ofrecer = () => { if (r.waiting && navigator.serviceWorker.controller) avisar('Hay una versión nueva de Sami.', ['Actualizar', () => r.waiting.postMessage('actualizar')], true); };
    ofrecer();
    r.addEventListener('updatefound', () => r.installing?.addEventListener('statechange', ofrecer));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); });
  }).catch(() => {});
}
