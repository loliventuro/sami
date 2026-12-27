// Única puerta a lo que se guarda. Nada fuera de este archivo toca el almacén.
import { esFecha, esHora, esMes } from './fechas.js';

export const CLAVE = 'sami.datos';
export const CLAVE_ROTA = 'sami.datos.ilegibles';
export const TAPAS = ['lila', 'perla', 'salvia', 'cielo', 'durazno'];
export const ACABADOS = ['vidrio', 'liso'];
export const MOMENTOS = ['manana', 'reunion', 'fin'];
export const TIPOS_AVISO = ['cumple', 'vacuna', 'ejercicio', 'otro'];

export const ESTADOS = ['preparacion', 'marcha', 'pausa', 'terminado'];

export const nuevoId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

const paso = (id, texto) => ({ id, texto });

export function inicial() {
  return {
    version: 1,
    ajustes: { nombre: '', tapa: 'lila', acabado: 'vidrio', luz: 'plena', meta: 480, ultimaCopia: null },
    areas: ['Trabajo', 'Desarrollo', 'Proyectos propios', 'Personal'].map((nombre, i) => ({ id: `a${i + 1}`, nombre })),
    dias: {},
    semanas: {},
    reuniones: [],
    horas: [],
    tareas: [],
    notas: [],
    avisos: [],
    proyectos: [],
    vacaciones: [],
    rutinas: {
      manana: [paso('m1', 'Mirar las reuniones de hoy'), paso('m2', 'Elegir las tres prioridades'), paso('m3', 'Revisar los avisos')],
      reunion: [paso('r1', 'Tener claro para qué es'), paso('r2', 'Anotar lo que se decide'), paso('r3', 'Cerrar con próximos pasos')],
      fin: [paso('f1', 'Cargar las horas'), paso('f2', 'Pasar las horas al sistema'), paso('f3', 'Dejar lista la mañana siguiente')],
    },
  };
}

const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const lista = (x) => (Array.isArray(x) ? x : []);
const txt = (x) => (typeof x === 'string' ? x : '');
const ent = (x, min, max, def) => (Number.isInteger(x) && x >= min && x <= max ? x : def);
const id = (x) => (typeof x === 'string' && x ? x : nuevoId());
const ids = (x) => lista(x).filter((i) => typeof i === 'string');

/** Sólo una dirección https se puede tocar como enlace: otra cosa podría ejecutar código. */
export const esEnlace = (x) => typeof x === 'string' && x.startsWith('https://') && URL.canParse(x);

