import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../app/js/reglas.js';
import { inicial, pasarAManana } from '../app/js/datos.js';
import { frase } from '../app/js/vistas/resumen.js';

const HOY = '2026-03-11', AYER = '2026-03-10', MANANA = '2026-03-12';
const tarea = (id, fecha, hecha = false) => ({ id, texto: id, area: 'a1', hecha, fecha });
const con = (x) => ({ ...inicial(), ...x });

test('las tareas de un día son sólo las de ese día, primero las que faltan', () => {
  const d = con({ tareas: [tarea('hecha', HOY, true), tarea('falta', HOY), tarea('ayer', AYER), tarea('suelta', null)] });
  assert.deepEqual(R.tareasDe(d, HOY).map((t) => t.id), ['falta', 'hecha']);
});
test('el día tiene tres momentos', () => {
  assert.deepEqual([779, 780, 1079, 1080].map(R.momento), ['manana', 'dia', 'dia', 'fin']);
});

const reunion = (hora, dur, titulo = 'Equipo') => ({ id: hora, titulo, hora, dur, fecha: HOY, area: 'a1' });
test('el hueco libre es el que sigue a la reunión en curso o a la próxima', () => {
  const rs = [reunion('10:00', 60), reunion('15:00', 30)];
  const antes = R.panorama(rs, 540), durante = R.panorama(rs, 630);
  assert.deepEqual([antes.total, antes.faltan, antes.proxima.hora, antes.libre], [2, 2, '10:00', { desde: 660, hasta: 900 }]);
  assert.equal(durante.enCurso.hora, '10:00');
  assert.deepEqual(durante.libre, { desde: 660, hasta: 900 });
  assert.deepEqual([R.panorama(rs, 960).faltan, R.panorama(rs, 960).libre], [0, null]);
});
test('no hay hueco dentro de reuniones que se pisan o van pegadas', () => {
  assert.deepEqual(R.panorama([reunion('10:00', 120), reunion('11:00', 30), reunion('12:10', 30)], 540).libre, { desde: 760, hasta: null });
  assert.deepEqual(R.panorama([reunion('10:00', 120), reunion('11:00', 30)], 675).libre, { desde: 720, hasta: null });
});

