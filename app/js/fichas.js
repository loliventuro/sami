// Los formularios que se abren sobre la hoja.
import { html } from './html.js';
import { DIAS, MESES, duracion } from './fechas.js';
import { NOMBRES } from './vistas/avisos.js';
import { NOMBRE_ESTADO } from './vistas/proyectos.js';

const CUARTOS = [15, 30, 45, 60, 75, 90, 105, 120, 150, 180, 210, 240, 300, 360, 420, 480, 540, 600];
const opciones = (pares, valor) => pares.map(([v, t]) => html`<option value="${v}" ${String(v) === String(valor) && html`selected`}>${t}</option>`);
const minutos = (valor) => opciones([...new Set([...CUARTOS, valor])].sort((a, b) => a - b).map((m) => [m, duracion(m)]), valor);
const areas = (datos, valor) => html`<fieldset class="chips"><legend>Área</legend>${datos.areas.map((a) => html`<label class="${a.id}"><input type="radio" name="area" value="${a.id}" ${a.id === valor && html`checked`}><span>${a.nombre}</span></label>`)}</fieldset>`;

const paraCuando = (fecha) => html`<div class="con-boton"><label class="campo">Para cuándo (si querés)<input type="date" name="fecha" value="${fecha}"></label>
  <button type="button" class="suave" data-accion="sinFecha">Sin fecha</button></div>`;

const marco = (titulo, form, d, cuerpo, { boton = 'Guardar', borrar, extra } = {}) => html`<form data-form="${form}" data-id="${d.id ?? ''}" data-paso="${d.paso ?? ''}">
  <h2>${titulo}</h2>${cuerpo}<p class="error" role="alert" hidden></p>
  <div class="botones"><button class="lleno">${boton}</button>${extra}<button type="button" class="suave" data-accion="cerrarFicha">Cancelar</button>
  ${borrar && html`<button type="button" class="borrar" data-accion="${borrar}" data-id="${d.id}" data-paso="${d.paso ?? ''}">Borrar</button>`}</div></form>`;