/** Deja cualquier contenido con la forma que la app espera, sin tirar lo que se entiende. */
export function normalizar(crudo) {
  const c = obj(crudo), base = inicial(), aj = obj(c.ajustes);
  const areas = base.areas.map((a) => {
    const suya = lista(c.areas).find((x) => obj(x).id === a.id);
    return { id: a.id, nombre: txt(obj(suya).nombre).trim() || a.nombre };
  });
  const area = (x) => (areas.some((a) => a.id === x) ? x : 'a4');
  const pasos = (x) => lista(x).map(obj).filter((p) => txt(p.texto)).map((p) => ({ id: id(p.id), texto: p.texto }));

  const dias = {};
  for (const [f, d] of Object.entries(obj(c.dias))) {
    if (!esFecha(f)) continue;
    const p = lista(obj(d).prioridades).map(obj);
    const r = obj(obj(d).rutinas);
    dias[f] = {
      prioridades: [0, 1, 2].map((i) => ({ texto: txt(obj(p[i]).texto), hecha: obj(p[i]).hecha === true })),
      rutinas: { manana: ids(r.manana), fin: ids(r.fin) },
    };
  }
  const semanas = {};
  for (const [f, s] of Object.entries(obj(c.semanas))) if (esFecha(f)) semanas[f] = { foco: txt(obj(s).foco) };

  const proyectos = lista(c.proyectos).map(obj).map((p) => ({
    id: id(p.id), nombre: txt(p.nombre).trim() || 'Proyecto', estado: ESTADOS.includes(p.estado) ? p.estado : 'preparacion', area: area(p.area),
    enlace: esEnlace(p.enlace) ? p.enlace : '', recordar: txt(p.recordar),
    fechas: lista(p.fechas).map(obj).filter((f) => txt(f.texto)).map((f) => ({ id: id(f.id), texto: f.texto, cuando: esFecha(f.cuando) || esMes(f.cuando) ? f.cuando : null })),
  }));

  return {
    version: 1,
    ajustes: {
      nombre: txt(aj.nombre),
      tapa: TAPAS.includes(aj.tapa) ? aj.tapa : 'lila',
      acabado: ACABADOS.includes(aj.acabado) ? aj.acabado : 'vidrio',
      luz: aj.luz === 'tenue' ? 'tenue' : 'plena',
      meta: ent(aj.meta, 15, 1440, 480),
      ultimaCopia: esFecha(aj.ultimaCopia) ? aj.ultimaCopia : null,
    },
    areas, dias, semanas,
    reuniones: lista(c.reuniones).map(obj).filter((r) => esFecha(r.fecha) && esHora(r.hora)).map((r) => ({
      id: id(r.id), titulo: txt(r.titulo) || 'Reunión', fecha: r.fecha, hora: r.hora, dur: ent(r.dur, 5, 1440, 30), area: area(r.area),
    })),
    horas: lista(c.horas).map(obj).filter((h) => esFecha(h.fecha) && ent(h.min, 1, 1440, 0)).map((h) => ({
      id: id(h.id), fecha: h.fecha, min: h.min, area: area(h.area), detalle: txt(h.detalle), pasada: h.pasada === true,
    })),
    tareas: lista(c.tareas).map(obj).filter((t) => txt(t.texto)).map((t) => ({
      id: id(t.id), texto: t.texto, area: area(t.area), hecha: t.hecha === true, fecha: esFecha(t.fecha) ? t.fecha : null,
      proyecto: proyectos.some((p) => p.id === t.proyecto) ? t.proyecto : null,
    })),
    proyectos,
    vacaciones: lista(c.vacaciones).map(obj).filter((v) => esFecha(v.desde) && esFecha(v.hasta) && v.desde <= v.hasta).map((v) => ({ id: id(v.id), desde: v.desde, hasta: v.hasta })),
    notas: lista(c.notas).map(obj).map((n) => ({
      id: id(n.id), reunion: txt(n.reunion) || null, titulo: txt(n.titulo), fecha: esFecha(n.fecha) ? n.fecha : '2026-01-01',
      cuerpo: txt(n.cuerpo), rutina: ids(n.rutina),
      pasos: lista(n.pasos).map(obj).filter((p) => txt(p.texto)).map((p) => ({ id: id(p.id), texto: p.texto, tarea: txt(p.tarea) || null })),
    })),
    avisos: lista(c.avisos).map(obj).filter((a) => esFecha(a.fecha)).map((a) => ({
      id: id(a.id), tipo: TIPOS_AVISO.includes(a.tipo) ? a.tipo : 'otro', titulo: txt(a.titulo) || 'Aviso',
      fecha: a.fecha, hora: esHora(a.hora) ? a.hora : '09:00',
      repite: ['no', 'anual', 'semanal'].includes(a.repite) ? a.repite : 'no',
      dias: lista(a.dias).filter((d) => Number.isInteger(d) && d >= 0 && d < 7),
      antes: ent(a.antes, 0, 60, 0), hechos: lista(a.hechos).filter(esFecha), pasado: txt(a.pasado) || null,
    })),
    rutinas: Object.fromEntries(MOMENTOS.map((m) => [m, Array.isArray(obj(c.rutinas)[m]) ? pasos(c.rutinas[m]) : base.rutinas[m]])),
  };
}

/**
 * Lee lo guardado. Si no se puede entender, lo aparta sin borrarlo: empezar de
 * cero encima de los datos de una persona sería perderlos.
 */
export function abrir(almacen) {
  const crudo = almacen.getItem(CLAVE);
  if (crudo === null) return { datos: inicial(), ilegible: false };
  try {
    const c = JSON.parse(crudo);
    if (!c || typeof c !== 'object' || Array.isArray(c)) throw new Error('forma');
    if (c.version > 1) throw new Error('version');
    return { datos: normalizar(c), ilegible: false };
  } catch {
    almacen.setItem(CLAVE_ROTA, crudo);
    return { datos: inicial(), ilegible: true };
  }
}

export const guardar = (almacen, datos) => almacen.setItem(CLAVE, JSON.stringify(datos));

export const hacerCopia = (datos) => JSON.stringify({ app: 'sami', datos }, null, 1);

/** Devuelve los datos de una copia, o lanza si el archivo no es de Sami. */
export function leerCopia(texto) {
  const c = JSON.parse(texto);
  if (obj(c).app !== 'sami' || obj(c.datos).version !== 1) throw new Error('no es una copia de Sami');
  return normalizar(c.datos);
}

export const diaVacio = () => ({
  prioridades: [0, 1, 2].map(() => ({ texto: '', hecha: false })),
  rutinas: { manana: [], fin: [] },
});
/** El día para leer; no lo crea. */
export const verDia = (datos, f) => datos.dias[f] ?? diaVacio();
/** El día para escribir; lo crea si falta. */
export const tocarDia = (datos, f) => (datos.dias[f] ??= diaVacio());

/** Pasa lo pendiente a mañana sin pisar lo que ya haya. Devuelve cuántas prioridades no entraron. */
export function pasarAManana(datos, { prioridades, tareas }, manana) {
  for (const t of tareas) t.fecha = manana;
  if (!prioridades.length) return 0;
  const libres = tocarDia(datos, manana).prioridades.filter((p) => !p.texto.trim());
  prioridades.slice(0, libres.length).forEach(({ texto }, i) => Object.assign(libres[i], { texto, hecha: false }));
  return Math.max(0, prioridades.length - libres.length);
}
