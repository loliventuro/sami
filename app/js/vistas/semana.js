import { html, icono } from '../html.js';
import { DIAS, corta, duracion, lunesDe, numero, semanaDe } from '../fechas.js';
import { cae, horasDe, porArea, reunionesDe, sumaMin } from '../reglas.js';
import { verDia } from '../datos.js';

export function semana(datos, ui) {
  const fechas = semanaDe(ui.semana), lunes = fechas[0], hs = horasDe(datos, fechas);
  const areas = porArea(datos, hs), tope = Math.max(60, ...areas.map((a) => a.min));
  const sinPasar = sumaMin(hs.filter((h) => !h.pasada));
  return html`<header class="titulo"><h1>Semana</h1><p>Del ${corta(lunes)} al ${corta(fechas[6])}</p>
      <div class="pasar"><button type="button" class="redondo" data-accion="moverSemana" data-dias="-7" aria-label="Semana anterior">${icono('atras')}</button>
        ${lunes !== lunesDe(ui.hoy) && html`<button type="button" class="suave" data-accion="irSemana">Esta semana</button>`}
        <button type="button" class="redondo" data-accion="moverSemana" data-dias="7" aria-label="Semana siguiente">${icono('adelante')}</button></div></header>
    <label class="foco"><span>El foco de la semana</span>
      <input data-campo="foco" data-lunes="${lunes}" value="${datos.semanas[lunes]?.foco ?? ''}" placeholder="Si sale una sola cosa, que sea esta" enterkeyhint="done"></label>
    <div class="siete">${fechas.map((f, i) => {
      const ps = verDia(datos, f).prioridades.filter((p) => p.texto.trim()), min = sumaMin(horasDe(datos, [f]));
      const rs = reunionesDe(datos, f), as = datos.avisos.filter((a) => cae(a, f));
      return html`<button type="button" class="dia ${f === ui.hoy ? 'es-hoy' : ''}" data-accion="abrirDia" data-fecha="${f}">
        <span class="cual"><b>${numero(f)}</b>${DIAS[i]}</span>
        <span class="cosas">${rs.map((r) => html`<span class="cita ${r.area}"><small>${r.hora}</small> ${r.titulo}</span>`)}
          ${as.map((a) => html`<span class="cita aviso">${icono(a.tipo)}${a.titulo}</span>`)}
          ${ps.map((p) => html`<span class="${p.hecha ? 'hecha' : ''}">${p.texto}</span>`)}</span>
        <span class="pie">${min > 0 && duracion(min)}</span></button>`;
    })}</div>
    <section><h2>Horas por área</h2>
      <p class="total"><b>${duracion(sumaMin(hs))}</b> en la semana${sinPasar > 0 && html`, ${duracion(sinPasar)} sin pasar al sistema`}</p>
      <div class="barras">${areas.map((a) => html`<span>${a.nombre}</span><div><i class="${a.id}" style="width:${(a.min / tope) * 100}%"></i></div><b>${a.min ? duracion(a.min) : 'Sin horas'}</b>`)}</div></section>`;
}
