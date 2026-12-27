// Guarda la app en el iPad para que abra sin internet. Las dos constantes las
// escribe `npm run version`.
const VERSION = '0a1d193719';
const ARCHIVOS = ['./', 'estilos.css', 'fuentes/figtree.woff2', 'iconos/icono-180.png', 'iconos/icono-192.png', 'iconos/icono-512.png', 'index.html', 'js/app.js', 'js/calendario.js', 'js/datos.js', 'js/dibujos.js', 'js/fechas.js', 'js/fichas.js', 'js/html.js', 'js/reglas.js', 'js/vistas/ajustes.js', 'js/vistas/areas.js', 'js/vistas/avisos.js', 'js/vistas/descanso.js', 'js/vistas/hoy.js', 'js/vistas/notas.js', 'js/vistas/proyectos.js', 'js/vistas/resumen.js', 'js/vistas/rutinas.js', 'js/vistas/semana.js', 'manifest.webmanifest'];
const CAJA = `sami-${VERSION}`;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CAJA).then((c) => c.addAll(ARCHIVOS.map((a) => new Request(a, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  // Sólo las cajas de Sami: la misma dirección puede alojar otros proyectos.
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('sami-') && k !== CAJA).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'actualizar') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const pedido = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(CAJA).then((c) => c.match(pedido, { ignoreSearch: true })).then((r) => r ?? fetch(e.request)));
});
