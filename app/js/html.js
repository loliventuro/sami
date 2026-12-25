// Plantillas que escapan solas: lo que se escribe en la app nunca se interpreta como código.
class Seguro { constructor(s) { this.s = s; } toString() { return this.s; } }
const ENT = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const pasar = (v) => {
  if (v instanceof Seguro) return v.s;
  if (Array.isArray(v)) return v.map(pasar).join('');
  if (v === null || v === undefined || v === false) return '';
  return String(v).replace(/[&<>"']/g, (c) => ENT[c]);
};
export const html = (partes, ...vs) => new Seguro(partes.reduce((t, p, i) => t + pasar(vs[i - 1]) + p));

const TRAZOS = {
  mas: 'M12 5v14M5 12h14', tilde: 'M5 12.5l4.5 4.5L19 7.5', atras: 'M15 5l-7 7 7 7', adelante: 'M9 5l7 7-7 7',
  cruz: 'M6 6l12 12M18 6L6 18', calendario: 'M4 6h16v14H4zM4 10.5h16M8.5 3v5M15.5 3v5',
  cumple: 'M4 20h16v-7H4zM4 16.5c2.7 2 5.3-2 8 0s5.300-2 8 0M12 13V9M12 6.500V5',
  vacuna: 'M14 4l6 6M17 7l-9.500 9.500-3-3L14 4M6 15l-3 6M10 8l3 3',
  ejercicio: 'M3 12h18M6 7.500v9M18 7.500v9M9 9.500v5M15 9.500v5', otro: 'M6 17V11a6 6 0 0 1 12 0v6l1.500 1.500h-15zM10.500 21h3',
};
export const icono = (n) => html`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${TRAZOS[n]}"/></svg>`;
export const tilde = (hecha, etiqueta, attrs) =>
  html`<button type="button" class="tilde" role="checkbox" aria-checked="${hecha ? 'true' : 'false'}" aria-label="${etiqueta}" ${attrs}>${icono('tilde')}</button>`;
