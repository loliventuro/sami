import { html, icono, tilde } from '../html.js';
import { anillo } from '../dibujos.js';
import { DIAS, aHora, aMinutos, cuanFalta, diaSemana, distancia, duracion, mes, mesEntero, numero, sumar } from '../fechas.js';
import { avisosPara, cae, clavesDe, conProyecto, enVacaciones, espera, horasDe, partir, porArea, reunionesDe, sumaMin, tareasDe } from '../reglas.js';
import { verDia } from '../datos.js';
import { resumen, vence } from './resumen.js';
import { descanso } from './descanso.js';

function saludo(datos, ui) {
  const n = datos.ajustes.nombre.trim();
  if (ui.fecha !== ui.hoy) return cuanFalta(distancia(ui.hoy, ui.fecha));
  const h = ui.ahora / 60;
  const s = h < 6 ? 'Buenas noches' : h < 13 ? 'Buen día' : h < 20 ? 'Buenas tardes' : 'Buenas noches';
  return n ? `${s}, ${n}` : s;
}

const dato = (tinte, nombre, valor, detalle) => html`<li class="dato tinte ${tinte}"><span>${nombre}</span><b>${valor}</b><small>${detalle}</small></li>`;

function almanaque(datos, ui) {
  const base = ui.mes ?? ui.fecha;
  const conAlgo = (f) => datos.reuniones.some((r) => r.fecha === f) || datos.tareas.some((t) => t.fecha === f && !t.hecha) || clavesDe(datos, f).length || datos.avisos.some((a) => a.repite !== 'semanal' && cae(a, f));
  return html`<section class="tarjeta almanaque"><div class="cabeza">
      <button type="button" class="redondo" data-accion="moverMes" data-meses="-1" aria-label="Mes anterior">${icono('atras')}</button>
      <h2>${mes(base)} ${base.slice(0, 4)}</h2>
      <button type="button" class="redondo" data-accion="moverMes" data-meses="1" aria-label="Mes siguiente">${icono('adelante')}</button></div>
    <div class="mes">${DIAS.map((d) => html`<span aria-hidden="true">${d.slice(0, 2)}</span>`)}${mesEntero(base).map((f) => html`<button type="button"
      class="${f.slice(0, 7) === base.slice(0, 7) ? '' : 'afuera'} ${f === ui.hoy ? 'es-hoy' : ''} ${conAlgo(f) ? 'con-algo' : ''} ${enVacaciones(datos, f) ? 'libre' : ''}" data-accion="elegirDia" data-fecha="${f}"
      aria-label="${numero(f)} de ${mes(f)}${enVacaciones(datos, f) ? ', vacaciones' : ''}" ${f === ui.fecha && html`aria-current="date"`}><i>${numero(f)}</i></button>`)}</div></section>`;
}

function agenda(datos, ui, reuniones, { terminadas, enCurso, siguen }) {
  const fila = (r, pasada) => html`<li class="${pasada ? 'paso' : ''}"><time>${r.hora}</time><button type="button" class="bloque ${r.area}" data-accion="ficha" data-ficha="reunion" data-id="${r.id}">
    <b>${r.titulo}</b><small>${r.hora} a ${aHora(Math.min(1439, aMinutos(r.hora) + r.dur))}</small></button></li>`;
  return html`<section class="tarjeta agenda"><div class="cabeza"><h2>Reuniones</h2>
      <button type="button" class="redondo lleno" data-accion="ficha" data-ficha="reunion" aria-label="Agregar reunión">${icono('mas')}</button></div>
    ${reuniones.length === 0 ? html`<p class="vacio">No hay reuniones este día.</p>` : html`<ol>${terminadas.map((r) => fila(r, true))}${enCurso.map((r) => fila(r, false))}
      ${ui.fecha === ui.hoy && html`<li class="ahora"><time>${aHora(ui.ahora)}</time><i></i></li>`}${siguen.map((r) => fila(r, false))}</ol>`}</section>`;
}

const avisoHoy = (a) => html`<li class="fila">
  ${tilde(a.hecho, `Hecho: ${a.titulo}`, html`data-accion="avisoHecho" data-id="${a.id}" data-fecha="${a.cuando}"`)}
  <button type="button" class="texto" data-accion="ficha" data-ficha="aviso" data-id="${a.id}"><span class="${a.hecho ? 'hecha' : ''}">${a.titulo}</span>
    <small class="${a.faltan < 0 ? 'vencido' : ''}">${a.faltan === 0 ? `Hoy, ${a.hora}` : cuanFalta(a.faltan)}</small></button><span class="tipo">${icono(a.tipo)}</span></li>`;

