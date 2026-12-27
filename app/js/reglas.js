// Cuentas que se derivan de los datos. No guarda ni dibuja nada.
import { aMinutos, diaSemana, distancia, sumar } from './fechas.js';
import { verDia } from './datos.js';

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

// ---------------------------------------------------------------- lo que Sami se adelanta a decir
const FIN_DEL_DIA = 18 * 60, HUECO_MINIMO = 30, TRABAJO = 'a1';
export const momento = (ahora) => (ahora < 13 * 60 ? 'manana' : ahora < FIN_DEL_DIA ? 'dia' : 'fin');

/** Las reuniones de un día vistas desde una hora, y el primer hueco después de la actual o la próxima. */
export function panorama(reuniones, ahora) {
  const { enCurso, siguen } = partir(reuniones, ahora), quedan = [...enCurso, ...siguen];
  let libre = null;
  if (quedan.length) {
    let desde = 0, hasta = null;
    for (const r of quedan) {
      const ini = aMinutos(r.hora);
      if (desde && ini - desde >= HUECO_MINIMO) { hasta = ini; break; }
      desde = Math.max(desde, ini + r.dur);
    }
    if (hasta !== null || 1440 - desde >= HUECO_MINIMO) libre = { desde, hasta };
  }
  return { total: reuniones.length, faltan: siguen.length, enCurso: enCurso[0] ?? null, proxima: siguen[0] ?? null, libre };
}

const vencidas = (datos, hoy) => datos.tareas.filter((t) => !t.hecha && t.fecha && t.fecha < hoy).sort((a, b) => a.fecha.localeCompare(b.fecha));
const comoTarea = (t, hoy) => ({ tipo: 'tarea', id: t.id, texto: t.texto, faltan: distancia(hoy, t.fecha) });
const sinHacer = (datos, f) => verDia(datos, f).prioridades.map((p, i) => ({ ...p, texto: p.texto.trim(), i })).filter((p) => p.texto && !p.hecha);

/** Por dónde empezar: lo más vencido, lo de hoy, las prioridades. */
export function porDonde(datos, hoy) {
  const t = vencidas(datos, hoy)[0] ?? tareasDe(datos, hoy).find((x) => !x.hecha);
  if (t) return comoTarea(t, hoy);
  const p = sinHacer(datos, hoy)[0];
  return p ? { tipo: 'prioridad', i: p.i, texto: p.texto, faltan: null } : null;
}

/** Lo que se está pasando: tareas y avisos vencidos, y horas de días anteriores sin pasar al sistema del trabajo. */
export function pasando(datos, hoy) {
  const horas = datos.horas.filter((h) => h.area === TRABAJO && !h.pasada && h.fecha < hoy);
  return [
    ...vencidas(datos, hoy).map((t) => comoTarea(t, hoy)),
    ...avisosPara(datos, hoy).filter((a) => a.faltan < 0 && !a.hecho).map((a) => ({ tipo: 'aviso', id: a.id, texto: a.titulo, faltan: a.faltan })),
    ...(horas.length ? [{ tipo: 'horas', min: sumaMin(horas), fecha: horas.map((h) => h.fecha).sort()[0] }] : []),
  ];
}

/** A qué día pasa lo de hoy: mañana, o el día de la vuelta si mañana es de vacaciones. */
export const siguiente = (datos, hoy) => vuelta(datos, sumar(hoy, 1));
/** Lo de hoy que quedó sin hacer y todavía no está en el día al que pasa. */
export function quedo(datos, hoy) {
  const manana = verDia(datos, siguiente(datos, hoy)).prioridades.map((p) => p.texto.trim());
  return { prioridades: sinHacer(datos, hoy).filter((p) => !manana.includes(p.texto)).map(({ i, texto }) => ({ i, texto })), tareas: tareasDe(datos, hoy).filter((t) => !t.hecha) };
}

// ---------------------------------------------------------------- proyectos y vacaciones
const PERSONAL = 'a4', FILA_SIN_FECHA = '9999-99-99';
const porFecha = (a, b) => (a.fecha ?? FILA_SIN_FECHA).localeCompare(b.fecha ?? FILA_SIN_FECHA);

/** Lo que falta de un proyecto, lo más cercano primero. El primero es el próximo paso. */
export const pendientesDe = (datos, id) => datos.tareas.filter((t) => t.proyecto === id && !t.hecha).sort(porFecha);

/** La fecha clave más cercana que no pasó. Un mes cuenta hasta que termina, y va después de sus días. */
export function fechaCercana({ fechas }, hoy) {
  const orden = (f) => (f.cuando === null ? FILA_SIN_FECHA : f.cuando.length === 7 ? `${f.cuando}-99` : f.cuando);
  return fechas.filter((f) => orden(f) >= hoy).sort((a, b) => orden(a).localeCompare(orden(b)))[0] ?? null;
}
/** Lo que se sabe de una tarea y el proyecto al que pertenece, en una línea. */
export const conProyecto = (datos, t, dato) => [dato, datos.proyectos.find((p) => p.id === t.proyecto)?.nombre].filter(Boolean).join(' · ');
/** Las fechas clave con día exacto que caen en esta fecha. */
export const clavesDe = (datos, f) => datos.proyectos.flatMap((p) => p.fechas.filter((x) => x.cuando === f).map((x) => ({ ...x, proyecto: p })));

export const enVacaciones = (datos, f) => datos.vacaciones.find((v) => v.desde <= f && f <= v.hasta) ?? null;
/** El primer día que no es de vacaciones, desde esta fecha. */
export function vuelta(datos, f) {
  for (let v; (v = enVacaciones(datos, f));) f = sumar(v.hasta, 1);
  return f;
}
/** En vacaciones espera todo, menos lo personal que no es de un proyecto. */
export const espera = (t) => Boolean(t.proyecto) || t.area !== PERSONAL;
/** Lo que espera a la vuelta: lo vencido y lo de los primeros siete días. */
export function alVolver(datos, f) {
  const tope = sumar(vuelta(datos, f), 6);
  return datos.tareas.filter((t) => !t.hecha && espera(t) && t.fecha && t.fecha <= tope).sort(porFecha);
}
