// Proyectos y vacaciones, por pantalla. Corre junto con pantalla.mjs.
import assert from 'node:assert/strict';
import { preparar } from './preparar.mjs';
const { p, boton, seccion, guardarFicha, foto, leer, cerrar } = await preparar('2026-03-12T00:40:00-03:00');
const caja = p.locator('.resumen');
await p.evaluate(() => localStorage.setItem('sami.datos', JSON.stringify({ version: 1, tareas: [{ id: 'libro', texto: 'Devolver el libro', area: 'a4', hecha: false, fecha: '2026-03-06' }] })));
await p.reload();

// Un proyecto: el próximo paso sale solo, y borrarlo no borra sus tareas
await seccion('Proyectos');
await p.getByText('Todavía no hay proyectos').waitFor();
await boton('Agregar proyecto').tap();
await guardarFicha();
assert.equal(await p.locator('dialog .error').textContent(), 'Escribí el nombre.');
await p.locator('dialog [name=titulo]').fill('Huerta');
await p.locator('dialog [name=enlace]').fill('javascript:alert(1)');
await guardarFicha();
assert.equal(await p.locator('dialog .error').textContent(), 'La dirección tiene que empezar con https://');
await p.locator('dialog [name=enlace]').fill('https://drive.google.com/drive/huerta');
await guardarFicha();
assert.equal(await p.getByRole('link', { name: 'Abrir carpeta en Drive' }).getAttribute('href'), 'https://drive.google.com/drive/huerta');
for (const t of ['Comprar semillas', 'Preparar la tierra', 'Averiguar por el riego']) { await p.getByLabel('Tarea nueva en Huerta').fill(t); await p.keyboard.press('Enter'); }
for (const [t, f] of [['Comprar semillas', '2026-03-20'], ['Preparar la tierra', '2026-03-12']]) {
  await p.locator('.texto', { hasText: t }).tap();
  await p.getByLabel('Para cuándo (si querés)').fill(f);
  assert.equal(await p.locator('dialog [name=proyecto] option:checked').textContent(), 'Huerta');
  await guardarFicha();
}
await p.locator('.principal', { hasText: 'Preparar la tierra' }).waitFor();
for (const [t, forma] of [['Feria', 'dia'], ['Primera cosecha', 'mes'], ['Vender', 'nada']]) {
  await boton('Agregar fecha clave').tap();
  await p.locator('dialog [name=titulo]').fill(t);
  await p.locator('dialog [name=forma]').selectOption(forma);
  if (forma === 'mes') { await p.locator('dialog [name=mes]').selectOption('05'); await p.locator('dialog [name=anio]').selectOption('2027'); }
  assert.equal(await p.locator('dialog [name=dia]').isVisible(), forma === 'dia');
  await guardarFicha();
}
assert.deepEqual(await p.locator('.dos small').allTextContents(), ['12 de marzo', 'Mayo de 2027, sin día', 'Sin fecha']);
await p.getByLabel('Para recordar').fill('Regar a la mañana.\nPedir ayuda.');
await foto('proyecto');
await seccion('Hoy');
await p.locator('.principal', { hasText: 'Devolver el libro' }).waitFor();
await p.locator('.fila', { hasText: 'Preparar la tierra' }).getByText('Huerta').waitFor();
await p.locator('.con-algo[aria-current]').waitFor();
await foto('hoy-proyecto');
await p.locator('.fila', { hasText: 'Feria' }).getByRole('button').tap();
await p.getByRole('checkbox', { name: 'Hecha: Preparar la tierra' }).tap();
await p.locator('.principal', { hasText: 'Comprar semillas' }).waitFor();
assert.equal(await p.getByLabel('Para recordar').inputValue(), 'Regar a la mañana.\nPedir ayuda.');
await seccion('Proyectos');
await p.getByText('2 tareas pendientes').waitFor();
await boton('Agregar proyecto').tap();
await p.locator('dialog [name=titulo]').fill('Biblioteca de la casa con un nombre bastante largo');
await p.locator('dialog [name=estado]').selectOption('pausa');
await guardarFicha();
await seccion('Proyectos');
await p.getByText('1 activo').waitFor();
await foto('proyectos');
await boton('Tenue').tap(); await foto('proyectos-tenue'); await boton('Más luz').tap();
await seccion('Semana'); await p.locator('.todo-el-dia', { hasText: 'Huerta: Feria' }).waitFor(); await seccion('Proyectos');
await boton('Abrir Huerta').tap();
const conHuerta = await leer();
await boton('Cambiar', { exact: true }).tap();
await boton('Borrar', { exact: true }).tap();
await seccion('Áreas');
await p.locator('.texto', { hasText: 'Averiguar por el riego' }).waitFor();
await boton('Deshacer').tap();
assert.equal(await leer(), conHuerta);

