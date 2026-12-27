// Lo que comparten las pruebas de pantalla: servir la app y tocarla como en un iPad Air 11".
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { cpSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');

export const fotos = process.argv[2];

/** Abre Sami a la hora pedida, con su propia copia de la app y su propio navegador. */
export async function preparar(hora) {
  const raiz = mkdtempSync(join(tmpdir(), 'sami-'));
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
  await p.clock.install({ time: new Date(hora) });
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
  const leer = () => p.evaluate(() => localStorage.getItem('sami.datos'));
  await p.goto(URL_APP);
  /** Sin errores en toda la vuelta, y se cierra. */
  const cerrar = async () => { assert.deepEqual(fallas, []); await nav.close(); srv.close(); };
  return { p, ctx, srv, raiz, boton, seccion, chip, guardarFicha, foto, leer, cerrar };
}
