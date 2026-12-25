// Escribe en app/sw.js la lista de archivos y una versión calculada de su contenido.
// Sin eso, el iPad seguiría abriendo la versión vieja que tiene guardada.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const APP = new URL('../app/', import.meta.url).pathname;
export function calcular() {
  const archivos = readdirSync(APP, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile()).map((d) => `${d.parentPath}/${d.name}`.replace(/\/+/g, '/').slice(APP.length))
    .filter((f) => f !== 'sw.js' && !f.endsWith('.txt') && !f.startsWith('.')).sort();
  const h = createHash('sha256');
  for (const f of archivos) h.update(f).update(readFileSync(APP + f));
  return { archivos, version: h.digest('hex').slice(0, 10) };
}
export const leerSW = () => readFileSync(APP + 'sw.js', 'utf8');
export function conVersion(sw) {
  const { archivos, version } = calcular();
  return sw.replace(/const VERSION = .*;/, `const VERSION = '${version}';`)
    .replace(/const ARCHIVOS = \[[^\]]*\];/, `const ARCHIVOS = ${JSON.stringify(['./', ...archivos]).replaceAll('"', "'").replaceAll(',', ', ')};`);
}
if (import.meta.url === `file://${process.argv[1]}`) writeFileSync(APP + 'sw.js', conVersion(leerSW()));
