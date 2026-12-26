// Dibuja los iconos de la app con la cara de Sami. Se corre sólo si cambia el dibujo.
import { createRequire } from 'node:module';
import { carita } from '../app/js/dibujos.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const APP = new URL('../app/', import.meta.url).pathname;
const nav = await chromium.launch(), p = await nav.newPage();
for (const t of [180, 192, 512]) {
  await p.setViewportSize({ width: t, height: t });
  await p.setContent(`<style>body{margin:0;background:#cdbcf7;height:100vh;display:grid;place-items:center}svg{width:74vw}</style>${carita}`);
  await p.screenshot({ path: `${APP}iconos/icono-${t}.png` });
}
await nav.close();
