// Los gráficos.
import { html } from './html.js';

/** Anillo con una parte por área. `base` es la vuelta completa. */
export function anillo(partes, base) {
  const L = 2 * Math.PI * 44;
  let desde = 0;
  return html`<svg class="anillo" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" class="fondo"/>${partes.filter((p) => p.min).map((p) => {
    const largo = (p.min / base) * L, ini = desde;
    desde += largo;
    return html`<circle cx="50" cy="50" r="44" class="${p.id}" stroke-dasharray="${Math.max(1, largo - 2)} ${L}" stroke-dashoffset="${-ini}"/>`;
  })}</svg>`;
}
