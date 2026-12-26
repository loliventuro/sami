import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../app/js/reglas.js';
import { inicial } from '../app/js/datos.js';

const HOY = '2026-03-11', AYER = '2026-03-10', MANANA = '2026-03-12';
const tarea = (id, fecha, hecha = false) => ({ id, texto: id, area: 'a1', hecha, fecha });
const con = (x) => ({ ...inicial(), ...x });

test('las tareas de un día son sólo las de ese día, primero las que faltan', () => {
  const d = con({ tareas: [tarea('hecha', HOY, true), tarea('falta', HOY), tarea('ayer', AYER), tarea('suelta', null)] });
  assert.deepEqual(R.tareasDe(d, HOY).map((t) => t.id), ['falta', 'hecha']);
});