const conPrioridades = (dias) => Object.fromEntries(Object.entries(dias).map(([f, ps]) => [f, {
  prioridades: [0, 1, 2].map((i) => ({ texto: ps[i]?.replace('*', '') ?? '', hecha: ps[i]?.startsWith('*') ?? false })), rutinas: { manana: [], fin: [] },
}]));
test('se empieza por lo más vencido, después lo de hoy, después las prioridades', () => {
  const d = con({ tareas: [tarea('hoy', HOY), tarea('dos', '2026-03-09'), tarea('cinco', '2026-03-06'), tarea('hecha', '2026-03-01', true), tarea('futura', MANANA), tarea('suelta', null)], dias: conPrioridades({ [HOY]: ['*Uno', '  ', 'Tres'] }) });
  const orden = [];
  for (let que; (que = R.porDonde(d, HOY));) {
    orden.push([que.tipo, que.texto, que.faltan]);
    if (que.tipo === 'tarea') d.tareas.find((t) => t.id === que.id).hecha = true; else d.dias[HOY].prioridades[que.i].hecha = true;
  }
  assert.deepEqual(orden, [['tarea', 'cinco', -5], ['tarea', 'dos', -2], ['tarea', 'hoy', 0], ['prioridad', 'Tres', null]]);
});
test('se está pasando lo vencido y las horas del trabajo principal sin pasar', () => {
  const aviso = (id, hechos) => ({ id, titulo: id, tipo: 'otro', fecha: '2026-03-09', hora: '09:00', repite: 'no', dias: [], antes: 0, hechos, pasado: null });
  const hora = (fecha, area, pasada = false) => ({ id: fecha + area, fecha, area, min: 60, detalle: '', pasada });
  const d = con({
    tareas: [tarea('ayer', AYER), tarea('hoy', HOY)], avisos: [aviso('falta', []), aviso('listo', ['2026-03-09'])],
    horas: [hora(AYER, 'a1'), hora('2026-03-09', 'a1'), hora('2026-03-08', 'a1', true), hora(AYER, 'a4'), hora(HOY, 'a1')],
  });
  assert.deepEqual(R.pasando(d, HOY), [
    { tipo: 'tarea', id: 'ayer', texto: 'ayer', faltan: -1 }, { tipo: 'aviso', id: 'falta', texto: 'falta', faltan: -2 }, { tipo: 'horas', min: 120, fecha: '2026-03-09' }]);
  assert.deepEqual(R.pasando(con({}), HOY), []);
});
test('lo que quedó no repite lo que ya está en mañana', () => {
  const d = con({ tareas: [tarea('hoy', HOY), tarea('lista', HOY, true)], dias: conPrioridades({ [HOY]: ['Uno', 'Dos ', '*Tres'], [MANANA]: [' Dos'] }) });
  const q = R.quedo(d, HOY);
  assert.deepEqual([q.prioridades, q.tareas.map((t) => t.id)], [[{ i: 0, texto: 'Uno' }], ['hoy']]);
});
test('la víspera de las vacaciones, lo que quedó se compara con el día de la vuelta', () => {
  const d = con({ vacaciones: [{ id: 'v', desde: MANANA, hasta: '2026-03-15' }], dias: conPrioridades({ [HOY]: ['Uno', 'Dos'], [MANANA]: ['Uno'], '2026-03-16': ['Dos'] }) });
  assert.deepEqual(R.quedo(d, HOY).prioridades, [{ i: 0, texto: 'Uno' }]);
});
test('las reuniones se cuentan en una frase', () => {
  const dos = [reunion('10:00', 60), reunion('15:00', 30)], decir = (rs, ahora) => frase(R.panorama(rs, ahora), ahora);
  assert.equal(decir([], 540), 'No tenés reuniones hoy.');
  assert.equal(decir(dos, 960), 'Ya terminaron tus reuniones de hoy.');
  assert.equal(decir(dos, 480), 'Tenés 2 reuniones. La primera es a las 10:00. Después te queda libre de 11:00 a 15:00.');
  assert.equal(decir([dos[0]], 480), 'Tenés una reunión, a las 10:00. Después te queda libre el resto del día.');
  assert.equal(decir(dos, 580), 'En 20 min tenés “Equipo”. Después te queda libre de 11:00 a 15:00.');
  assert.equal(decir(dos, 630), 'Estás en “Equipo” hasta las 11:00. Después te queda libre de 11:00 a 15:00.');
  assert.equal(decir(dos, 700), 'Estás libre hasta las 15:00, cuando tenés “Equipo”. Después te queda libre el resto del día.');
});
const pasar = (d) => pasarAManana(d, R.quedo(d, HOY), MANANA);
const textos = (d, f) => d.dias[f].prioridades.map((p) => p.texto);
test('lo que quedó pasa a los lugares libres de mañana, y hoy no se toca', () => {
  const d = con({ tareas: [tarea('hoy', HOY)], dias: conPrioridades({ [HOY]: ['Uno', 'Dos', '*Tres'], [MANANA]: ['', 'Ya estaba'] }) });
  assert.equal(pasar(d), 0);
  assert.deepEqual([textos(d, MANANA), textos(d, HOY), d.tareas[0].fecha], [['Uno', 'Ya estaba', 'Dos'], ['Uno', 'Dos', 'Tres'], MANANA]);
  assert.equal(pasar(d), 0);
  assert.deepEqual(textos(d, MANANA), ['Uno', 'Ya estaba', 'Dos']);
});
test('si mañana está lleno, no se pisa nada y se dice cuántas no entraron', () => {
  const d = con({ tareas: [tarea('hoy', HOY)], dias: conPrioridades({ [HOY]: ['Uno', 'Dos'], [MANANA]: ['A', 'B', 'C'] }) });
  assert.equal(pasar(d), 2);
  assert.deepEqual([textos(d, MANANA), d.tareas[0].fecha], [['A', 'B', 'C'], MANANA]);
});
test('un lugar de mañana sin texto pero tildado recibe la prioridad sin hacer', () => {
  const d = con({ dias: conPrioridades({ [HOY]: ['Uno'], [MANANA]: ['*'] }) });
  pasar(d);
  assert.deepEqual(d.dias[MANANA].prioridades[0], { texto: 'Uno', hecha: false });
});
