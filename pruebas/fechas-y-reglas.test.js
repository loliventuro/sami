import test from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../app/js/fechas.js';
import * as R from '../app/js/reglas.js';

const aviso = (x) => ({ id: 'x', titulo: 'Algo', tipo: 'otro', fecha: '2026-03-10', hora: '09:00', repite: 'no', dias: [], antes: 0, hechos: [], pasado: null, ...x });

test('la semana va de lunes a domingo y cruza el año', () => {
  assert.equal(F.lunesDe('2026-12-25'), '2026-12-21');
  assert.equal(F.lunesDe('2027-01-03'), '2026-12-28');
  assert.equal(F.semanaDe('2027-01-01').at(-1), '2027-01-03');
});
test('una fecha que no existe se rechaza', () => {
  assert.equal(F.esFecha('2026-02-30'), false);
  assert.equal(F.esFecha('2028-02-29'), true);
  assert.equal(F.esHora('24:00'), false);
});
test('las duraciones se leen', () => {
  assert.deepEqual([45, 60, 90].map(F.duracion), ['45 min', '1 h', '1 h 30 min']);
});
test('un cumpleaños vuelve cada año y el 29 de febrero cae el 28', () => {
  const a = aviso({ fecha: '2024-02-29', repite: 'anual' });
  assert.equal(R.proxima(a, '2026-01-01'), '2026-02-28');
  assert.equal(R.proxima(a, '2026-03-01'), '2027-02-28');
  assert.equal(R.proxima(a, '2028-02-28'), '2028-02-29');
  assert.equal(R.proxima(a, '2026-02-28'), '2026-02-28');
});
test('un aviso semanal cae en sus días y nunca antes de empezar', () => {
  const a = aviso({ repite: 'semanal', dias: [0, 4], fecha: '2026-12-22' });
  assert.equal(R.cae(a, '2026-12-21'), false);
  assert.equal(R.proxima(a, '2026-12-22'), '2026-12-25');
  assert.equal(R.proxima(a, '2026-12-26'), '2026-12-28');
});
test('Hoy muestra lo que se acerca, lo vencido sin hacer, y no lo ya hecho', () => {
  const d = (...avisos) => ({ avisos });
  const a = aviso({ antes: 7 });
  assert.equal(R.avisosPara(d(a), '2026-03-02').length, 0);
  assert.equal(R.avisosPara(d(a), '2026-03-03')[0].faltan, 7);
  assert.equal(R.avisosPara(d(a), '2026-03-15')[0].faltan, -5);
  assert.equal(R.avisosPara(d({ ...a, hechos: ['2026-03-10'] }), '2026-03-15').length, 0);
  assert.equal(R.avisosPara(d({ ...a, hechos: ['2026-03-10'] }), '2026-03-10')[0].hecho, true);
});
test('dos reuniones a la misma hora no se tapan y la línea se estira', () => {
  const r = (id, hora, dur) => ({ id, hora, dur });
  const l = R.linea([r('a', '07:30', 60), r('b', '08:00', 60), r('c', '08:30', 30), r('d', '20:30', 60)]);
  assert.deepEqual(l.bloques.map((b) => b.carril), [0, 1, 2, 0]);
  assert.deepEqual([l.desde, l.hasta, l.carriles], [420, 1320, 3]);
});
test('las horas se suman por área', () => {
  const datos = { areas: [{ id: 'a1' }, { id: 'a2' }], horas: [{ fecha: '2026-01-01', area: 'a1', min: 30 }, { fecha: '2026-01-01', area: 'a1', min: 45 }, { fecha: '2026-01-02', area: 'a2', min: 60 }] };
  assert.deepEqual(R.porArea(datos, R.horasDe(datos, ['2026-01-01'])).map((a) => a.min), [75, 0]);
});
