import { html, icono, tilde } from '../html.js';
import { DIAS, aHora, cuanFalta, diaSemana, distancia, duracion, mes, numero, sumar } from '../fechas.js';
import { avisosPara, horasDe, linea, porArea, reunionesDe, sumaMin } from '../reglas.js';
import { verDia } from '../datos.js';

function saludo(datos, ui) {
  const n = datos.ajustes.nombre.trim();
  if (ui.fecha !== ui.hoy) return cuanFalta(distancia(ui.hoy, ui.fecha));
  const h = ui.ahora / 60;
  const s = h < 6 ? 'Buenas noches' : h < 13 ? 'Buen día' : h < 20 ? 'Buenas tardes' : 'Buenas noches';
  return n ? `${s}, ${n}` : s;
}

function lineaDelDia(datos, ui) {
  const { bloques, desde, hasta, carriles } = linea(reunionesDe(datos, ui.fecha));
  const largo = hasta - desde, pct = (m) => `${((m - desde) / largo) * 100}%`;
  const horas = Array.from({ length: largo / 60 }, (_, i) => desde + i * 60);
  return html`<div class="linea" style="--carriles:${carriles}" data-desde="${desde}" data-hasta="${hasta}">
    ${horas.map((m) => html`<button type="button" class="hora" style="left:${pct(m)};width:${100 / horas.length}%"
      data-accion="ficha" data-ficha="reunion" data-hora="${aHora(m)}" aria-label="Agregar reunión a las ${aHora(m)}"><span>${m / 60}</span></button>`)}
    ${bloques.map((b) => html`<button type="button" class="bloque ${b.area}" style="left:${pct(b.ini)};width:${((b.fin - b.ini) / largo) * 100}%;--carril:${b.carril}"
      data-accion="ficha" data-ficha="reunion" data-id="${b.id}" aria-label="${b.titulo}, ${b.hora}, ${duracion(b.dur)}"><b>${b.titulo}</b><span>${b.hora}</span></button>`)}
    ${ui.fecha === ui.hoy && ui.ahora >= desde && ui.ahora <= hasta && html`<i class="ahora" style="left:${pct(ui.ahora)}"></i>`}
  </div>`;
}

export function avisoHoy(a) {
  return html`<li class="fila">
    ${tilde(a.hecho, `Hecho: ${a.titulo}`, html`data-accion="avisoHecho" data-id="${a.id}" data-fecha="${a.cuando}"`)}
    <button type="button" class="texto" data-accion="ficha" data-ficha="aviso" data-id="${a.id}">
      <span class="${a.hecho ? 'hecha' : ''}">${a.titulo}</span>
      <small class="${a.faltan < 0 ? 'vencido' : ''}">${a.faltan === 0 ? `Hoy, ${a.hora}` : cuanFalta(a.faltan)}</small></button>
    <span class="tipo">${icono(a.tipo)}</span></li>`;
}

export const rutinaDelDia = (datos, f, cual, nombre) => {
  const hechos = verDia(datos, f).rutinas[cual];
  return html`<h3>${nombre}</h3><ul class="lista">${datos.rutinas[cual].map((p) => html`<li class="fila">
    ${tilde(hechos.includes(p.id), p.texto, html`data-accion="rutina" data-cual="${cual}" data-id="${p.id}" data-fecha="${f}"`)}
    <span class="texto ${hechos.includes(p.id) ? 'hecha' : ''}">${p.texto}</span></li>`)}</ul>`;
};

