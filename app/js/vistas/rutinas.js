import { html, icono, tilde } from '../html.js';
import { verDia } from '../datos.js';

const TEXTOS = {
  manana: ['Mañana', 'Para empezar el día. Se marca acá o en Hoy.'],
  reunion: ['Reunión', 'Aparece en las notas de cada reunión, para marcarla ahí.'],
  fin: ['Fin de jornada', 'Para cerrar el día. Se marca acá o en Hoy.'],
};
const TINTE = { manana: 'a3', reunion: 'a1', fin: 'a2' };
export function rutinas(datos, ui) {
  const hechos = verDia(datos, ui.hoy).rutinas;
  return html`<header class="titulo"><h1>Rutinas</h1><p>Cada mañana arrancan sin marcar</p></header>
    <div class="tres">${Object.entries(TEXTOS).map(([cual, [nombre, ayuda]]) => html`<section class="tarjeta tinte ${TINTE[cual]}"><h2>${nombre}</h2><p class="vacio">${ayuda}</p>
      <ul class="lista pastillas">${datos.rutinas[cual].map((p) => html`<li class="fila">
        ${cual === 'reunion' ? html`<i class="punto suelto"></i>` : tilde(hechos[cual].includes(p.id), p.texto, html`data-accion="rutina" data-cual="${cual}" data-id="${p.id}" data-fecha="${ui.hoy}"`)}
        <textarea rows="1" class="alto" data-campo="paso" data-cual="${cual}" data-id="${p.id}" aria-label="Paso de ${nombre}" enterkeyhint="done">${p.texto}</textarea>
        <button type="button" class="redondo chico" data-accion="borrarPaso" data-cual="${cual}" data-id="${p.id}" aria-label="Borrar paso: ${p.texto}">${icono('cruz')}</button></li>`)}</ul>
      <form class="renglon" data-form="pasoNuevo" data-cual="${cual}"><input name="texto" aria-label="Paso nuevo en ${nombre}" placeholder="Escribir un paso" enterkeyhint="done" autocomplete="off"><button class="suave">Agregar</button></form></section>`)}</div>`;
}
