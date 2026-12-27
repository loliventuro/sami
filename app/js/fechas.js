// Fechas como texto 'AAAA-MM-DD'. La cuenta se hace en UTC para que un cambio
// de horario nunca corra un día.
export const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
  'septiembre', 'octubre', 'noviembre', 'diciembre'];

const dos = (n) => String(n).padStart(2, '0');
const aUTC = (f) => new Date(`${f}T00:00:00Z`);
const deUTC = (d) => d.toISOString().slice(0, 10);

export const esFecha = (f) =>
  typeof f === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f) && !Number.isNaN(+aUTC(f)) && deUTC(aUTC(f)) === f;
export const esMes = (m) => typeof m === 'string' && m.length === 7 && esFecha(`${m}-01`);
export const esHora = (h) => typeof h === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(h);

export const hoy = (d = new Date()) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
export const minutosAhora = (d = new Date()) => d.getHours() * 60 + d.getMinutes();

export function sumar(f, dias) {
  const d = aUTC(f);
  d.setUTCDate(d.getUTCDate() + dias);
  return deUTC(d);
}
export const distancia = (desde, hasta) => Math.round((aUTC(hasta) - aUTC(desde)) / 86400000);
export const diaSemana = (f) => (aUTC(f).getUTCDay() + 6) % 7; // 0 = lunes
export const lunesDe = (f) => sumar(f, -diaSemana(f));
export const semanaDe = (f) => Array.from({ length: 7 }, (_, i) => sumar(lunesDe(f), i));
/** Todos los días que se ven en la hoja del mes, de lunes a domingo. */
export function mesEntero(f) {
  const primero = `${f.slice(0, 8)}01`, lunes = lunesDe(primero), fin = sumar(moverMes(f, 1), -1);
  return Array.from({ length: distancia(lunes, sumar(lunesDe(fin), 6)) + 1 }, (_, i) => sumar(lunes, i));
}
export function moverMes(f, cuantos) {
  const d = aUTC(`${f.slice(0, 8)}01`);
  d.setUTCMonth(d.getUTCMonth() + cuantos);
  return deUTC(d);
}
export const numero = (f) => Number(f.slice(8));
export const mes = (f) => MESES[Number(f.slice(5, 7)) - 1];
export const corta = (f) => `${numero(f)} de ${mes(f)}`;

/** 'lunes 9', o 'lunes 9 de marzo' si no es del mismo mes que la fecha desde la que se mira. */
export const diaEscrito = (f, ref) => `${DIAS[diaSemana(f)]} ${f.slice(0, 7) === ref.slice(0, 7) ? numero(f) : corta(f)}`;

export const aMinutos = (h) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3));
export const aHora = (m) => `${dos(Math.floor(m / 60))}:${dos(m % 60)}`;
export function duracion(m) {
  const h = Math.floor(m / 60), r = m % 60;
  if (!h) return `${r} min`;
  return r ? `${h} h ${r} min` : `${h} h`;
}
export function cuanFalta(dias) {
  if (dias === 0) return 'Hoy';
  if (dias === 1) return 'Mañana';
  if (dias === -1) return 'Era ayer';
  return dias > 0 ? `En ${dias} días` : `Hace ${-dias} días`;
}
