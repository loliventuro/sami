import { html, icono } from '../html.js';
import { DIAS, corta, cuanFalta, distancia } from '../fechas.js';
import { firma, proxima } from '../reglas.js';

export const NOMBRES = { cumple: 'Cumpleaños', vacuna: 'Vacunas de los perros', ejercicio: 'Ejercicio', otro: 'Otros' };

const TINTE = { cumple: 'a2', vacuna: 'a4', ejercicio: 'a3', otro: 'a1' };

function cuando(a, hoy) {
  if (a.repite === 'semanal') return `Los ${a.dias.map((d) => DIAS[d]).join(', ')} a las ${a.hora}`;
  const p = proxima(a, hoy);
  const hecho = a.repite === 'no' && a.hechos.includes(p);
  return `${corta(p)}${a.repite === 'anual' ? ', todos los años' : ''}. ${hecho ? 'Hecho' : cuanFalta(distancia(hoy, p))}`;
}

export function avisos(datos, ui) {
  return html`<header class="titulo"><h1>Avisos</h1>
      <div class="pasar"><button type="button" class="lleno" data-accion="ficha" data-ficha="aviso">${icono('mas')}Agregar aviso</button></div></header>
    <p class="explica">Los ves en Hoy cuando se acercan. Para que además suene el iPad con Sami cerrado, pasalos al Calendario.</p>
    <div class="areas">${Object.entries(NOMBRES).map(([tipo, nombre]) => {
      const suyos = datos.avisos.filter((a) => a.tipo === tipo)
        .sort((a, b) => (proxima(a, ui.hoy) ?? '').localeCompare(proxima(b, ui.hoy) ?? ''));
      return html`<section class="tarjeta tinte ${TINTE[tipo]}"><h2><span class="burbuja">${icono(tipo)}</span>${nombre}</h2>
        ${suyos.length === 0 ? html`<button type="button" class="suave" data-accion="ficha" data-ficha="aviso" data-tipo="${tipo}">${icono('mas')}Agregar</button>`
          : html`<ul class="lista pastillas">${suyos.map((a) => {
            const cambio = a.pasado && a.pasado !== firma(a);
            return html`<li class="fila"><button type="button" class="texto" data-accion="ficha" data-ficha="aviso" data-id="${a.id}"><span>${a.titulo}</span><small>${cuando(a, ui.hoy)}</small>
              ${cambio && html`<small class="vencido">Lo cambiaste después de pasarlo. Volvé a pasarlo y borrá el anterior del Calendario.</small>`}</button>
              <button type="button" class="suave" data-accion="alCalendario" data-id="${a.id}">${icono(a.pasado && !cambio ? 'tilde' : 'calendario')}${a.pasado && !cambio ? 'Pasado' : 'Al Calendario'}</button></li>`;
          })}</ul>`}</section>`;
    })}</div>`;
}
