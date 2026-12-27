# Projects and Vacations — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** a *Proyectos* section that follows each project, and vacations that keep *Hoy* quiet.

**Architecture:** projects and vacations are two new lists in the stored data; a task points
to its project. `reglas.js` derives the next step, the nearest date and the day of return;
new files in `vistas/` draw them; `app.js` stays the only place that changes data.

**Tech Stack:** plain JavaScript modules, Node's test runner, Playwright.

**Spec:** `specs/003-proyectos-y-vacaciones.md`

**Status:** approved by the owner on 2026-12-27. Tasks 1 to 4 are built; the gate is open.

## Global Constraints

- No libraries, no build step, no change to the policy in `app/index.html`.
- Everything on screen in Rioplatense Spanish, no jargon. Invented names and dates in tests.
- Buttons at least 43 px for the finger; small text at 4.5:1; nothing animated.
- After touching `app/`, run `npm run version` before the tests.
- *Cuando vuelvas*: tasks up to the seventh day back, 5 rows. The *Personal* area is `a4`.
- The guide and `CHANGELOG.md` (section `0.6.0`) go in the same commit as each change.
- Commit on `main` locally. **Do not push: a push publishes.** Only after the owner says so.

## Review Focus

1. Data or a backup from 0.5.0, without projects or vacations: opens whole (Task 1).
2. The eve of a vacation, after 18:00: what is left goes to the return, not into it (Task 4).
3. A folder address that is not `https`, such as `javascript:`: never becomes a link (Task 1).
4. A deleted project, or a task pointing to a missing one: no task disappears (Tasks 1 and 3).
5. A meeting or a personal task during the vacation: still visible (Task 4).

---

### Task 1: The data

**Files:** Modify `app/js/datos.js`, `app/js/fechas.js`. Test `pruebas/datos.test.js`.

**Interfaces — produces:** `ESTADOS = ['preparacion', 'marcha', 'pausa', 'terminado']`;
`esEnlace(x)` in `datos.js`, true only for a valid `https:` address; `esMes(x)` in
`fechas.js`, true for `'AAAA-MM'` with a real month; the shapes in the spec's *Data*.

- [ ] **Step 1: failing tests.** Add one project, one linked task and one vacation to
  `lleno()`, so the existing round trip covers them, and:

```js
test('lo guardado antes de los proyectos abre entero', () => {
  const d = normalizar({ version: 1, tareas: [{ id: 't', texto: 'a' }] });
  assert.deepEqual([d.proyectos, d.vacaciones, d.tareas[0].proyecto], [[], [], null]);
});
test('un proyecto con partes raras conserva lo que se entiende', () => {
  const d = normalizar({
    proyectos: [{ id: 'p', nombre: 'Huerta', estado: 'x', enlace: 'javascript:alert(1)',
      fechas: [{ texto: 'a', cuando: '2026-03' }, { texto: 'b', cuando: '2026-13' }, { texto: 'c', cuando: '2026-03-10' }] }],
    tareas: [{ texto: 'a', proyecto: 'p' }, { texto: 'b', proyecto: 'nadie' }],
    vacaciones: [{ desde: '2026-03-10', hasta: '2026-03-02' }, { desde: '2026-03-02', hasta: '2026-03-02' }],
  });
  assert.deepEqual([d.proyectos[0].estado, d.proyectos[0].enlace], ['preparacion', '']);
  assert.deepEqual(d.proyectos[0].fechas.map((f) => f.cuando), ['2026-03', null, '2026-03-10']);
  assert.deepEqual(d.tareas.map((t) => t.proyecto), ['p', null]);
  assert.equal(d.vacaciones.length, 1);
});
```

- [ ] **Step 2:** `npm test` → both fail, and the output names the file.
- [ ] **Step 3:** implement in `inicial` and `normalizar`. A project without a name reads as
  `Proyecto`. The three places in `app.js` that create tasks set `proyecto: null`.
- [ ] **Step 4:** `npm run version && npm test` → pass. Commit `feat: store projects and vacations`.

### Task 2: The rules

**Files:** Modify `app/js/reglas.js`, `app/js/fechas.js`. Create `pruebas/proyectos.test.js`.

**Interfaces — produces:**

```js
pendientesDe(datos, id)      // undone tasks of a project, earliest first, undated last; [0] is the next step
fechaCercana(proyecto, hoy)  // the nearest key date not past, or null
enVacaciones(datos, f)       // the vacation holding that day, or null
vuelta(datos, f)             // first day from f on that is not vacation; f itself if it is not
espera(tarea)                // true if it waits during a vacation: in a project, or area other than a4
alVolver(datos, f)           // undone, waiting, dated up to vuelta + 6 days; earliest first
diaEscrito(f, ref)           // in fechas.js: 'lunes 9', or 'lunes 9 de marzo' if ref is in another month
```

- [ ] **Step 1: failing tests**, one each:
  - `pendientesDe`: undated, 10 March, done, 5 March → 5, 10, undated.
  - `fechaCercana` on 10 March: past day, `2026-03`, 20 March, undated → 20 March; without
    it → `2026-03`; without that → the undated one; only the past one → `null`.
  - `vuelta`: vacation 2 to 8 March, from the 4th → the 9th; plus another 9 to 11 → the 12th;
    from 1 March → 1 March. `enVacaciones` holds on the 2nd and the 8th, not the 1st or 9th.
  - `alVolver` with return on the 9th: overdue, 15 March → in; 16 March, undated, done,
    personal without a project → out; personal inside a project → in.
