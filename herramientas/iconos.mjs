// Dibuja los iconos de la app con su propia letra. Se corre sólo si cambia el dibujo.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const APP = new URL('../app/', import.meta.url).pathname;
const letra = readFileSync(APP + 'fuentes/figtree.woff2').toString('base64');
const nav = await chromium.launch(), p = await nav.newPage();
for (const t of [180, 192, 512]) {
  await p.setViewportSize({ width: t, height: t });
  await p.setContent(`<style>@font-face{font-family:F;font-weight:300 900;src:url(data:font/woff2;base64,${letra})}body{margin:0;background:#242228;height:100vh;display:grid;place-items:center;color:#fff;font:650 62vw/1 F}
    b{font-weight:inherit;translate:0 -3vw}</style><b>S</b>`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `${APP}iconos/icono-${t}.png` });
}
await nav.close();