const tareaHoy = (datos, t, dato) => html`<li class="fila">${tilde(t.hecha, `Hecha: ${t.texto}`, html`data-accion="tarea" data-id="${t.id}"`)}
  <button type="button" class="texto ${t.hecha ? 'hecha' : ''}" data-accion="ficha" data-ficha="tarea" data-id="${t.id}"><span>${t.texto}</span><small>${conProyecto(datos, t, dato)}</small></button></li>`;

const claveHoy = (f) => html`<li class="fila"><button type="button" class="texto" data-accion="abrirProyecto" data-id="${f.proyecto.id}"><span>${f.texto}</span><small>${f.proyecto.nombre}</small></button><span class="tipo">${icono('proyectos')}</span></li>`;

function rutinaDelDia(datos, f, cual, nombre) {
  const hechos = verDia(datos, f).rutinas[cual], pasos = datos.rutinas[cual], n = pasos.filter((p) => hechos.includes(p.id)).length;
  return html`<div><h3>${nombre}<small>${n} de ${pasos.length}</small></h3><div class="barra" aria-hidden="true"><i style="width:${pasos.length ? (n / pasos.length) * 100 : 0}%"></i></div>
    <ul class="lista">${pasos.map((p) => html`<li class="fila">
    ${tilde(hechos.includes(p.id), p.texto, html`data-accion="rutina" data-cual="${cual}" data-id="${p.id}" data-fecha="${f}"`)}
    <span class="texto ${hechos.includes(p.id) ? 'hecha' : ''}">${p.texto}</span></li>`)}</ul></div>`;
}

