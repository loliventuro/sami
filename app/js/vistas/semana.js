import { html, icono } from '../html.js';
import { DIAS, aHora, corta, duracion, lunesDe, numero, semanaDe } from '../fechas.js';
import { cae, clavesDe, enVacaciones, horario, horasDe, porArea, reunionesDe, sumaMin, tareasDe, ubicar } from '../reglas.js';

function grilla(datos, ui, fechas) {
  const dias = fechas.map((f) => ubicar(reunionesDe(datos, f))), [desde, hasta] = horario(dias.flat());
  const horas = Array.from({ length: hasta - desde }, (_, i) => desde + i), alto = (m) => `calc(var(--hora) * ${m / 60})`;
  const hay = fechas.some((f) => datos.avisos.some((a) => cae(a, f)) || tareasDe(datos, f).length || clavesDe(datos, f).length);
  const ahora = fechas.includes(ui.hoy) && ui.ahora >= desde * 60 && ui.ahora < hasta * 60;
  return html`<div class="tarjeta grilla"><div class="cabezas"><span></span>${fechas.map((f, i) => html`<button type="button" class="${f === ui.hoy ? 'es-hoy' : ''} ${enVacaciones(datos, f) ? 'libre' : ''}" data-accion="abrirDia" data-fecha="${f}" aria-label="Abrir ${DIAS[i]} ${numero(f)}">${DIAS[i].slice(0, 3)}<b>${numero(f)}</b></button>`)}</div>
    ${hay && html`<div class="todo-el-dia"><span></span>${fechas.map((f) => html`<div>${datos.avisos.filter((a) => cae(a, f)).map((a) => html`<span>${icono(a.tipo)}${a.titulo}</span>`)}${tareasDe(datos, f).map((t) => html`<span class="${t.hecha ? 'hecha' : ''}">${icono('areas')}${t.texto}</span>`)}${clavesDe(datos, f).map((x) => html`<span>${icono('proyectos')}${x.proyecto.nombre}: ${x.texto}</span>`)}</div>`)}</div>`}
    <div class="horario"><div class="eje">${horas.map((h) => html`<time>${h}:00</time>`)}</div>${fechas.map((f, i) => html`<div class="dia ${f === ui.hoy ? 'es-hoy' : ''} ${enVacaciones(datos, f) ? 'libre' : ''}">
      ${horas.map((h) => html`<button type="button" class="hueco" data-accion="ficha" data-ficha="reunion" data-fecha="${f}" data-hora="${aHora(h * 60)}" aria-label="Agregar reunión el ${DIAS[i]} a las ${h}"></button>`)}
      ${dias[i].map((b) => html`<button type="button" class="cita ${b.area}" data-accion="ficha" data-ficha="reunion" data-id="${b.id}"
        style="top:${alto(b.ini - desde * 60)};height:${alto(b.fin - b.ini)};left:${(b.carril / b.carriles) * 100}%;width:${100 / b.carriles}%"><small>${b.hora}</small><b>${b.titulo}</b></button>`)}</div>`)}
      ${ahora && html`<div class="raya" style="top:${alto(ui.ahora - desde * 60)}"><time>${aHora(ui.ahora)}</time></div>`}</div></div>`;
}

export function semana(datos, ui) {
  const fechas = semanaDe(ui.semana), lunes = fechas[0], hs = horasDe(datos, fechas), total = sumaMin(hs);
  const areas = porArea(datos, hs), sinPasar = sumaMin(hs.filter((h) => !h.pasada));
  const porDia = fechas.map((f) => horasDe(datos, [f])), tope = Math.max(datos.ajustes.meta, ...porDia.map(sumaMin));
  return html`<header class="titulo"><div><h1>Semana</h1><p>Del ${corta(lunes)} al ${corta(fechas[6])}</p></div>
      <div class="pasar">${lunes !== lunesDe(ui.hoy) && html`<button type="button" class="suave" data-accion="irSemana">Esta semana</button>`}
        <button type="button" class="redondo" data-accion="moverSemana" data-dias="-7" aria-label="Semana anterior">${icono('atras')}</button>
        <button type="button" class="redondo" data-accion="moverSemana" data-dias="7" aria-label="Semana siguiente">${icono('adelante')}</button></div></header>
    <label class="foco"><span>El foco de la semana</span>
      <input data-campo="foco" data-lunes="${lunes}" value="${datos.semanas[lunes]?.foco ?? ''}" placeholder="Si sale una sola cosa, que sea esta" enterkeyhint="done"></label>
    ${grilla(datos, ui, fechas)}
    <div class="par"><section class="tarjeta"><h2>Horas por día</h2>
        <p class="total"><b>${duracion(total)}</b> en la semana${sinPasar > 0 && html`, ${duracion(sinPasar)} sin pasar al sistema`}</p>
        <div class="columnitas">${porDia.map((x, i) => html`<div><span class="pila">${porArea(datos, x).filter((a) => a.min).map((a) => html`<i class="${a.id}" style="height:${(a.min / tope) * 100}%"></i>`)}</span>
          <small>${DIAS[i].slice(0, 3)}</small><span class="oculto">${duracion(sumaMin(x))}</span></div>`)}</div></section>
      <section class="tarjeta"><h2>Horas por área</h2>
        <ul class="por-area">${areas.map((a) => html`<li><span><i class="punto ${a.id}"></i>${a.nombre}</span><b>${a.min ? duracion(a.min) : 'Sin horas'}</b><div class="barra"><i class="${a.id}" style="width:${total ? (a.min / total) * 100 : 0}%"></i></div></li>`)}</ul></section></div>`;
}
