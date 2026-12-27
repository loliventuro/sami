import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../app/js/reglas.js';
import { diaEscrito } from '../app/js/fechas.js';
import { inicial } from '../app/js/datos.js';

const con = (x) => ({ ...inicial(), ...x });
const tarea = (id, fecha, mas) => ({ id, texto: id, area: 'a1', hecha: false, fecha, proyecto: null, ...mas });
const vac = (desde, hasta) => ({ id: desde, desde, hasta });

test('el próximo paso es lo pendiente con la fecha más cercana', () => {
  const p = { proyecto: 'p' };
  const d = con({ tareas: [tarea('suelta', null, p), tarea('diez', '2026-03-10', p), tarea('hecha', '2026-03-01', { ...p, hecha: true }), tarea('cinco', '2026-03-05', p), tarea('otra', '2026-03-01')] });
  assert.deepEqual(R.pendientesDe(d, 'p').map((t) => t.id), ['cinco', 'diez', 'suelta']);
});
test('la fecha clave más cercana, sin contar las que pasaron', () => {
  const fechas = ['2026-03-09', null, '2026-03', '2026-03-20'].map((cuando) => ({ id: String(cuando), texto: 'x', cuando }));
  const cual = (fs) => R.fechaCercana({ fechas: fs }, '2026-03-10')?.id ?? null;
  assert.equal(cual(fechas), '2026-03-20');
  assert.equal(cual(fechas.slice(0, 3)), '2026-03');
  assert.equal(cual(fechas.slice(0, 2)), 'null');
  assert.equal(cual(fechas.slice(0, 1)), null);
});
test('se vuelve el primer día que no es de vacaciones', () => {
  const d = con({ vacaciones: [vac('2026-03-02', '2026-03-08')] });
  assert.deepEqual(['2026-03-01', '2026-03-02', '2026-03-08', '2026-03-09'].map((f) => Boolean(R.enVacaciones(d, f))), [false, true, true, false]);
  assert.deepEqual([R.vuelta(d, '2026-03-04'), R.vuelta(d, '2026-03-01')], ['2026-03-09', '2026-03-01']);
  d.vacaciones.push(vac('2026-03-09', '2026-03-11'));
  assert.equal(R.vuelta(d, '2026-03-04'), '2026-03-12');
});
test('al volver espera lo del trabajo y los proyectos, hasta una semana después', () => {
  const d = con({ vacaciones: [vac('2026-03-02', '2026-03-08')], tareas: [
    tarea('quince', '2026-03-15'), tarea('vencida', '2026-02-27'), tarea('dieciséis', '2026-03-16'), tarea('suelta', null), tarea('hecha', '2026-03-09', { hecha: true }),
    tarea('personal', '2026-03-09', { area: 'a4' }), tarea('personal de proyecto', '2026-03-10', { area: 'a4', proyecto: 'p' })] });
  assert.deepEqual(R.alVolver(d, '2026-03-04').map((t) => t.id), ['vencida', 'personal de proyecto', 'quince']);
});
test('un día se escribe con el mes sólo si es otro', () => {
  assert.equal(diaEscrito('2026-03-09', '2026-03-04'), 'lunes 9');
  assert.equal(diaEscrito('2026-03-09', '2026-02-28'), 'lunes 9 de marzo');
  assert.equal(diaEscrito('2027-03-09', '2026-03-04'), 'martes 9 de marzo');
});