// Vacaciones: la víspera pasa a la vuelta, los días de descanso no reclaman trabajo, y después vuelve todo
await p.evaluate(() => {
  const d = JSON.parse(localStorage.getItem('sami.datos')), t = (id, area, fecha) => ({ id, texto: id, area, hecha: false, fecha, proyecto: null });
  d.tareas = [t('Entregar el informe', 'a1', '2026-03-12'), t('Regar las plantas', 'a4', '2026-03-13'), t('Armar la planilla', 'a1', '2026-03-17'), ...[1, 2, 3, 4].map((i) => t(`Llamado ${i}`, 'a2', '2026-03-18'))];
  d.reuniones.push({ id: 'dentista', titulo: 'Dentista', fecha: '2026-03-13', hora: '11:00', dur: 30, area: 'a4' });
  localStorage.setItem('sami.datos', JSON.stringify(d));
});
await p.reload();
await seccion('Ajustes');
await boton('Agregar vacaciones').tap();
await p.getByLabel('Primer día').fill('2026-03-15');
await p.getByLabel('Último día').fill('2026-03-13');
await guardarFicha();
assert.equal(await p.locator('dialog .error').textContent(), 'La vuelta no puede ser antes de la salida.');
await p.getByLabel('Primer día').fill('2026-03-13');
await p.getByLabel('Último día').fill('2026-03-15');
await guardarFicha();
await boton('Del 13 de marzo al 15 de marzo').waitFor();
await foto('ajustes-vacaciones');
await seccion('Hoy');
await boton('Día siguiente').tap();
await p.getByText('Ese día estás de vacaciones.').waitFor();
await boton('Volver a hoy').tap();
await p.clock.fastForward('18:20:00');
await boton('Pasar al lunes 16').tap();
await p.getByText('Pasado al lunes 16.').waitFor();
assert.equal(JSON.parse(await leer()).tareas[0].fecha, '2026-03-16');
await p.clock.fastForward('14:00:00');
await p.getByText('Estás de vacaciones hasta el domingo 15.').waitFor();
await p.getByText('Lo del trabajo y los proyectos te espera el lunes 16.').waitFor();
assert.equal(await p.locator('#hoja').getByText(/Empezá por|Se te está pasando|Prioridades/).count(), 0);
assert.equal(await p.locator('.espera li').count(), 5);
await p.getByText('Y 1 más').waitFor();
await p.locator('.fila', { hasText: 'Regar las plantas' }).waitFor();
await p.locator('.bloque', { hasText: 'Dentista' }).waitFor();
assert.equal(await p.locator('.mes .libre').count(), 3);
await foto('vacaciones');
await boton('Tenue').tap(); await foto('vacaciones-tenue'); await boton('Más luz').tap();
await boton('Ver el día completo').tap();
await p.getByLabel('Prioridad 1', { exact: true }).waitFor();
await boton('Volver al descanso').tap();
await seccion('Semana'); await foto('vacaciones-semana'); await seccion('Hoy');
await p.clock.fastForward(72 * 3600000);
await caja.getByText('Empezá por').waitFor();
await p.locator('.fila', { hasText: 'Entregar el informe' }).waitFor();

await cerrar();
console.log('Pantalla, proyectos y vacaciones: todo bien');
