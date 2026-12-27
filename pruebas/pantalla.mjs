// Maneja Sami como lo haría una persona, en tamaño iPad Air 11".
// Uso: npm run pantalla [carpeta-para-las-fotos]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');

const fotos = process.argv[2], raiz = mkdtempSync(join(tmpdir(), 'sami-'));
cpSync(new URL('../app/', import.meta.url).pathname, raiz, { recursive: true });
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = createServer((q, r) => {
  let p = new URL(q.url, 'http://x').pathname.replace(/^\/sami\/app/, '');
  if (p.endsWith('/')) p += 'index.html';
  try { r.setHeader('content-type', TIPOS[extname(p)] ?? 'text/plain'); r.end(readFileSync(join(raiz, p))); } catch { r.statusCode = 404; r.end(); }
});
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const URL_APP = `http://127.0.0.1:${srv.address().port}/sami/app/`;

const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, locale: 'es-AR', timezoneId: 'America/Argentina/Buenos_Aires', acceptDownloads: true });
const p = await ctx.newPage(), fallas = [];
p.setDefaultTimeout(8000);
p.on('pageerror', (e) => fallas.push(e.message));
p.on('console', (m) => { if (m.type() === 'error') fallas.push(m.text()); });
await p.clock.install({ time: new Date('2026-03-11T10:40:00-03:00') });
const boton = (n, o) => p.getByRole('button', { name: n, ...o });
const seccion = (n) => p.getByRole('navigation').getByRole('button', { name: n }).click();
const chip = (n) => p.locator('dialog .chips label', { hasText: n }).tap();
const guardarFicha = () => p.locator('dialog button.lleno').tap();
const foto = async (n) => {
  for (const [o, width, height] of [['h', 1180, 820], ['v', 820, 1180], ['m', 590, 820]]) {
    await p.setViewportSize({ width, height });
    const sobra = await p.evaluate(() => [document.documentElement, document.querySelector('#hoja')].map((e) => e.scrollWidth - e.clientWidth));
    assert.ok(Math.max(...sobra) <= 0, `${n} ${o}: se sale de costado ${sobra}`);
    const afuera = await p.locator('.tarjeta .fila:visible, .tarjeta .renglon:visible').evaluateAll((fs) => fs.filter((f) => f.getBoundingClientRect().right > f.closest('.tarjeta').getBoundingClientRect().right - 8).map((f) => f.textContent));
    assert.deepEqual(afuera, [], `${n} ${o}: renglones que se salen de su tarjeta`);
    const chicos = await p.locator('#hoja button:visible, #solapas button:visible').evaluateAll((bs) => bs.filter((b) => b.offsetHeight < 43 || (b.offsetWidth < 43 && !b.matches('.cita'))).map((b) => b.className + b.textContent));
    assert.deepEqual(chicos, [], `${n} ${o}: botones chicos para el dedo`);
    if (fotos) await p.screenshot({ path: `${fotos}/${n}-${o}.png` });
  }
  await p.setViewportSize({ width: 1180, height: 820 });
};

await p.goto(URL_APP);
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
const leer = () => p.evaluate(() => localStorage.getItem('sami.datos'));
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

// Datos ilegibles: se avisa y se apartan
await p.evaluate(() => localStorage.setItem('sami.datos', '{roto'));
await p.reload();
await p.getByText('No se borró').waitFor();
assert.equal(await p.evaluate(() => localStorage.getItem('sami.datos.ilegibles')), '{roto');

assert.deepEqual(fallas, []);
console.log('Pantalla: todo bien');
await nav.close();
srv.close();