export const fichas = {
  reunion(datos, ui, d) {
    const r = datos.reuniones.find((x) => x.id === d.id) ?? { titulo: '', fecha: d.fecha ?? ui.fecha, hora: d.hora ?? '10:00', dur: 30, area: 'a1' };
    const nota = r.id && datos.notas.some((n) => n.reunion === r.id);
    return marco(r.id ? 'Reunión' : 'Agregar reunión', 'reunion', d, html`
      <label class="campo">Con quién o sobre qué<input name="titulo" value="${r.titulo}" autocomplete="off"></label>
      <div class="juntos"><label class="campo">Día<input type="date" name="fecha" value="${r.fecha}"></label>
      <label class="campo">Hora<input type="time" name="hora" value="${r.hora}"></label>
      <label class="campo">Dura<select name="dur">${minutos(r.dur)}</select></label></div>${areas(datos, r.area)}`,
    { borrar: r.id && 'borrarReunion', extra: r.id && html`<button type="button" class="suave" data-accion="notaDeReunion" data-id="${r.id}">${nota ? 'Ver notas' : 'Tomar notas'}</button>` });
  },
  horas(datos, ui, d) {
    const h = datos.horas.find((x) => x.id === d.id) ?? { min: 60, area: 'a1', detalle: '', fecha: ui.fecha };
    return marco(h.id ? 'Horas' : 'Cargar horas', 'horas', d, html`
      <div class="juntos"><label class="campo">Cuánto<select name="min">${minutos(h.min)}</select></label>
      <label class="campo">Día<input type="date" name="fecha" value="${h.fecha}"></label></div>${areas(datos, h.area)}
      <label class="campo">En qué (si querés)<input name="detalle" value="${h.detalle}" autocomplete="off"></label>`, { borrar: h.id && 'borrarHoras' });
  },
  tarea(datos, ui, d) {
    const t = datos.tareas.find((x) => x.id === d.id);
    return marco('Tarea', 'tarea', d, html`<label class="campo">Qué hay que hacer<input name="texto" value="${t.texto}" autocomplete="off"></label>${paraCuando(t.fecha)}${areas(datos, t.area)}
      ${datos.proyectos.length > 0 && html`<label class="campo">Proyecto<select name="proyecto">${opciones([['', 'Ninguno'], ...datos.proyectos.map((p) => [p.id, p.nombre])], t.proyecto ?? '')}</select></label>`}`, { borrar: 'borrarTarea' });
  },
  pasoATarea(datos, ui, d) {
    const n = datos.notas.find((x) => x.id === d.id), r = datos.reuniones.find((x) => x.id === n.reunion);
    return marco('Pasar a tareas', 'pasoATarea', d, html`<p class="explica">${n.pasos.find((p) => p.id === d.paso).texto}</p>${paraCuando(null)}${areas(datos, r?.area ?? 'a1')}`, { boton: 'Pasar a tareas' });
  },
  aviso(datos, ui, d) {
    const tipo = d.tipo ?? 'cumple';
    const a = datos.avisos.find((x) => x.id === d.id)
      ?? { titulo: '', tipo, fecha: ui.hoy, hora: '09:00', repite: { cumple: 'anual', vacuna: 'anual', ejercicio: 'semanal', otro: 'no' }[tipo], dias: [0, 2, 4], antes: { cumple: 7, vacuna: 7 }[tipo] ?? 0 };
    return marco(a.id ? 'Aviso' : 'Agregar aviso', 'aviso', d, html`
      <div class="juntos"><label class="campo">Tipo<select name="tipo">${opciones(Object.entries(NOMBRES), a.tipo)}</select></label>
      <label class="campo">Se repite<select name="repite">${opciones([['no', 'Una sola vez'], ['anual', 'Todos los años'], ['semanal', 'Todas las semanas']], a.repite)}</select></label></div>
      <label class="campo">Qué es<input name="titulo" value="${a.titulo}" autocomplete="off"></label>
      <fieldset class="chips semanal"><legend>Qué días</legend>${DIAS.map((n, i) => html`<label><input type="checkbox" name="dias" value="${i}" ${a.dias.includes(i) && html`checked`}><span>${n.slice(0, 3)}</span></label>`)}</fieldset>
      <div class="juntos"><label class="campo no-semanal">Fecha<input type="date" name="fecha" value="${a.fecha}"></label>
      <label class="campo">Hora<input type="time" name="hora" value="${a.hora}"></label>
      <label class="campo no-semanal">Avisar antes<select name="antes">${opciones([...new Set([0, 1, 2, 3, 7, 14, 30, a.antes])].sort((x, y) => x - y).map((n) => [n, n === 0 ? 'Solo ese día' : n === 1 ? '1 día antes' : `${n} días antes`]), a.antes)}</select></label></div>`,
    { borrar: a.id && 'borrarAviso' });
  },
  proyecto(datos, ui, d) {
    const p = datos.proyectos.find((x) => x.id === d.id) ?? { nombre: '', estado: 'preparacion', area: 'a3', enlace: '' };
    return marco(p.id ? 'Proyecto' : 'Agregar proyecto', 'proyecto', d, html`<label class="campo">Nombre<input name="titulo" value="${p.nombre}" autocomplete="off"></label>
      <label class="campo">En qué está<select name="estado">${opciones(Object.entries(NOMBRE_ESTADO), p.estado)}</select></label>${areas(datos, p.area)}
      <label class="campo">Dirección de su carpeta (si querés)<input name="enlace" value="${p.enlace}" inputmode="url" placeholder="https://drive.google.com/…" autocomplete="off" autocapitalize="off"></label>`, { borrar: p.id && 'borrarProyecto' });
  },
  fechaClave(datos, ui, d) {
    const f = datos.proyectos.find((p) => p.id === d.id).fechas.find((x) => x.id === d.paso) ?? { texto: '', cuando: ui.hoy };
    const c = f.cuando ?? ui.hoy, anio = Number(ui.hoy.slice(0, 4)), suyo = Number(c.slice(0, 4));
    const forma = !f.cuando ? 'nada' : f.cuando.length === 7 ? 'mes' : 'dia';
    return marco(f.id ? 'Fecha clave' : 'Agregar fecha clave', 'fechaClave', d, html`<label class="campo">Qué es<input name="titulo" value="${f.texto}" autocomplete="off"></label>
      <label class="campo">Cuándo<select name="forma">${opciones([['dia', 'Un día'], ['mes', 'Un mes, sin día'], ['nada', 'Sin fecha']], forma)}</select></label>
      <label class="campo si-dia">Día<input type="date" name="dia" value="${forma === 'mes' ? '' : c}"></label>
      <div class="juntos si-mes"><label class="campo">Mes<select name="mes">${opciones(MESES.map((m, i) => [String(i + 1).padStart(2, '0'), m]), c.slice(5, 7))}</select></label>
        <label class="campo">Año<select name="anio">${opciones([...new Set([0, 1, 2, 3, 4].map((i) => anio + i).concat(suyo))].sort().map((a) => [a, a]), suyo)}</select></label></div>`, { borrar: f.id && 'borrarFechaClave' });
  },
  vacaciones(datos, ui, d) {
    const v = datos.vacaciones.find((x) => x.id === d.id) ?? { desde: '', hasta: '' };
    return marco(v.id ? 'Vacaciones' : 'Agregar vacaciones', 'vacaciones', d, html`<div class="juntos"><label class="campo">Primer día<input type="date" name="desde" value="${v.desde}"></label>
      <label class="campo">Último día<input type="date" name="hasta" value="${v.hasta}"></label></div>`, { borrar: v.id && 'borrarVacaciones' });
  },
  copia: (datos, ui, d) => marco('Recuperar esta copia', 'copia', {}, html`<p class="explica">${d.resumen}</p><p class="explica">Va a reemplazar todo lo que hay ahora en Sami.</p>`, { boton: 'Reemplazar con la copia' }),
};
