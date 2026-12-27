// Lo que Sami dice arriba de todo en Hoy. Sólo escribe lo que reglas.js deriva.
import { html, tilde } from '../html.js';
import { aHora, aMinutos, cuanFalta, diaEscrito, duracion, sumar } from '../fechas.js';
import { conProyecto, momento, panorama, pasando, porDonde, quedo, reunionesDe, siguiente } from '../reglas.js';
import { verDia } from '../datos.js';

const FILAS = 3;

/** Las reuniones del día y el hueco que sigue, en palabras. */
export function frase({ total, faltan, enCurso, proxima, libre }, ahora) {
  if (!total) return 'No tenés reuniones hoy.';
  if (!enCurso && !proxima) return 'Ya terminaron tus reuniones de hoy.';
  const cola = !libre ? '' : libre.hasta === null ? ' Después te queda libre el resto del día.' : ` Después te queda libre de ${aHora(libre.desde)} a ${aHora(libre.hasta)}.`;
  if (enCurso) return `Estás en “${enCurso.titulo}” hasta las ${aHora(Math.min(1439, aMinutos(enCurso.hora) + enCurso.dur))}.${cola}`;
  const falta = aMinutos(proxima.hora) - ahora;
  if (falta <= 60) return `En ${duracion(falta)} tenés “${proxima.titulo}”.${cola}`;
  if (faltan < total) return `Estás libre hasta las ${proxima.hora}, cuando tenés “${proxima.titulo}”.${cola}`;
  return `${total === 1 ? `Tenés una reunión, a las ${proxima.hora}.` : `Tenés ${total} reuniones. La primera es a las ${proxima.hora}.`}${cola}`;
}

export const vence = (n) => (n === 0 ? 'Vence hoy' : n === -1 ? 'Venció ayer' : `Venció hace ${-n} días`);
const tareaConMotivo = (datos, t) => html`${tilde(false, `Hecha: ${t.texto}`, html`data-accion="tarea" data-id="${t.id}"`)}
  <button type="button" class="texto" data-accion="ficha" data-ficha="tarea" data-id="${t.id}"><span>${t.texto}</span><small class="${t.faltan < 0 ? 'vencido' : ''}">${conProyecto(datos, datos.tareas.find((x) => x.id === t.id), vence(t.faltan))}</small></button>`;

function empezar(datos, ui, que) {
  if (!que) {
    const eligio = verDia(datos, ui.hoy).prioridades.some((p) => p.texto.trim());
    return html`<p class="vacio">${eligio ? 'Hiciste todas tus prioridades.' : '¿Qué tres cosas importan hoy?'}</p>`;
  }
  return html`<div class="fila principal">${que.tipo === 'tarea' ? tareaConMotivo(datos, que)
    : html`${tilde(false, `Hecha: ${que.texto}`, html`data-accion="prioridad" data-i="${que.i}"`)}<span class="texto"><span>${que.texto}</span><small>Es tu prioridad ${que.i + 1}</small></span>`}</div>`;
}

function cierre(datos, ui) {
  const { prioridades, tareas } = quedo(datos, ui.hoy), dia = siguiente(datos, ui.hoy);
  if (!prioridades.length && !tareas.length) return html`<h2>Cierre del día</h2><p class="vacio">No quedó nada pendiente de hoy.</p>`;
  return html`<div class="cabeza"><h2>Quedó sin hacer</h2><button type="button" class="suave" data-accion="pasarAManana">Pasar ${dia === sumar(ui.hoy, 1) ? 'a mañana' : `al ${diaEscrito(dia, ui.hoy)}`}</button></div>
    <ul class="lista">${prioridades.map((p) => html`<li class="fila">${tilde(false, `Hecha: ${p.texto}`, html`data-accion="prioridad" data-i="${p.i}"`)}<span class="texto">${p.texto}</span></li>`)}${tareas.map((t) => html`<li class="fila">${tilde(false, `Hecha: ${t.texto}`, html`data-accion="tarea" data-id="${t.id}"`)}<button type="button" class="texto" data-accion="ficha" data-ficha="tarea" data-id="${t.id}"><span>${t.texto}</span><small>${conProyecto(datos, t)}</small></button></li>`)}</ul>`;
}

const filas = {
  tarea: (x, datos) => html`<li class="fila pasa">${tareaConMotivo(datos, x)}<span class="opciones">
    <button type="button" class="suave" data-accion="tareaHoy" data-id="${x.id}" aria-label="Hacerla hoy: ${x.texto}">Hacerla hoy</button>
    <button type="button" class="suave" data-accion="ficha" data-ficha="tarea" data-id="${x.id}" data-boton="fecha" aria-label="Cambiar fecha: ${x.texto}">Cambiar fecha</button></span></li>`,
  aviso: (x) => html`<li class="fila pasa"><button type="button" class="texto" data-accion="ficha" data-ficha="aviso" data-id="${x.id}"><span>${x.texto}</span><small class="vencido">${cuanFalta(x.faltan)}</small></button></li>`,
  horas: (x) => html`<li class="fila pasa"><span class="texto">Te quedaron ${duracion(x.min)} sin pasar al sistema.</span><span class="opciones">
    <button type="button" class="suave" data-accion="abrirDia" data-fecha="${x.fecha}" aria-label="Ver las horas sin pasar">Ver</button></span></li>`,
};

function atrasado(datos, todo) {
  const horas = todo.filter((x) => x.tipo === 'horas'), otras = todo.filter((x) => x.tipo !== 'horas');
  const cabe = otras.slice(0, FILAS - horas.length), resto = otras.slice(cabe.length);
  return html`<div><h2>Se te está pasando</h2><ul class="lista">${[...cabe, ...horas].map((x) => filas[x.tipo](x, datos))}</ul>
    ${resto.length > 0 && html`<button type="button" class="suave" data-accion="ir" data-vista="${resto.some((x) => x.tipo === 'tarea') ? 'areas' : 'avisos'}">Y ${resto.length} más</button>`}</div>`;
}

export function resumen(datos, ui) {
  const fin = momento(ui.ahora) === 'fin', que = fin ? null : porDonde(datos, ui.hoy), todo = pasando(datos, ui.hoy).filter((x) => !(x.tipo === 'tarea' && x.id === que?.id));
  return html`<p>${frase(panorama(reunionesDe(datos, ui.hoy), ui.ahora), ui.ahora)}</p>
    <div class="tarjeta resumen"><div>${fin ? cierre(datos, ui) : html`<h2>Empezá por</h2>${empezar(datos, ui, que)}`}</div>${todo.length > 0 && atrasado(datos, todo)}</div>`;
}