- [ ] **Step 2:** `npm test` → fail because the functions do not exist. Implement. → pass.
- [ ] **Step 3:** commit `feat: derive the next step and the day of return`.

### Task 3: The *Proyectos* section

**Files:** Create `app/js/vistas/proyectos.js`, `docs/guia/proyectos.md`. Modify `app.js`,
`fichas.js`, `html.js` (folder icon), `estilos.css`, `vistas/hoy.js`, `vistas/resumen.js`,
`vistas/semana.js`, `vistas/areas.js`, `docs/guia-de-uso.md`, `CHANGELOG.md`, `AGENTS.md`
(only if its map no longer holds). Test `pruebas/pantalla.mjs`.

**Interfaces — consumes** Task 2. **Produces** `proyectos(datos, ui)`; `ui.proyecto` is the
open project's id or `null`; pressing *Proyectos* in the bar always shows the list.

- [ ] **Step 1: the path by touch, failing**, in `pantalla.mjs`: add project *Huerta*; write
  three tasks and date two; the earliest is under *Próximo paso*; tick it and the next one
  goes up; add a key date by month and one by day; the dated task appears in *Hoy*; delete
  the project, find its tasks in *Áreas*, undo.
- [ ] **Step 2: list.** Cards as in the sketch: band in the area's colour, status, *Próximo
  paso* with its tick, key date, `N tareas pendientes`, *Abrir*. Empty: `Todavía no hay
  proyectos.` *En pausa* and *Terminado* at the end.
- [ ] **Step 3: open project.** *Próximo paso*, *Después* with the one-line form and the
  done ones folded, *Fechas clave*, *Para recordar* (saved while typing, like the notes).
  The folder button is `<a target="_blank" rel="noopener noreferrer">`: `Abrir carpeta en
  Drive` when the address is on `drive.google.com`, else `Abrir carpeta`; without an address, not drawn.
- [ ] **Step 4: forms.** `proyecto` (name, status, area, folder address; errors `Escribí el
  nombre.` and `La dirección tiene que empezar con https://`) and `fechaClave` (what it is,
  and a choice *Un día* / *Un mes* / *Sin fecha*). The month is two lists, month and year:
  Safari's month field is not relied on. The task form gains *Proyecto*, only if there are any.
- [ ] **Step 5: elsewhere.** A task's project name goes in its small line in *Hoy*, the
  summary and *Áreas*. Key dates with a day: in *Hoy* under *Fechas clave*, only if that day
  has any; in *Semana* above the hours; marked in the month. Tapping one opens the project.
- [ ] **Step 6:** `npm run version`, `npm test`, `npm run pantalla` → `Pantalla: todo bien`.
  **Look at the pictures**: portrait and landscape, both finishes, *Tenue*. Guide,
  changelog. Commit `feat: follow projects`.

### Task 4: Vacations

**Files:** Create `app/js/vistas/descanso.js`. Modify `vistas/hoy.js`, `vistas/resumen.js`,
`vistas/semana.js`, `vistas/ajustes.js`, `fichas.js`, `app.js`, `reglas.js` (`quedo`),
`estilos.css`, `docs/guia/dia-a-dia.md`, `CHANGELOG.md`. Test `pruebas/adelanto.test.js`,
`pruebas/pantalla.mjs`.

**Interfaces — consumes** Task 2. **Produces** `descanso(datos, ui)`, which replaces the
summary and the work cards on a vacation day; `ui.completo`, true after *Ver el día
completo*, false again when the day changes.

- [ ] **Step 1: failing tests.** `quedo`, on the eve of a vacation, compares against the
  priorities of the day of return, not of tomorrow. By touch: load a vacation in *Ajustes*;
  on the eve at 19:00 the button reads `Pasar al lunes 9` and the task gets that date;
  the next day *Hoy* is quiet; a personal meeting that day is visible; the day after the
  end, the usual summary is back.
- [ ] **Step 2: *Ajustes*.** A *Vacaciones* list with its form (from, to; error `La vuelta no
  puede ser antes de la salida.`) and delete with *Deshacer*.
- [ ] **Step 3: *Hoy*.** Exact texts: `Estás de vacaciones hasta el domingo 8.`; `Hoy
  descansá`; `Lo del trabajo y los proyectos te espera el lunes 9.`; `Cuando vuelvas`;
  `Y N más`; `Ver el día completo`; and, looking from another day, `Ese día estás de
  vacaciones.` Then personal tasks (today's and overdue) and *Avisos*. At the side, the
  month tinted, and *Reuniones* only if there are any. Nothing waiting: that card is not drawn.
- [ ] **Step 4: *Semana*** tints the vacation days; what they hold stays visible.
- [ ] **Step 5:** same checks as Task 3. Commit `feat: rest on vacation days`.

### Task 5: The gate

- [ ] Restore a backup made with 0.5.0 and check that everything is there.
- [ ] One fresh review of the whole change; fix what it finds.
- [ ] Show the owner the app running on the Mac, pointing out what the sketches did not
  have. **With their yes**, push.
- [ ] The owner saves a copy, accepts *Actualizar* on the iPad, checks that what they had is
  still there, and loads a project and a vacation. Update `docs/estado.md`.
