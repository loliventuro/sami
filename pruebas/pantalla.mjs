// Maneja Sami como lo haría una persona. Uso: npm run pantalla [carpeta-para-las-fotos]
// Proyectos y vacaciones están en pantalla-proyectos.mjs, que corre a la vez.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fotos, preparar } from './preparar.mjs';
const { p, ctx, srv, raiz, boton, seccion, chip, guardarFicha, foto, leer, cerrar } = await preparar('2026-03-11T10:40:00-03:00');

await foto('vacio');

// Ajustes
await seccion('Ajustes');
await p.getByLabel('Tu nombre').fill('Ana');
await p.getByLabel('Nombre del área 1').fill('Oficina');

// Hoy
await seccion('Hoy');
await p.getByLabel('Prioridad 1', { exact: true }).fill('Cerrar el informe del mes');
await p.getByLabel('Prioridad 2', { exact: true }).fill('Responder a <b>todos</b>');
await p.getByRole('checkbox', { name: 'Prioridad 1 hecha' }).tap();
assert.equal(await p.locator('.prioridades .hecha').count(), 1);
for (const [t, h, area] of [['Equipo', '09:30', 'Oficina'], ['Revisión de diseño con clientes', '10:00', 'Desarrollo'], ['Médico', '17:00', 'Personal']]) {
  await boton('Agregar reunión', { exact: true }).tap();
  await p.getByLabel('Con quién o sobre qué').fill(t);
  await p.locator('dialog [name=hora]').fill(h);
  await p.locator('dialog [name=dur]').selectOption('60');
  await chip(area);
  await guardarFicha();
}
for (const [m, area, d] of [['150', 'Oficina', 'Informe'], ['75', 'Desarrollo', '']]) {
  await boton('Cargar horas').tap();
  await p.locator('dialog [name=min]').selectOption(m);
  await chip(area);
  await p.getByLabel('En qué (si querés)').fill(d);
  await guardarFicha();
}
await boton('Sin pasar').first().tap();
assert.equal(await p.locator('.total').textContent(), '3 h 45 min de 8 h');
await p.getByRole('checkbox', { name: 'Elegir las tres prioridades' }).tap();

// Avisos
await seccion('Avisos');
for (const [tipo, t, f] of [['cumple', 'Mamá', '1960-03-15'], ['vacuna', 'Antirrábica', '2026-03-11']]) {
  await boton('Agregar aviso').tap();
  await p.locator('dialog [name=tipo]').selectOption(tipo);
  await p.getByLabel('Qué es').fill(t);
  await p.locator('dialog [name=fecha]').fill(f);
  await guardarFicha();
}
await boton('Agregar aviso').tap();
await p.locator('dialog [name=tipo]').selectOption('ejercicio');
await p.locator('dialog [name=repite]').selectOption('semanal');
await guardarFicha();
assert.equal(await p.locator('dialog .error').textContent(), 'Escribí qué es.');
await p.getByLabel('Qué es').fill('Caminar');
if (fotos) await p.screenshot({ path: `${fotos}/ficha-h.png` });
await guardarFicha();
let [baja] = await Promise.all([p.waitForEvent('download'), boton('Al Calendario').first().tap()]);
assert.match(readFileSync(await baja.path(), 'utf8'), /DTSTART:20260315T090000[\s\S]*FREQ=YEARLY/);
await boton('Pasado').waitFor();
await p.locator('.texto', { hasText: 'Mamá' }).tap();
await p.locator('dialog [name=hora]').fill('10:00');
await guardarFicha();
await p.getByText('Lo cambiaste después de pasarlo').waitFor();
await foto('avisos');

