// Lo que dice Hoy en vacaciones, en lugar del resumen.
import { html } from '../html.js';
import { diaEscrito, sumar } from '../fechas.js';
import { alVolver, vuelta } from '../reglas.js';
import { cuando } from './proyectos.js';

const FILAS = 5;
const nombre = (datos, t) => { const p = datos.proyectos.find((x) => x.id === t.proyecto); return p ? `${p.nombre}: ${t.texto}` : t.texto; };

export function descanso(datos, ui) {
  const f = ui.fecha, esHoy = f === ui.hoy, vuelve = vuelta(datos, f), espera = alVolver(datos, f), resto = espera.length - FILAS;
  return html`<p>${esHoy ? `Estás de vacaciones hasta el ${diaEscrito(sumar(vuelve, -1), f)}.` : 'Ese día estás de vacaciones.'}</p>
    <div class="tarjeta resumen"><div><h2>${esHoy ? 'Hoy descansá' : 'Vacaciones'}</h2><p class="vacio">Lo del trabajo y los proyectos te espera el ${diaEscrito(vuelve, f)}.</p></div>
      <div><button type="button" class="suave" data-accion="completo">Ver el día completo</button></div></div>
    ${espera.length > 0 && html`<div class="tarjeta espera"><h2>Cuando vuelvas</h2><ul class="lista">${espera.slice(0, FILAS).map((t) => html`<li><button type="button" class="dos" data-accion="ficha" data-ficha="tarea" data-id="${t.id}"><span>${nombre(datos, t)}</span><small>${cuando(t.fecha, ui.hoy)}</small></button></li>`)}</ul>
      ${resto > 0 && html`<p class="vacio">Y ${resto} más</p>`}</div>`}`;
}
