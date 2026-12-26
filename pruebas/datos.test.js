import test from 'node:test';
import assert from 'node:assert/strict';
import { CLAVE, CLAVE_ROTA, abrir, guardar, hacerCopia, inicial, leerCopia, normalizar } from '../app/js/datos.js';
import { html } from '../app/js/html.js';
import { conVersion, leerSW } from '../herramientas/version.mjs';

const almacen = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
function lleno() {
  const d = inicial();
  d.ajustes = { nombre: 'Ana', tapa: 'salvia', acabado: 'vidrio', luz: 'tenue', meta: 300, ultimaCopia: '2026-01-01' };
  d.areas[0].nombre = 'Oficina';
  d.dias['2026-01-01'] = { prioridades: [{ texto: 'Uno', hecha: true }, { texto: '', hecha: false }, { texto: '', hecha: false }], rutinas: { manana: ['m1'], fin: [] } };
  d.semanas['2025-12-29'] = { foco: 'Descansar' };
  d.reuniones.push({ id: 'r', titulo: 'Equipo', fecha: '2026-01-01', hora: '10:00', dur: 30, area: 'a2' });
  d.horas.push({ id: 'h', fecha: '2026-01-01', min: 90, area: 'a1', detalle: 'x', pasada: true });
  d.tareas.push({ id: 't', texto: 'Llamar', area: 'a3', hecha: true, fecha: '2026-01-02' });
  d.notas.push({ id: 'n', reunion: 'r', titulo: 'Equipo', fecha: '2026-01-01', cuerpo: 'a\nb', rutina: ['r1'], pasos: [{ id: 'p', texto: 'Llamar', tarea: 't' }] });
  d.avisos.push({ id: 'v', tipo: 'vacuna', titulo: 'Perra', fecha: '2026-02-01', hora: '08:30', repite: 'semanal', dias: [1], antes: 3, hechos: ['2026-02-01'], pasado: 'f' });
  d.rutinas.reunion = [];
  return d;
}

test('lo guardado vuelve igual', () => {
  const a = almacen(), d = lleno();
  guardar(a, d);
  assert.deepEqual(abrir(a), { datos: d, ilegible: false });
});
test('una copia se recupera entera', () => assert.deepEqual(leerCopia(hacerCopia(lleno())), lleno()));
test('un archivo ajeno no se acepta como copia', () => {
  for (const x of ['{}', '[]', 'null', 'hola', '{"app":"sami"}', '{"app":"otra","datos":{"version":1}}']) assert.throws(() => leerCopia(x), x);
});
test('lo ilegible se aparta y no se pierde', () => {
  for (const roto of ['{"version":1,', '{"version":2}', '[]']) {
    const a = almacen();
    a.setItem(CLAVE, roto);
    assert.equal(abrir(a).ilegible, true);
    assert.equal(a.getItem(CLAVE_ROTA), roto);
  }
});
test('datos incompletos o raros quedan utilizables', () => {
  const d = normalizar({ reuniones: [{ fecha: '2026-99-01', hora: '10:00' }, { fecha: '2026-01-01', hora: '10:00', area: 'zz' }], horas: 'x', avisos: [null], dias: { x: {} } });
  assert.equal(d.reuniones.length, 1);
  assert.equal(d.reuniones[0].area, 'a4');
  assert.deepEqual([d.horas, d.avisos, d.dias], [[], [], {}]);
});
test('una tarea sin fecha, o con una que no existe, queda sin fecha', () => {
  const d = normalizar({ tareas: [{ texto: 'a' }, { texto: 'b', fecha: '2026-02-31' }, { texto: 'c', fecha: '2026-02-28' }] });
  assert.deepEqual(d.tareas.map((t) => t.fecha), [null, null, '2026-02-28']);
});
test('lo escrito nunca se vuelve código', () => {
  assert.equal(String(html`<p title="${'"x'}">${'<img onerror=1>'}</p>`), '<p title="&quot;x">&lt;img onerror=1&gt;</p>');
});
test('la lista para abrir sin internet está al día (si falla: npm run version)', () => assert.equal(leerSW(), conVersion(leerSW())));
