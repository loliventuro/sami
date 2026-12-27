import { html, tilde } from '../html.js';
import { corta, duracion, semanaDe } from '../fechas.js';
import { conProyecto, horasDe, sumaMin } from '../reglas.js';

export function areas(datos, ui) {
  const semana = horasDe(datos, semanaDe(ui.hoy));
  return html`<header class="titulo"><h1>Áreas</h1></header>
    <div class="areas">${datos.areas.map((a) => {
      const suyas = datos.tareas.filter((t) => t.area === a.id), pend = suyas.filter((t) => !t.hecha).sort((x, y) => (x.fecha ?? '9').localeCompare(y.fecha ?? '9')), hechas = suyas.filter((t) => t.hecha);
      const min = sumaMin(semana.filter((h) => h.area === a.id));
      const fila = (t) => html`<li class="fila">${tilde(t.hecha, `Hecha: ${t.texto}`, html`data-accion="tarea" data-id="${t.id}"`)}
        <button type="button" class="texto ${t.hecha ? 'hecha' : ''}" data-accion="ficha" data-ficha="tarea" data-id="${t.id}"><span>${t.texto}</span>${(t.fecha || t.proyecto) && html`<small class="${!t.hecha && t.fecha && t.fecha < ui.hoy ? 'vencido' : ''}">${conProyecto(datos, t, t.fecha && corta(t.fecha))}</small>`}</button></li>`;
      return html`<section class="tarjeta tinte ${a.id}"><h2>${a.nombre}</h2>
        <p class="vacio">${pend.length === 0 ? 'Sin tareas pendientes' : pend.length === 1 ? '1 tarea pendiente' : `${pend.length} tareas pendientes`}${min > 0 && `, ${duracion(min)} esta semana`}</p>
        <ul class="lista">${pend.map(fila)}</ul>
        <form class="renglon" data-form="tareaNueva" data-area="${a.id}"><input name="texto" aria-label="Tarea nueva en ${a.nombre}" placeholder="Escribir una tarea" enterkeyhint="done" autocomplete="off"><button class="suave">Agregar</button></form>
        ${hechas.length > 0 && html`<details ${ui.abiertas.has(a.id) && html`open`} data-area="${a.id}"><summary>${hechas.length === 1 ? '1 hecha' : `${hechas.length} hechas`}</summary><ul class="lista">${hechas.map(fila)}</ul></details>`}
      </section>`;
    })}</div>`;
}