// Notas desde una reunión, y un próximo paso que se vuelve tarea
await seccion('Hoy');
await p.locator('.bloque', { hasText: 'Equipo' }).tap();
await boton('Tomar notas').tap();
await p.getByLabel('Notas', { exact: true }).fill('Se acordó la fecha.\nFalta el presupuesto.');
await p.getByLabel('Próximo paso').fill('Mandar presupuesto');
await p.keyboard.press('Enter');
await boton('Pasar a tareas').tap();
await guardarFicha();
await p.getByText('Tarea en Oficina').waitFor();
await foto('notas');

// Áreas: agregar, borrar y deshacer
await seccion('Áreas');
await p.getByLabel('Tarea nueva en Personal').fill('Comprar alimento');
await p.keyboard.press('Enter');
await p.locator('.texto', { hasText: 'Comprar alimento' }).tap();
await boton('Borrar', { exact: true }).tap();
assert.equal(await p.getByText('Comprar alimento').count(), 0);
await boton('Deshacer').tap();
await p.locator('.texto', { hasText: 'Comprar alimento' }).tap();
await p.getByLabel('Para cuándo (si querés)').fill('2026-03-13');
await guardarFicha();
await p.locator('.texto small', { hasText: '13 de marzo' }).waitFor();
await foto('areas');

await seccion('Rutinas');
await p.getByLabel('Paso nuevo en Mañana').fill('Regar');
await p.keyboard.press('Enter');
await foto('rutinas');
await seccion('Semana');
await p.getByLabel('El foco de la semana').fill('Terminar el informe');
assert.equal(await p.locator('.todo-el-dia', { hasText: 'Comprar alimento' }).count(), 1);
await foto('semana');
await boton('Agregar reunión el viernes a las 15').tap();
assert.deepEqual(await p.locator('dialog [type=date], dialog [type=time]').evaluateAll((c) => c.map((x) => x.value)), ['2026-03-13', '15:00']);
await boton('Cancelar').tap();
await seccion('Hoy');
await foto('hoy');
await p.locator('#hoja').evaluate((e) => { e.scrollTop = 0; });

