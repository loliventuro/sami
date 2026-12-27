import { html, icono } from '../html.js';
import { corta, duracion } from '../fechas.js';
import { ACABADOS, TAPAS } from '../datos.js';

const COLOR = { lila: 'Lila', perla: 'Perla', salvia: 'Salvia', cielo: 'Cielo', durazno: 'Durazno' };
const dia = (f, hoy) => `${corta(f)}${f.slice(0, 4) === hoy.slice(0, 4) ? '' : ` de ${f.slice(0, 4)}`}`;
export function ajustes(datos, ui) {
  const a = datos.ajustes;
  return html`<header class="titulo"><h1>Ajustes</h1></header><div class="columnas">
    <section class="tarjeta"><h2>Tu planner</h2>
      <label class="campo">Tu nombre<input data-campo="nombre" value="${a.nombre}" placeholder="Para saludarte en Hoy" autocomplete="off"></label>
      <fieldset class="tapas"><legend>Color de Sami</legend>${TAPAS.map((t) => html`<button type="button" data-accion="tapa" data-tapa="${t}" aria-pressed="${t === a.tapa ? 'true' : 'false'}"><i></i>${COLOR[t]}</button>`)}</fieldset>
      <fieldset class="acabados"><legend>Acabado</legend>${ACABADOS.map((x) => html`<button type="button" data-accion="acabado" data-valor="${x}" aria-pressed="${x === a.acabado ? 'true' : 'false'}">${{ liso: 'Liso', vidrio: 'Vidrio' }[x]}</button>`)}</fieldset>
      <label class="campo">Horas que querés cargar por día<select data-cambio="meta">${[...new Set([120, 180, 240, 300, 360, 420, 480, 540, 600, a.meta])].sort((x, y) => x - y).map((m) => html`<option value="${m}" ${m === a.meta && html`selected`}>${duracion(m)}</option>`)}</select></label>
      <h2>Nombres de las áreas</h2>
      ${datos.areas.map((x, i) => html`<label class="campo area"><i class="punto ${x.id}"></i><input data-campo="area" data-id="${x.id}" value="${x.nombre}" aria-label="Nombre del área ${i + 1}" autocomplete="off"></label>`)}
    </section>
    <div class="pila-tarjetas"><section class="tarjeta"><h2>Vacaciones</h2>
      <p class="explica">Esos días, Hoy no te reclama trabajo ni proyectos.</p>
      ${datos.vacaciones.length > 0 && html`<ul class="lista">${[...datos.vacaciones].sort((x, y) => x.desde.localeCompare(y.desde)).map((v) => html`<li><button type="button" class="dos" data-accion="ficha" data-ficha="vacaciones" data-id="${v.id}">Del ${dia(v.desde, ui.hoy)} al ${dia(v.hasta, ui.hoy)}</button></li>`)}</ul>`}
      <button type="button" class="suave" data-accion="ficha" data-ficha="vacaciones">${icono('mas')}Agregar vacaciones</button></section>
    <section class="tarjeta"><h2>Tus datos</h2>
      <p class="explica">Todo lo que escribís queda solo en este iPad. Si borrás la app, se borra también. Por eso conviene guardar una copia cada tanto, en Archivos o donde prefieras.</p>
      <p class="vacio">${a.ultimaCopia ? `Última copia: ${corta(a.ultimaCopia)}.` : 'Todavía no guardaste ninguna copia.'}</p>
      <div class="botones"><button type="button" class="lleno" data-accion="exportar">Guardar una copia</button>
        <button type="button" class="suave" data-accion="elegirCopia">Recuperar una copia</button></div>
      <input type="file" id="copia" accept=".json,application/json" hidden data-cambio="copia"></section></div></div>`;
}
