// Dibuja los iconos de la app con su propia letra. Se corre sólo si cambia el dibujo.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const APP = new URL('../app/', import.meta.url).pathname;
const letra = readFileSync(APP + 'fuentes/caprasimo.woff2').toString('base64');
const nav = await chromium.launch(), p = await nav.newPage();
for (const t of [180, 192, 512]) {
  await p.setViewportSize({ width: t, height: t });
  await p.setContent(`<style>@font-face{font-family:C;src:url(data:font/woff2;base64,${letra})}body{margin:0;background:#0f5c63;height:100vh;overflow:hidden;position:relative}
    i{position:absolute;left:0;top:0;bottom:0;width:13%;background:#0b474d}b{position:absolute;left:13%;right:0;top:50%;transform:translateY(-54%);text-align:center;font:400 66vw/1 C;color:#fdfefe}
    u{position:absolute;right:13%;top:0;width:9%;height:27%;background:#e0a21b;clip-path:polygon(0 0,100% 0,100% 100%,50% 78%,0 100%)}</style><i></i><b>S</b><u></u>`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `${APP}iconos/icono-${t}.png` });
}
await nav.close();
