import test from 'node:test';
import assert from 'node:assert/strict';
import { evento } from '../app/js/calendario.js';

const base = { id: 'x1', titulo: 'Vacuna', tipo: 'vacuna', fecha: '2026-03-10', hora: '09:00', repite: 'no', dias: [], antes: 0, hechos: [] };
const ahora = new Date('2026-01-02T03:04:05.678Z');
const renglones = (a, desde = '2026-01-02') => evento({ ...base, ...a }, desde, ahora).split('\r\n');

test('un aviso único lleva su hora local y una alarma', () => {
  const r = renglones({});
  for (const x of ['DTSTART:20260310T090000', 'DTEND:20260310T093000', 'DTSTAMP:20260102T030405Z', 'TRIGGER:PT0M', 'SUMMARY:Vacuna']) assert.ok(r.includes(x), x);
  assert.equal(r.filter((x) => x === 'BEGIN:VALARM').length, 1);
  assert.ok(!r.some((x) => x.startsWith('RRULE')));
});
test('el anual empieza en la próxima vez y avisa antes', () => {
  const r = renglones({ fecha: '1990-01-01', repite: 'anual', antes: 7 });
  assert.ok(r.includes('DTSTART:20270101T090000'));
  assert.ok(r.includes('RRULE:FREQ=YEARLY'));
  assert.ok(r.includes('TRIGGER:-P7D'));
});
test('el 29 de febrero se repite el último día de febrero', () => {
  assert.ok(renglones({ fecha: '2024-02-29', repite: 'anual' }).includes('RRULE:FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=-1'));
});
test('el semanal lleva sus días', () => {
  const r = renglones({ fecha: '2026-01-02', repite: 'semanal', dias: [0, 2] });
  assert.ok(r.includes('RRULE:FREQ=WEEKLY;BYDAY=MO,WE'));
  assert.ok(r.includes('DTSTART:20260105T090000'));
});
test('comas, renglones y títulos largos con acentos no rompen el archivo', () => {
  const titulo = `Perro, gata; y\n${'ñandú '.repeat(30)}`;
  const crudo = evento({ ...base, titulo }, '2026-01-02', ahora);
  for (const l of crudo.split('\r\n')) assert.ok(Buffer.byteLength(l) <= 75, l);
  assert.ok(crudo.replaceAll('\r\n ', '').includes(`SUMMARY:Perro\\, gata\\; y\\n${'ñandú '.repeat(30)}`));
});