export function hoy(datos, ui) {
  const f = ui.fecha, d = verDia(datos, f), hs = horasDe(datos, [f]), total = sumaMin(hs), meta = datos.ajustes.meta;
  const avisos = avisosPara(datos, f), reuniones = reunionesDe(datos, f), partes = partir(reuniones, f === ui.hoy ? ui.ahora : f < ui.hoy ? 9999 : -1);
  const que = partes.siguen[0], pendientes = avisos.filter((a) => !a.hecho), escritas = d.prioridades.filter((p) => p.texto.trim());
  const ayer = verDia(datos, sumar(f, -1)).prioridades.filter((p) => p.texto.trim() && !p.hecha);
  const tareas = tareasDe(datos, f), claves = clavesDe(datos, f);
  const copia = datos.ajustes.ultimaCopia;
  const faltaCopia = f === ui.hoy && (copia ? distancia(copia, ui.hoy) >= 14 : datos.horas.length + datos.notas.length + datos.tareas.length + datos.avisos.length >= 15);
  const libre = enVacaciones(datos, f), quieto = libre && ui.completo !== f;
  const cabeza = (dice) => html`<header class="saludo"><div>
        <div class="pasar"><button type="button" class="redondo" data-accion="moverDia" data-dias="-1" aria-label="Día anterior">${icono('atras')}</button>
          <span class="fecha">${DIAS[diaSemana(f)]} ${numero(f)} de ${mes(f)}</span>
          <button type="button" class="redondo" data-accion="moverDia" data-dias="1" aria-label="Día siguiente">${icono('adelante')}</button>
          ${f !== ui.hoy && html`<button type="button" class="suave" data-accion="irHoy">Volver a hoy</button>`}</div>
        <h1>${saludo(datos, ui)}</h1>${dice}</div></header>`;
  if (quieto) {
    const propias = datos.tareas.filter((t) => !espera(t) && (t.fecha === f || (f === ui.hoy && !t.hecha && t.fecha && t.fecha < f))).sort((a, b) => a.hecha - b.hecha || a.fecha.localeCompare(b.fecha));
    return html`<div class="tablero"><div class="centro">${cabeza(descanso(datos, ui))}
      <section class="tarjeta">${propias.length > 0 && html`<h2>Tareas personales</h2><ul class="lista">${propias.map((t) => tareaHoy(datos, t, t.fecha < f && vence(distancia(f, t.fecha))))}</ul>`}
        ${claves.length > 0 && html`<h2>Fechas clave</h2><ul class="lista">${claves.map(claveHoy)}</ul>`}
        <h2>Avisos</h2>${avisos.length ? html`<ul class="lista">${avisos.map(avisoHoy)}</ul>` : html`<p class="vacio">Nada para hoy ni para los próximos días.</p>`}</section>
    </div><aside>${almanaque(datos, ui)}${reuniones.length > 0 && agenda(datos, ui, reuniones, partes)}</aside></div>`;
  }
  return html`<div class="tablero"><div class="centro">
    ${cabeza(html`${f === ui.hoy ? resumen(datos, ui) : html`<p>Estás mirando otro día. Lo que cargues queda en ese día.</p>`}
      ${libre && html`<button type="button" class="suave volver" data-accion="completo">Volver al descanso</button>`}`)}
    ${faltaCopia && html`<p class="recado">${copia ? 'Pasaron más de dos semanas desde tu última copia.' : 'Todavía no guardaste ninguna copia de tus datos.'}
      <button type="button" class="suave" data-accion="exportar">Guardar una copia</button></p>`}
    <ul class="datos">
      ${dato('a1', 'Reuniones', reuniones.length, que ? `Próxima ${que.hora}` : partes.enCurso.length ? 'En curso' : reuniones.length ? 'Ya terminaron' : 'Día libre')}
      ${dato('a2', 'Prioridades', `${escritas.filter((p) => p.hecha).length}/${escritas.length || 3}`, escritas.length ? 'hechas' : 'Sin elegir')}
      ${dato('a3', 'Horas', `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`, total >= meta ? 'Meta cumplida' : `Faltan ${duracion(meta - total)}`)}
      ${dato('a4', 'Avisos', pendientes.length, pendientes[0] ? pendientes[0].titulo : 'Nada cerca')}
    </ul>
    <div class="par">
      <section class="tarjeta"><h2>Prioridades</h2>
        <ol class="lista prioridades">${d.prioridades.map((p, i) => html`<li class="fila">
          ${tilde(p.hecha, `Prioridad ${i + 1} hecha`, html`data-accion="prioridad" data-i="${i}"`)}
          <textarea rows="1" class="alto ${p.hecha ? 'hecha' : ''}" data-campo="prioridad" data-i="${i}" aria-label="Prioridad ${i + 1}" placeholder="${['Lo más importante', 'Lo segundo', 'Lo tercero'][i]}" enterkeyhint="done">${p.texto}</textarea></li>`)}</ol>
        ${!escritas.length && ayer.length > 0 && html`<button type="button" class="suave" data-accion="traerAyer">Traer ${ayer.length === 1 ? 'la que quedó' : `las ${ayer.length} que quedaron`} del día anterior</button>`}
        ${tareas.length > 0 && html`<h2>Tareas</h2><ul class="lista">${tareas.map((t) => tareaHoy(datos, t))}</ul>`}
        ${claves.length > 0 && html`<h2>Fechas clave</h2><ul class="lista">${claves.map(claveHoy)}</ul>`}
        <h2>Avisos</h2>
        ${avisos.length ? html`<ul class="lista">${avisos.map(avisoHoy)}</ul>` : html`<p class="vacio">Nada para hoy ni para los próximos días.</p>`}
      </section>
      <section class="tarjeta"><div class="cabeza"><h2>Horas</h2>
          <button type="button" class="redondo lleno" data-accion="ficha" data-ficha="horas" aria-label="Cargar horas">${icono('mas')}</button></div>
        <div class="rueda">${anillo(porArea(datos, hs), Math.max(meta, total, 1))}<p class="total"><b>${duracion(total)}</b> de ${duracion(meta)}</p></div>
        ${hs.length === 0 ? html`<p class="vacio centrado">Cargá cuánto trabajaste y en qué.</p>` : html`<ul class="lista">${hs.map((h) => html`<li class="fila"><i class="punto ${h.area}"></i>
          <button type="button" class="texto" data-accion="ficha" data-ficha="horas" data-id="${h.id}"><span>${h.detalle || datos.areas.find((a) => a.id === h.area).nombre}</span><small>${duracion(h.min)}</small></button>
          <button type="button" class="pasada" aria-pressed="${h.pasada ? 'true' : 'false'}" data-accion="pasada" data-id="${h.id}"><span>${h.pasada ? 'Pasada' : 'Sin pasar'}</span></button></li>`)}</ul>`}
      </section>
    </div>
    <section class="tarjeta"><h2>Rutinas</h2><div class="par">${rutinaDelDia(datos, f, 'manana', 'Mañana')}${rutinaDelDia(datos, f, 'fin', 'Fin de jornada')}</div></section>
  </div><aside>${almanaque(datos, ui)}${agenda(datos, ui, reuniones, partes)}</aside></div>`;
}
