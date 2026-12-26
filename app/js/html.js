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
  hoy: 'M4 11l8-7 8 7v8.500a1 1 0 0 1-1 1h-4.500v-6h-5v6H5a1 1 0 0 1-1-1z', semana: 'M4 6h16v14H4zM4 10.500h16M8.500 3v5M15.500 3v5M8 14.500h3M13 14.500h3',
  areas: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', rutinas: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400',
  notas: 'M6 3.500h12v17H6zM9.500 8h5M9.500 12h5M9.500 16h2.500', avisos: 'M6 17V11a6 6 0 0 1 12 0v6l1.500 1.500h-15zM10.500 21h3', ajustes: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5',
  reloj: 'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM12 7.500V12l3 2', estrella: 'M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z',
  mas: 'M12 5v14M5 12h14', tilde: 'M5 12.5l4.5 4.5L19 7.5', atras: 'M15 5l-7 7 7 7', adelante: 'M9 5l7 7-7 7',
  cruz: 'M6 6l12 12M18 6L6 18', calendario: 'M4 6h16v14H4zM4 10.5h16M8.5 3v5M15.5 3v5',
  cumple: 'M4 20h16v-7H4zM4 16.5c2.7 2 5.3-2 8 0s5.300-2 8 0M12 13V9M12 6.500V5',
  vacuna: 'M14 4l6 6M17 7l-9.500 9.500-3-3L14 4M6 15l-3 6M10 8l3 3',
  ejercicio: 'M3 12h18M6 7.500v9M18 7.500v9M9 9.500v5M15 9.500v5', otro: 'M6 17V11a6 6 0 0 1 12 0v6l1.500 1.500h-15zM10.500 21h3',
};
export const icono = (n) => html`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${TRAZOS[n]}"/></svg>`;
export const tilde = (hecha, etiqueta, attrs) =>
  html`<button type="button" class="tilde" role="checkbox" aria-checked="${hecha ? 'true' : 'false'}" aria-label="${etiqueta}" ${attrs}>${icono('tilde')}</button>`;