export function hoy(datos, ui) {
  const f = ui.fecha, d = verDia(datos, f), hs = horasDe(datos, [f]), total = sumaMin(hs), meta = datos.ajustes.meta;
  const avisos = avisosPara(datos, f);
  const ayer = verDia(datos, sumar(f, -1)).prioridades.filter((p) => p.texto.trim() && !p.hecha);
  const vacias = d.prioridades.every((p) => !p.texto.trim());
  const base = Math.max(meta, total);
  const copia = datos.ajustes.ultimaCopia;
  const faltaCopia = f === ui.hoy && (copia ? distancia(copia, ui.hoy) >= 14 : datos.horas.length + datos.notas.length + datos.tareas.length + datos.avisos.length >= 15);
  return html`<header class="fecha">
      <span class="numeral">${numero(f)}</span>
      <div><h1>${DIAS[diaSemana(f)]}</h1><p>${mes(f)} de ${f.slice(0, 4)}</p></div>
      <p class="saludo">${saludo(datos, ui)}</p>
      <div class="pasar">
        <button type="button" class="redondo" data-accion="moverDia" data-dias="-1" aria-label="Día anterior">${icono('atras')}</button>
        ${f !== ui.hoy && html`<button type="button" class="suave" data-accion="irHoy">Hoy</button>`}
        <button type="button" class="redondo" data-accion="moverDia" data-dias="1" aria-label="Día siguiente">${icono('adelante')}</button>
      </div>
    </header>
    ${faltaCopia && html`<p class="recado">${copia ? 'Pasaron más de dos semanas desde tu última copia.' : 'Todavía no guardaste ninguna copia de tus datos.'}
      <button type="button" class="suave" data-accion="exportar">Guardar una copia</button></p>`}
    <section class="reuniones"><div class="cabeza"><h2>Reuniones</h2>
      <button type="button" class="suave" data-accion="ficha" data-ficha="reunion">${icono('mas')}Agregar reunión</button></div>
      ${lineaDelDia(datos, ui)}</section>
    <div class="columnas">
      <section><h2>Prioridades</h2>
        <ol class="prioridades">${d.prioridades.map((p, i) => html`<li class="fila">
          ${tilde(p.hecha, `Prioridad ${i + 1} hecha`, html`data-accion="prioridad" data-i="${i}"`)}
          <input class="${p.hecha ? 'hecha' : ''}" data-campo="prioridad" data-i="${i}" value="${p.texto}" aria-label="Prioridad ${i + 1}" placeholder="${['Lo más importante', 'Lo segundo', 'Lo tercero'][i]}" enterkeyhint="done"></li>`)}</ol>
        ${vacias && ayer.length > 0 && html`<button type="button" class="suave" data-accion="traerAyer">Traer ${ayer.length === 1 ? 'la que quedó' : `las ${ayer.length} que quedaron`} del día anterior</button>`}
        <h2>Avisos</h2>
        ${avisos.length ? html`<ul class="lista">${avisos.map(avisoHoy)}</ul>` : html`<p class="vacio">Nada para hoy ni para los próximos días.</p>`}
      </section>
      <section><div class="cabeza"><h2>Horas</h2>
          <button type="button" class="suave" data-accion="ficha" data-ficha="horas">${icono('mas')}Cargar horas</button></div>
        <p class="total"><b>${duracion(total)}</b> de ${duracion(meta)}</p>
        <div class="barra" aria-hidden="true">${porArea(datos, hs).filter((a) => a.min).map((a) => html`<i class="${a.id}" style="width:${(a.min / base) * 100}%"></i>`)}</div>
        ${hs.length > 0 && html`<ul class="lista">${hs.map((h) => html`<li class="fila">
          <button type="button" class="texto" data-accion="ficha" data-ficha="horas" data-id="${h.id}"><span><i class="punto ${h.area}"></i>${h.detalle || datos.areas.find((a) => a.id === h.area).nombre}</span><small>${duracion(h.min)}</small></button>
          <button type="button" class="pasada" aria-pressed="${h.pasada ? 'true' : 'false'}" data-accion="pasada" data-id="${h.id}">${h.pasada ? 'Pasada al sistema' : 'Sin pasar'}</button></li>`)}</ul>`}
        <h2>Rutinas</h2><div class="dos">
          <div>${rutinaDelDia(datos, f, 'manana', 'Mañana')}</div><div>${rutinaDelDia(datos, f, 'fin', 'Fin de jornada')}</div></div>
      </section>
    </div>`;
}
