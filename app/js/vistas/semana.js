import { html, icono } from '../html.js';
import { DIAS, corta, duracion, lunesDe, numero, semanaDe } from '../fechas.js';
import { cae, horasDe, porArea, reunionesDe, sumaMin } from '../reglas.js';
import { verDia } from '../datos.js';

export function semana(datos, ui) {
  const fechas = semanaDe(ui.semana), lunes = fechas[0], hs = horasDe(datos, fechas), total = sumaMin(hs);
  const areas = porArea(datos, hs), sinPasar = sumaMin(hs.filter((h) => !h.pasada));
  const porDia = fechas.map((f) => horasDe(datos, [f])), tope = Math.max(datos.ajustes.meta, ...porDia.map(sumaMin));
  return html`<header class="titulo"><div><h1>Semana</h1><p>Del ${corta(lunes)} al ${corta(fechas[6])}</p></div>
      <div class="pasar">${lunes !== lunesDe(ui.hoy) && html`<button type="button" class="suave" data-accion="irSemana">Esta semana</button>`}
        <button type="button" class="redondo" data-accion="moverSemana" data-dias="-7" aria-label="Semana anterior">${icono('atras')}</button>
        <button type="button" class="redondo" data-accion="moverSemana" data-dias="7" aria-label="Semana siguiente">${icono('adelante')}</button></div></header>
    <label class="foco tinte a3"><span class="burbuja">${icono('estrella')}</span><span>El foco de la semana</span>
      <input data-campo="foco" data-lunes="${lunes}" value="${datos.semanas[lunes]?.foco ?? ''}" placeholder="Si sale una sola cosa, que sea esta" enterkeyhint="done"></label>
    <div class="siete">${fechas.map((f, i) => {
      const ps = verDia(datos, f).prioridades.filter((p) => p.texto.trim());
      const rs = reunionesDe(datos, f), as = datos.avisos.filter((a) => cae(a, f));
      return html`<button type="button" class="dia ${f === ui.hoy ? 'es-hoy' : ''}" data-accion="abrirDia" data-fecha="${f}">
        <span class="cual">${DIAS[i]}<b>${numero(f)}</b></span>
        <span class="cosas">${rs.map((r) => html`<span class="cita tinte ${r.area}"><small>${r.hora}</small> ${r.titulo}</span>`)}
          ${as.map((a) => html`<span class="suelta">${icono(a.tipo)}${a.titulo}</span>`)}
          ${ps.map((p) => html`<span class="suelta ${p.hecha ? 'hecha' : ''}">${icono('estrella')}${p.texto}</span>`)}</span></button>`;
    })}</div>
    <div class="par"><section class="tarjeta"><h2>Horas por día</h2>
        <p class="total"><b>${duracion(total)}</b> en la semana${sinPasar > 0 && html`, ${duracion(sinPasar)} sin pasar al sistema`}</p>
        <div class="columnitas">${porDia.map((x, i) => html`<div><span class="pila">${porArea(datos, x).filter((a) => a.min).map((a) => html`<i class="${a.id}" style="height:${(a.min / tope) * 100}%"></i>`)}</span>
          <small>${DIAS[i].slice(0, 3)}</small><span class="oculto">${duracion(sumaMin(x))}</span></div>`)}</div></section>
      <section class="tarjeta"><h2>Horas por área</h2>
        <ul class="por-area">${areas.map((a) => html`<li><span><i class="punto ${a.id}"></i>${a.nombre}</span><b>${a.min ? duracion(a.min) : 'Sin horas'}</b><div class="barra"><i class="${a.id}" style="width:${total ? (a.min / total) * 100 : 0}%"></i></div></li>`)}</ul></section></div>`;
}
