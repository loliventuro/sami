# Sami Gets Ahead — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** dates on tasks, and a summary at the top of *Hoy* that says what the day
holds, where to start and what is slipping.

**Architecture:** `reglas.js` derives everything from the data and the clock, with
no drawing; a new `vistas/resumen.js` turns that into sentences and buttons;
`app.js` stays the only place that changes data. The summary is never stored.

**Tech Stack:** plain JavaScript modules, Node's test runner, Playwright.

**Spec:** `specs/002-sami-se-adelanta.md`

**Status:** approved by the owner on 2026-12-26. Tasks 1 to 4 are built; the gate is open.

## Global Constraints

- No libraries, no build step, nothing leaves the device.
- Everything on screen in Rioplatense Spanish, no jargon. Invented names in tests.
- Buttons at least 43 px for the finger; small text at 4.5:1; nothing animated.
- After touching `app/`, run `npm run version` before the tests.
- End of the day: 18:00. Free stretch: 30 minutes or more. Slipping list: 3 rows.
- The guide and `CHANGELOG.md` (section `0.5.0`) go in the same commit as each change.
- Commit on `main` locally. **Do not push: a push publishes.** Only after the owner says so.

## Review Focus

1. A task's date is missing, malformed or from an old backup: it reads as no date (Task 1).
2. The app stays open past 18:00 or midnight: the summary changes by itself (Task 3).
3. Tomorrow already has its three priorities: nothing is overwritten or lost (Task 4).
4. Dozens of overdue tasks: three rows and a count, *Hoy* stays usable (Task 3).
5. Overlapping or back-to-back meetings: no free stretch is announced inside one (Task 2).

---

### Task 1: A date on tasks

**Files:** Modify `app/js/datos.js`, `reglas.js`, `fichas.js`, `app.js`,
`vistas/areas.js`, `vistas/hoy.js`, `vistas/semana.js`, `estilos.css`,
`docs/guia/dia-a-dia.md`, `CHANGELOG.md`. Test `pruebas/datos.test.js`,
create `pruebas/adelanto.test.js`.

**Interfaces — produces:** a task is `{ id, texto, area, hecha, fecha }`, `fecha`
being `'AAAA-MM-DD'` or `null`; `tareasDe(datos, f)` in `reglas.js` returns the
tasks of that date, undone first.

- [ ] **Step 1: failing tests.** In `lleno()` give the task `fecha: '2026-01-02'`, and add:

```js
test('una tarea sin fecha, o con una que no existe, queda sin fecha', () => {
  const d = normalizar({ tareas: [{ texto: 'a' }, { texto: 'b', fecha: '2026-02-31' }, { texto: 'c', fecha: '2026-02-28' }] });
  assert.deepEqual(d.tareas.map((t) => t.fecha), [null, null, '2026-02-28']);
});
```

In `adelanto.test.js`, `tareasDe` on tasks dated that day (one done, listed first),
another day and undated returns only that day's, undone first.

- [ ] **Step 2:** `npm test` → those fail, and the output names both files.
- [ ] **Step 3: data.** `normalizar` keeps `fecha` when `esFecha`, else `null`. The three
  places in `app.js` that create or edit tasks (`tarea`, `pasoATarea`, `tareaNueva`) always set it.
- [ ] **Step 4: forms.** `tarea` and `pasoATarea` get `<input type="date" name="fecha">`
  labelled *Para cuándo (si querés)* and a *Sin fecha* button (action `sinFecha`) that empties it.
- [ ] **Step 5: screens.**
  - *Áreas*: pending tasks sorted by date, undated last in their current order; under
    the text, `corta(fecha)`, with class `vencido` when it is before today.
  - *Hoy*, any day being viewed: a *Tareas* list between *Prioridades* and *Avisos*,
    only if that day has any. Tick, and tapping the text opens the form. The month
    marks days with undone tasks.
  - *Semana*: the day's tasks in the row above the hours, with the *Áreas* icon (a tick would read as done), struck when done.
- [ ] **Step 6:** `npm run version && npm test` → all pass. Guide and changelog. Commit
  `feat: let a task have a date`.

### Task 2: The rules of the summary

**Files:** Modify `app/js/reglas.js`. Test `pruebas/adelanto.test.js`.

**Interfaces — produces** (`ahora` in minutes, `hoy` a date):

```js
momento(ahora)               // 'manana' before 13:00, 'dia' before 18:00, then 'fin'
panorama(reuniones, ahora)   // { total, faltan, enCurso, proxima, libre: { desde, hasta } | null }
porDonde(datos, hoy)         // { tipo: 'tarea' | 'prioridad', id | i, texto, faltan } | null
pasando(datos, hoy)          // [{ tipo: 'tarea' | 'aviso', id, texto, faltan } | { tipo: 'horas', min, fecha }]
quedo(datos, hoy)            // { prioridades: [{ i, texto }], tareas: [task] }
```

`libre` is the first stretch of 30 minutes or more after the current meeting, or the
next one; `hasta` is `null` when no meeting follows. `faltan` in tasks is
`distancia(hoy, fecha)`, `null` for priorities. `pasando` includes every overdue
task; the view leaves out the one already shown as the start. `fecha` in `horas` is
the oldest day not passed. `quedo` leaves out priorities already written in tomorrow.