// Una copia, borrar todo, recuperarla: tiene que quedar igual
await seccion('Ajustes');
[baja] = await Promise.all([p.waitForEvent('download'), boton('Guardar una copia').tap()]);
await p.getByText('Última copia').waitFor();
const archivo = await baja.path(), antes = JSON.parse(await leer());
await boton('Salvia').tap();
await foto('ajustes');
await boton('Liso').tap(); await foto('liso-ajustes'); await boton('Vidrio').tap();
for (const s of ['Hoy', 'Semana', 'Áreas', 'Notas', 'Ajustes']) { await seccion(s); await foto(`vidrio-${s}`); }
await boton('Tenue').tap();
for (const s of ['Hoy', 'Semana', 'Áreas', 'Ajustes']) { await seccion(s); await foto(`tenue-${s}`); }
await boton('Más luz').tap();
await p.evaluate(() => localStorage.clear());
await p.reload();
await seccion('Ajustes');
await p.locator('#copia').setInputFiles({ name: 'foto.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
await p.getByText('no es una copia de Sami').waitFor();
await p.locator('#copia').setInputFiles(archivo);
await guardarFicha();
antes.ajustes.ultimaCopia = null; // la copia se hizo antes de anotar su propia fecha
assert.deepEqual(JSON.parse(await leer()), antes);

// Cerrar y abrir sin internet
await p.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
await p.reload();
await ctx.setOffline(true);
srv.closeAllConnections();
await p.reload();
await p.getByText('Buen día, Ana').waitFor();
assert.equal(await p.getByLabel('Prioridad 2', { exact: true }).inputValue(), 'Responder a <b>todos</b>');
assert.ok(await p.evaluate(() => document.fonts.load('20px Figtree').then((f) => f.length)));
await ctx.setOffline(false);

// Una versión nueva: se ofrece, entra y no toca los datos
const guardado = await leer();
writeFileSync(join(raiz, 'sw.js'), readFileSync(join(raiz, 'sw.js'), 'utf8').replace(/const VERSION = '.*'/, "const VERSION = 'nueva'"));
writeFileSync(join(raiz, 'index.html'), readFileSync(join(raiz, 'index.html'), 'utf8').replace('<title>Sami', '<title>Sami nueva'));
await p.reload();
await boton('Actualizar').click();
await p.waitForFunction(() => document.title === 'Sami nueva');
assert.equal(await leer(), guardado);

// El día siguiente ofrece traer lo que quedó
await boton('Día siguiente').tap();
await boton('Traer la que quedó del día anterior').tap();
assert.equal(await p.getByLabel('Prioridad 1', { exact: true }).inputValue(), 'Responder a <b>todos</b>');

// Sami se adelanta: por dónde empezar, lo atrasado, y cambia solo con el reloj
await p.evaluate(() => {
  const d = JSON.parse(localStorage.getItem('sami.datos'));
  d.tareas = ['Pedir turno', 'Pagar la cuota', 'Llamar al <b>plomero</b>', 'Devolver el libro', 'Renovar el carnet'].map((texto, i) => ({ id: `t${i}`, texto, area: 'a4', hecha: false, fecha: `2026-03-0${i + 3}` }));
  d.horas.push({ id: 'vieja', fecha: '2026-03-10', min: 180, area: 'a1', detalle: '', pasada: false });
  localStorage.setItem('sami.datos', JSON.stringify(d));
});
await p.reload();
const caja = p.locator('.resumen');
await caja.locator('.principal', { hasText: 'Pedir turno' }).waitFor();
assert.equal(await caja.locator('.pasa').count(), 3);
await caja.getByText('Te quedaron 3 h sin pasar al sistema.').waitFor();
await foto('adelanto');
await boton('Tenue').tap(); await foto('adelanto-tenue'); await boton('Más luz').tap();
await boton('Y 2 más').tap();
await p.getByRole('heading', { name: 'Áreas' }).waitFor();
await seccion('Hoy');
await boton('Hacerla hoy: Pagar la cuota').tap();
await boton('Y 1 más').waitFor();
await boton('Cambiar fecha: Llamar al <b>plomero</b>').tap();
await boton('Sin fecha').tap();
await guardarFicha();
assert.equal(await boton('Y 1 más').count(), 0);
await caja.getByRole('checkbox', { name: 'Hecha: Pedir turno' }).tap();
await caja.locator('.principal', { hasText: 'Devolver el libro' }).waitFor();
await boton('Ver las horas sin pasar').tap();
await p.getByText('martes 10 de marzo').waitFor();
await boton('Volver a hoy').tap();

// Sin tocar nada, a las 18 cambia al cierre; se pasa, se deshace y se vuelve a pasar
assert.equal(await boton('Pasar a mañana').count(), 0);
await p.clock.fastForward('08:00:00');
await caja.getByText('Quedó sin hacer').waitFor();
await foto('cierre');
const previo = await leer();
await boton('Pasar a mañana').tap();
await p.getByText('Pasado a mañana.').waitFor();
await caja.getByText('No quedó nada pendiente de hoy.').waitFor();
await boton('Deshacer').tap();
assert.equal(await leer(), previo);
await boton('Pasar a mañana').tap();
// Y a medianoche empieza otro día, con lo que se pasó
await p.clock.fastForward('06:00:00');
await caja.getByText('Empezá por').waitFor();
await p.getByText('jueves 12 de marzo').waitFor();
assert.equal(JSON.parse(await leer()).tareas.find((t) => t.id === 't1').fecha, '2026-03-12');

// Datos ilegibles: se avisa y se apartan
await p.evaluate(() => localStorage.setItem('sami.datos', '{roto'));
await p.reload();
await p.getByText('No se borró').waitFor();
assert.equal(await p.evaluate(() => localStorage.getItem('sami.datos.ilegibles')), '{roto');

await cerrar();
console.log('Pantalla: todo bien');
