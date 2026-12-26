import { html, icono, tilde } from '../html.js';
import { perro } from '../dibujos.js';
import { corta } from '../fechas.js';

function hojaDeNota(datos, n) {
  const r = datos.reuniones.find((x) => x.id === n.reunion);
  return html`<article class="nota tarjeta">
    <input class="grande" data-campo="notaTitulo" data-id="${n.id}" value="${n.titulo}" placeholder="Título de la nota" aria-label="Título de la nota">
    <p class="vacio">${corta(n.fecha)}${r && `, reunión de las ${r.hora}`}</p>
    ${n.reunion && datos.rutinas.reunion.length > 0 && html`<ul class="lista guia">${datos.rutinas.reunion.map((p) => html`<li class="fila">
      ${tilde(n.rutina.includes(p.id), p.texto, html`data-accion="notaRutina" data-id="${n.id}" data-paso="${p.id}"`)}<span class="texto ${n.rutina.includes(p.id) ? 'hecha' : ''}">${p.texto}</span></li>`)}</ul>`}
    <textarea class="crece" data-campo="notaCuerpo" data-id="${n.id}" aria-label="Notas" placeholder="Escribí lo que se habló y lo que se decidió" rows="8">${n.cuerpo}</textarea>
    <h2>Próximos pasos</h2>
    <ul class="lista">${n.pasos.map((p) => {
      const t = datos.tareas.find((x) => x.id === p.tarea);
      return html`<li class="fila"><span class="texto ${t?.hecha ? 'hecha' : ''}">${p.texto}</span>
        ${t ? html`<small class="etiqueta ${t.area}">Tarea en ${datos.areas.find((a) => a.id === t.area).nombre}</small>`
          : html`<button type="button" class="suave" data-accion="ficha" data-ficha="pasoATarea" data-id="${n.id}" data-paso="${p.id}">Pasar a tareas</button>`}
        <button type="button" class="redondo chico" data-accion="borrarProximo" data-id="${n.id}" data-paso="${p.id}" aria-label="Borrar próximo paso: ${p.texto}">${icono('cruz')}</button></li>`;
    })}</ul>
    <form class="renglon" data-form="proximoNuevo" data-id="${n.id}"><input name="texto" aria-label="Próximo paso" placeholder="Escribir un próximo paso" enterkeyhint="done" autocomplete="off"><button class="suave">Agregar</button></form>
    <button type="button" class="borrar" data-accion="borrarNota" data-id="${n.id}">Borrar nota</button></article>`;
}

export function notas(datos, ui) {
  const orden = [...datos.notas].sort((a, b) => b.fecha.localeCompare(a.fecha)), abierta = datos.notas.find((n) => n.id === ui.nota);
  return html`<header class="titulo"><h1>Notas</h1>
      <div class="pasar"><button type="button" class="lleno" data-accion="notaNueva">${icono('mas')}Escribir nota</button></div></header>
    ${orden.length === 0 ? html`<div class="tarjeta invitacion">${perro}<p>Acá quedan las notas de tus reuniones. Para escribir la de una reunión, tocala en Hoy y elegí “Tomar notas”.</p></div>`
      : html`<div class="cuaderno"><ul class="indice">${orden.map((n) => html`<li><button type="button" data-accion="abrirNota" data-id="${n.id}" ${n.id === ui.nota && html`aria-current="true"`}><b>${n.titulo || 'Sin título'}</b><small>${corta(n.fecha)}</small></button></li>`)}</ul>
        ${abierta ? hojaDeNota(datos, abierta) : html`<div class="tarjeta invitacion">${perro}<p>Elegí una nota para leerla o seguir escribiendo.</p></div>`}</div>`}`;
}