- [ ] **Step 1: failing tests**, one each:
  - `momento`: 779 → `manana`, 780 → `dia`, 1079 → `dia`, 1080 → `fin`.
  - Meetings 10:00 (60 min) and 15:00 (30), at 9:00 → next at 10:00, free 660 to 900.
    At 10:30 → the first is `enCurso`, same stretch. At 16:00 → `faltan` 0, `libre` null.
  - Meetings 10:00 (120), 11:00 (30) and 12:10 (30), at 9:00 → free from 760, `hasta` null.
  - `porDonde`: with tasks overdue 2 and 5 days, one due today and a priority → the
    5-day one; removing them in turn gives the 2-day one, today's, the priority, `null`.
    Done tasks and blank or done priorities never appear.
  - `pasando`: hours not passed yesterday in `a1` appear; in `a4`, or today's, do not.
    A one-time reminder two days past and not done appears; done, it does not.
  - `quedo`: an undone priority already in tomorrow's (extra spaces aside) is left out.
- [ ] **Step 2:** `npm test` → fail because the functions do not exist.
- [ ] **Step 3:** implement; reuse `partir`, `avisosPara`, `tareasDe`, `sumaMin`.
- [ ] **Step 4:** `npm run version && npm test` → pass. Commit `feat: derive what the day needs`.

### Task 3: The summary in *Hoy*

**Files:** Create `app/js/vistas/resumen.js`. Modify `vistas/hoy.js` (it replaces
`consejo` on the current day; other days keep their sentence), `app.js`,
`estilos.css`, `AGENTS.md` (only if its map no longer holds), guide, changelog.
Test `pruebas/adelanto.test.js`, `pruebas/pantalla.mjs`.

**Interfaces — consumes** Task 2. **Produces** `resumen(datos, ui)` and
`frase(panorama, ahora)`, which returns the text about the meetings.

- [ ] **Step 1: failing tests** for `frase`, with these exact texts:

| Situation | Text |
|---|---|
| none today | `No tenés reuniones hoy.` |
| all over | `Ya terminaron tus reuniones de hoy.` |
| two ahead, none past | `Tenés 2 reuniones. La primera es a las 10:00. Después te queda libre de 11:00 a 15:00.` |
| only one, ahead | `Tenés una reunión, a las 10:00. Después te queda libre el resto del día.` |
| next within 60 min | `En 20 min tenés “Equipo”.` + the free stretch |
| one going on | `Estás en “Equipo” hasta las 11:00.` + the free stretch |
| some past, next later | `Estás libre hasta las 15:00, cuando tenés “Equipo”.` + the free stretch |

- [ ] **Step 2:** `npm test` → fail. Implement `frase`. → pass.
- [ ] **Step 3: draw.** Under the greeting: the sentence, then **Empezá por** (tick, text
  that opens the task, reason) and **Se te está pasando**.
  - Reasons: `Vence hoy`, `Venció ayer`, `Venció hace N días`, `Es tu prioridad N`.
  - Nothing to start with: `¿Qué tres cosas importan hoy?`; if the priorities were
    written and are all done: `Hiciste todas tus prioridades.`
  - Slipping task: *Hacerla hoy* (action `tareaHoy`, sets today) and *Cambiar fecha*
    (opens its form). Reminder: tapping opens it. Hours: `Te quedaron 3 h sin pasar al
    sistema.` and *Ver*, which opens the oldest day.
  - Three rows at most, then `Y N más`, which opens *Áreas* (*Avisos* if only reminders are left). The hours row always shows.
  - No slipping items: the heading is not drawn.
- [ ] **Step 4: keep it fresh.** Leaving a priority redraws, **only if no field has the
  focus**: redrawing while typing closes the iPad keyboard.
- [ ] **Step 5: by touch**, in `pantalla.mjs`: date a task yesterday, see it under
  *Empezá por*; add four more and see three rows and the count; *Hacerla hoy* moves
  one; the clock passes 18:00 and then midnight with the app open and the summary changes.
- [ ] **Step 6:** `npm run version`, `npm test` and `npm run pantalla` → `Pantalla: todo
  bien`. **Look at the pictures**, both finishes and *Tenue*. Guide, changelog. Commit
  `feat: open the day with a summary`.

### Task 4: Close the day

**Files:** Modify `app/js/datos.js`, `app.js`, `vistas/resumen.js`, guide, changelog.
Test `pruebas/adelanto.test.js`, `pruebas/pantalla.mjs`.

**Interfaces — consumes** `quedo`. **Produces** `pasarAManana(datos, pendiente, manana)` in
`datos.js`, `pendiente` being what `quedo` returned: changes `datos` and returns how many priorities did not fit.

- [ ] **Step 1: failing tests.** Two undone priorities and a task due today, tomorrow with
  one written: both go into the empty places, the task gets tomorrow's date, returns 0,
  today's stay. Tomorrow with three written: they stay untouched, the task still
  passes, returns 2. Running it twice duplicates nothing.
- [ ] **Step 2:** `npm test` → fail. Implement. → pass.
- [ ] **Step 3: draw.** In `fin`, **Quedó sin hacer** with its list and *Pasar a mañana*
  replaces *Empezá por*; with nothing left, `No quedó nada pendiente de hoy.` The
  action goes through `cambiar` with `borrado`: `Pasado a mañana.` or, if some did not
  fit, `Mañana ya tiene sus tres prioridades. Quedaron N acá.` Both offer *Deshacer*.
- [ ] **Step 4: by touch:** at 19:00 pass to tomorrow, undo, pass again, open tomorrow.
- [ ] **Step 5:** same checks as Task 3. Commit `feat: pass what was left to tomorrow`.

### Task 5: The gate

- [ ] Restore a backup made with 0.4.0 and check that everything is there.
- [ ] One fresh review of the whole change; fix what it finds.
- [ ] Show the owner the app running on the Mac. **With their yes**, push.
- [ ] The owner accepts *Actualizar* on the iPad, checks that what they had is still
  there, and uses it one morning and one evening. Update `docs/estado.md`.

## Before starting

`npm run pantalla` needs Playwright, which is not on this Mac. Installing it is a
free download, outside this repository, and needs the owner's yes.
