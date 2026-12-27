// Corre a la vez las dos pruebas de pantalla. Falla si falla cualquiera.
import { spawn } from 'node:child_process';
const correr = (f) => new Promise((ok) => spawn(process.execPath, [`pruebas/${f}`, ...process.argv.slice(2)], { stdio: 'inherit' }).on('close', ok));
const salidas = await Promise.all(['pantalla.mjs', 'pantalla-proyectos.mjs'].map(correr));
process.exitCode = salidas.every((c) => c === 0) ? 0 : 1;
