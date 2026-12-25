// Arma el evento que entiende el Calendario del iPad.
import { aHora, aMinutos } from './fechas.js';
import { proxima } from './reglas.js';

const DIAS_ICS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
const escapar = (s) => s.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');

/** El formato pide renglones de hasta 75 bytes, sin partir una letra. */
function doblar(renglon) {
  const largo = new TextEncoder();
  const partes = [''];
  for (const letra of renglon) {
    const tope = partes.length === 1 ? 75 : 74;
    if (largo.encode(partes.at(-1) + letra).length > tope) partes.push('');
    partes[partes.length - 1] += letra;
  }
  return partes.join('\r\n ');
}

function regla(a) {
  if (a.repite === 'semanal') return [`RRULE:FREQ=WEEKLY;BYDAY=${a.dias.map((d) => DIAS_ICS[d]).join(',')}`];
  if (a.repite !== 'anual') return [];
  // El 29 de febrero cae en el último día del mes los años que no lo tienen.
  return [a.fecha.endsWith('-02-29') ? 'RRULE:FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=-1' : 'RRULE:FREQ=YEARLY'];
}

export function evento(aviso, desde, ahora = new Date()) {
  const dia = proxima(aviso, desde).replaceAll('-', '');
  const ini = aMinutos(aviso.hora), fin = Math.min(ini + 30, 1439);
  const hora = (m) => `${dia}T${aHora(m).replace(':', '')}00`;
  const titulo = escapar(aviso.titulo);
  const alarma = (cuando) => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${titulo}`, `TRIGGER:${cuando}`, 'END:VALARM'];
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sami//Planner//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT', `UID:${aviso.id}@sami`,
    `DTSTAMP:${ahora.toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART:${hora(ini)}`, `DTEND:${hora(fin)}`, `SUMMARY:${titulo}`,
    ...regla(aviso), ...alarma('PT0M'), ...(aviso.antes ? alarma(`-P${aviso.antes}D`) : []),
    'END:VEVENT', 'END:VCALENDAR',
  ].map(doblar).join('\r\n') + '\r\n';
}
