// Cuentas que se derivan de los datos. No guarda ni dibuja nada.
import { aMinutos, diaSemana, distancia, sumar } from './fechas.js';

export const sumaMin = (hs) => hs.reduce((t, h) => t + h.min, 0);
export const horasDe = (datos, fechas) => datos.horas.filter((h) => fechas.includes(h.fecha));
export const porArea = (datos, hs) =>
  datos.areas.map((a) => ({ ...a, min: sumaMin(hs.filter((h) => h.area === a.id)) }));
export const reunionesDe = (datos, f) =>
  datos.reuniones.filter((r) => r.fecha === f).sort((a, b) => a.hora.localeCompare(b.hora));

/** Las tareas para una fecha: primero las que faltan. */
export const tareasDe = (datos, f) => datos.tareas.filter((t) => t.fecha === f).sort((a, b) => a.hecha - b.hecha);

/** Separa las reuniones de un día según la hora. */
export function partir(reuniones, ahora) {
  const ini = (r) => aMinutos(r.hora), fin = (r) => ini(r) + r.dur;
  return { terminadas: reuniones.filter((r) => fin(r) <= ahora), enCurso: reuniones.filter((r) => ini(r) <= ahora && fin(r) > ahora), siguen: reuniones.filter((r) => ini(r) > ahora) };
}

/** Ubica las reuniones de un día en columnas para que dos a la misma hora no se tapen. */
export function ubicar(reuniones) {
  let grupo = [], finales = [];
  return reuniones.map((r) => {
    const ini = aMinutos(r.hora), fin = Math.max(ini + 60, Math.min(1440, ini + r.dur)); // menos de una hora no se puede tocar con el dedo
    if (finales.every((f) => f <= ini)) { grupo = []; finales = []; } // nada en curso: vuelve a usar todo el ancho
    let carril = finales.findIndex((f) => f <= ini);
    if (carril < 0) carril = finales.length;
    finales[carril] = fin;
    const b = { ...r, ini, fin, carril };
    grupo.push(b);
    for (const x of grupo) x.carriles = finales.length;
    return b;
  });
}
/** Qué horas mostrar: de 8 a 20, o más si hay algo antes o después. */
export const horario = (bloques) => [Math.min(8, ...bloques.map((b) => Math.floor(b.ini / 60))), Math.max(20, ...bloques.map((b) => Math.ceil(b.fin / 60)))];

function enAnio(fecha, anio) {
  const bisiesto = new Date(Date.UTC(anio, 1, 29)).getUTCMonth() === 1;
  const md = fecha.slice(5);
  return `${anio}-${md === '02-29' && !bisiesto ? '02-28' : md}`;
}

/** ¿El aviso cae en esta fecha? */
export function cae(aviso, f) {
  if (f < aviso.fecha) return false;
  if (aviso.repite === 'anual') return enAnio(aviso.fecha, Number(f.slice(0, 4))) === f;
  if (aviso.repite === 'semanal') return aviso.dias.includes(diaSemana(f));
  return aviso.fecha === f;
}

/** Próxima vez, contando el mismo día. Un aviso único que ya pasó devuelve su fecha. */
export function proxima(aviso, desde) {
  if (aviso.repite === 'no') return aviso.fecha;
  const d = desde > aviso.fecha ? desde : aviso.fecha;
  if (aviso.repite === 'anual') {
    const anio = Number(d.slice(0, 4)), este = enAnio(aviso.fecha, anio);
    return este >= d ? este : enAnio(aviso.fecha, anio + 1);
  }
  for (let i = 0; i < 7; i++) if (cae(aviso, sumar(d, i))) return sumar(d, i);
  return null;
}

/** Lo que hay que mostrar en Hoy: lo de ese día, lo que se acerca y lo vencido sin hacer. */
export function avisosPara(datos, f) {
  return datos.avisos.flatMap((a) => {
    const cuando = proxima(a, f);
    if (!cuando) return [];
    const faltan = distancia(f, cuando), hecho = a.hechos.includes(cuando);
    if (faltan > a.antes) return [];
    if (faltan !== 0 && hecho) return [];
    return [{ ...a, cuando, faltan, hecho }];
  }).sort((x, y) => x.faltan - y.faltan || x.hora.localeCompare(y.hora));
}

/** Resume lo que viaja al Calendario, para saber si cambió después de pasarlo. */
export const firma = (a) => JSON.stringify([a.titulo, a.fecha, a.hora, a.repite, a.dias, a.antes]);
