// Las ilustraciones y los gráficos. Todo dibujado acá: no se baja nada de afuera.
import { html } from './html.js';

// Cada dibujo lleva sus propios degradés: si compartieran nombre, al ocultar uno el otro pierde el color.
const cabeza = (n) => html`
  <path d="M27 42C10 40 5 62 11 80c3 9 15 9 19 0 5-12 7-26 7-34z" fill="url(#${n}-oreja)"/><path d="M93 42c17-2 22 20 16 38-3 9-15 9-19 0-5-12-7-26-7-34z" fill="url(#${n}-oreja)"/>
  <path d="M60 18c-27 0-40 19-40 42 0 22 16 35 40 35s40-13 40-35c0-23-13-42-40-42z" fill="url(#${n}-pelo)"/>
  <path d="M60 18c-17 0-28 8-34 19 0 17 7 28 19 28 11 0 14-9 14-22z" fill="#c98d62" opacity=".55"/>
  <ellipse cx="60" cy="74" rx="21" ry="16" fill="#fffaf3"/>
  <circle cx="42" cy="57" r="5.500" fill="#332433"/><circle cx="78" cy="57" r="5.500" fill="#332433"/><circle cx="44" cy="55" r="1.800" fill="#fff"/><circle cx="80" cy="55" r="1.800" fill="#fff"/>
  <ellipse cx="32" cy="70" rx="6.500" ry="4.500" fill="#ff9fb4" opacity=".6"/><ellipse cx="88" cy="70" rx="6.500" ry="4.500" fill="#ff9fb4" opacity=".6"/>
  <path d="M55 82c0 10 10 10 10 0z" fill="#f4708f"/><path d="M49 78c3 5 9 5 11 0 2 5 8 5 11 0" fill="none" stroke="#332433" stroke-width="2.500" stroke-linecap="round"/>
  <ellipse cx="60" cy="68" rx="7" ry="5" fill="#332433"/><ellipse cx="58" cy="66.500" rx="2.200" ry="1.300" fill="#fff" opacity=".7"/>`;
const tonos = (n) => html`<defs><radialGradient id="${n}-pelo" cx=".4" cy=".25" r=".85"><stop offset="0" stop-color="#ffeed8"/><stop offset="1" stop-color="#eec59b"/></radialGradient>
  <linearGradient id="${n}-oreja" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9794f"/><stop offset="1" stop-color="#93583a"/></linearGradient></defs>`;
export const carita = html`<svg class="carita" viewBox="0 10 120 90" aria-hidden="true">${tonos('carita')}${cabeza('carita')}</svg>`;
export const perro = html`<svg class="perro" viewBox="0 10 120 142" aria-hidden="true">${tonos('perro')}
  <path d="M92 128c16 2 24-10 19-21-3-6-10-3-9 3 1 7-4 9-12 8z" fill="#eec59b"/><path d="M60 82c-24 0-34 24-34 46 0 15 13 21 34 21s34-6 34-21c0-22-10-46-34-46z" fill="url(#perro-pelo)"/>
  <ellipse cx="60" cy="122" rx="17" ry="22" fill="#fffaf3"/><ellipse cx="42" cy="143" rx="14" ry="8" fill="#ffeed8"/><ellipse cx="78" cy="143" rx="14" ry="8" fill="#ffeed8"/>
  <path d="M34 91c14 11 38 11 52 0l2 7c-15 12-41 12-56 0z" fill="var(--acento)"/><circle cx="60" cy="106" r="6" fill="#ffd45e"/>${cabeza('perro')}</svg>`;

/** Anillo con una parte por área. `base` es la vuelta completa. */
export function anillo(partes, base) {
  const L = 2 * Math.PI * 42;
  let desde = 0;
  return html`<svg class="anillo" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" class="fondo"/>${partes.filter((p) => p.min).map((p) => {
    const largo = (p.min / base) * L, ini = desde;
    desde += largo;
    return html`<circle cx="50" cy="50" r="42" class="${p.id}" stroke-dasharray="${Math.max(1, largo - 2)} ${L}" stroke-dashoffset="${-ini}"/>`;
  })}</svg>`;
}
