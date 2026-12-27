import { html, icono, tilde } from '../html.js';
import { MESES, corta, diaEscrito, distancia } from '../fechas.js';
import { fechaCercana, pendientesDe } from '../reglas.js';
import { vence } from './resumen.js';

export const NOMBRE_ESTADO = { preparacion: 'En preparación', marcha: 'En marcha', pausa: 'En pausa', terminado: 'Terminado' };
const quieto = (p) => p.estado === 'pausa' || p.estado === 'terminado';
const mayuscula = (s) => s[0].toUpperCase() + s.slice(1);

export function cuando(f, hoy) {
  if (!f) return 'Sin fecha';
  const n = distancia(hoy, f);
  return n < 0 ? vence(n) : n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : mayuscula(diaEscrito(f, hoy));
}
/** Una fecha clave: un día, un mes o nada todavía. El año se dice sólo si no es este. */
function clave(c, hoy) {
  if (!c) return 'Sin fecha';
  const anio = c.slice(0, 4), deAnio = anio === hoy.slice(0, 4) ? '' : ` de ${anio}`;
  return c.length === 7 ? `${mayuscula(MESES[Number(c.slice(5)) - 1])}${deAnio}, sin día` : `${corta(c)}${deAnio}`;
}
const estado = (p) => html`<span class="etiqueta ${p.area}">${NOMBRE_ESTADO[p.estado]}</span>`;
const fila = (t, ui) => html`${tilde(t.hecha, `Hecha: ${t.texto}`, html`data-accion="tarea" data-id="${t.id}"`)}
  <button type="button" class="texto ${t.hecha ? 'hecha' : ''}" data-accion="ficha" data-ficha="tarea" data-id="${t.id}"><span>${t.texto}</span>${!t.hecha && html`<small class="${t.fecha && t.fecha < ui.hoy ? 'vencido' : ''}">${cuando(t.fecha, ui.hoy)}</small>`}</button>`;

function resumido(datos, ui, p) {
  const faltan = pendientesDe(datos, p.id), f = fechaCercana(p, ui.hoy);
  return html`<section class="tarjeta tinte ${p.area}"><h2><span>${p.nombre}</span>${estado(p)}</h2>
    ${faltan[0] && html`<div><small>Próximo paso</small><div class="fila principal">${fila(faltan[0], ui)}</div></div>`}
    <div>${f && html`<p class="dos"><span>${f.texto}</span><small>${clave(f.cuando, ui.hoy)}</small></p>`}
      <p class="dos">${faltan.length === 0 ? 'Sin tareas pendientes' : faltan.length === 1 ? '1 tarea pendiente' : `${faltan.length} tareas pendientes`}</p></div>
    <button type="button" class="suave" data-accion="abrirProyecto" data-id="${p.id}" aria-label="Abrir ${p.nombre}">Abrir</button></section>`;
}

function abierto(datos, ui, p) {
  const [paso, ...resto] = pendientesDe(datos, p.id), hechas = datos.tareas.filter((t) => t.proyecto === p.id && t.hecha);
  const enDrive = p.enlace && new URL(p.enlace).hostname === 'drive.google.com';
  const fechas = [...p.fechas].sort((a, b) => (a.cuando ?? '9').localeCompare(b.cuando ?? '9'));
  return html`<header class="titulo"><div class="franja"><button type="button" class="redondo" data-accion="ir" data-vista="proyectos" aria-label="Volver a Proyectos">${icono('atras')}</button><h1>${p.nombre}</h1>${estado(p)}</div>
      <div class="pasar">${p.enlace && html`<a class="suave" href="${p.enlace}" target="_blank" rel="noopener noreferrer">${icono('proyectos')}${enDrive ? 'Abrir carpeta en Drive' : 'Abrir carpeta'}</a>`}
        <button type="button" class="suave" data-accion="ficha" data-ficha="proyecto" data-id="${p.id}">Cambiar</button></div></header>
    <div class="proyecto"><div class="pila-tarjetas">
      <section class="tarjeta"><h2>Próximo paso</h2>${paso ? html`<div class="fila principal">${fila(paso, ui)}</div>` : html`<p class="vacio">No hay nada pendiente. Escribí abajo lo que sigue.</p>`}</section>
      <section class="tarjeta"><h2>Después</h2>${resto.length > 0 && html`<ul class="lista">${resto.map((t) => html`<li class="fila">${fila(t, ui)}</li>`)}</ul>`}
        <form class="renglon" data-form="tareaNueva" data-area="${p.area}" data-proyecto="${p.id}"><input name="texto" aria-label="Tarea nueva en ${p.nombre}" placeholder="Escribir una tarea" enterkeyhint="done" autocomplete="off"><button class="suave">Agregar</button></form>
        ${hechas.length > 0 && html`<details ${ui.abiertas.has(p.id) && html`open`} data-area="${p.id}"><summary>${hechas.length === 1 ? '1 hecha' : `${hechas.length} hechas`}</summary><ul class="lista">${hechas.map((t) => html`<li class="fila">${fila(t, ui)}</li>`)}</ul></details>`}</section></div>
      <div class="pila-tarjetas">
      <section class="tarjeta"><div class="cabeza"><h2>Fechas clave</h2><button type="button" class="redondo lleno" data-accion="ficha" data-ficha="fechaClave" data-id="${p.id}" aria-label="Agregar fecha clave">${icono('mas')}</button></div>
        ${fechas.length ? html`<ul class="lista">${fechas.map((f) => html`<li><button type="button" class="dos" data-accion="ficha" data-ficha="fechaClave" data-id="${p.id}" data-paso="${f.id}"><span>${f.texto}</span><small>${clave(f.cuando, ui.hoy)}</small></button></li>`)}</ul>` : html`<p class="vacio">Una presentación, una entrega. Puede ser sin día.</p>`}</section>
      <section class="tarjeta"><h2>Para recordar</h2><textarea class="crece" data-campo="recordar" data-id="${p.id}" aria-label="Para recordar" placeholder="Acuerdos, precios, ideas para más adelante" rows="5">${p.recordar}</textarea></section></div></div>`;
}

export function proyectos(datos, ui) {
  const p = datos.proyectos.find((x) => x.id === ui.proyecto);
  if (p) return abierto(datos, ui, p);
  const orden = [...datos.proyectos].sort((a, b) => quieto(a) - quieto(b)), activos = orden.filter((x) => !quieto(x)).length;
  return html`<header class="titulo"><div><h1>Proyectos</h1>${orden.length > 0 && html`<p>${activos === 1 ? '1 activo' : `${activos} activos`}</p>`}</div>
      <button type="button" class="lleno" data-accion="ficha" data-ficha="proyecto">${icono('mas')}Agregar proyecto</button></header>
    ${orden.length ? html`<div class="areas">${orden.map((x) => resumido(datos, ui, x))}</div>` : html`<div class="tarjeta invitacion"><p>Todavía no hay proyectos. Agregá uno para seguir en qué está, qué viene después y qué fechas importan.</p></div>`}`;
}
