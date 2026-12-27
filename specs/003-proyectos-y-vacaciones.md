# 003 — Projects and vacations

**Status:** the owner approved the sketches and the plan in
`docs/superpowers/plans/003-proyectos-y-vacaciones.md` on 2026-12-27. Built, not yet
published nor used on the iPad. *Asked* is what the owner requested or approved in the sketches. *Assumed* was
chosen by the agent, is cheap to change, and the owner has not decided it.

Extends `001` (a new section) and `002` (the summary stays quiet on vacation).

## Objective

*Asked.* Follow the owner's projects inside Sami: where each one stands, what comes next,
which dates matter. And tell Sami about vacations, so it stops asking for work.

**Approaches.** *Follow-up* (picked by the owner): status, next step, key dates, tasks and
things to remember, with a link to the documents. *Full archive*, with the documents
inside Sami: heavier, and the iPad's storage is not the place for the only copy.

## What enters

- *Asked:* **a *Proyectos* section** between *Semana* and *Áreas*. Each card shows the
  status, the next step, the nearest key date and how many tasks are left.
- *Asked:* **an open project:** next step, the tasks after it, key dates (which may have
  only a month, or nothing yet), free text to remember, and a button that opens its folder.
- *Asked:* **the next step is not typed twice:** it is the undone task with the earliest date.
- *Asked:* **vacations.** On those days *Hoy* says until when, leaves work and projects
  aside, lists what waits for the return and keeps the reminders. The month tints the days.

*Assumed:*

- Statuses: *En preparación*, *En marcha*, *En pausa*, *Terminado*. They change the label
  and the order (the last two go at the end), never what *Hoy* shows.
- A project belongs to one of the four areas: it gives the colour, and the area of the
  tasks written inside it.
- Undated tasks go last, in the order they were written.
- Key dates with an exact day appear in *Hoy*, *Semana* and the month on that day.
- Vacations are loaded in *Ajustes*, from one day to another, both included.
- On vacation, what waits is every task that is in a project or outside the *Personal*
  area (the fourth). Personal tasks, and the day's meetings if any, stay visible.
- *Cuando vuelvas* lists what is overdue by then or due in the first seven days back:
  five rows, then how many more.
- *Ver el día completo* brings back the usual day: nothing is out of reach.
- *Pasar a mañana* on the eve of a vacation passes to the day of return, and says so.

## What does not

Documents inside Sami, reading or changing Drive, percentages of progress, charts, other
people, subtasks, repeating tasks, notifications, holidays, and moving the date of a task
that falls inside a vacation: on return it shows as overdue and the owner decides.

## Data

- `proyectos`: `{ id, nombre, estado, area, enlace, recordar, fechas: [{ id, texto, cuando }] }`.
  `cuando` is a day (`AAAA-MM-DD`), a month (`AAAA-MM`) or `null`. `enlace` is an `https`
  address or empty; anything else is discarded when read.
- A task gains `proyecto`: an id, or `null`. One pointing to a missing project reads as `null`.
- `vacaciones`: `{ id, desde, hasta }`. A range that ends before it starts is discarded.

The stored version stays at 1: whatever is missing reads as empty, so older data and older
backups open as they are. Next step, counts and return day are derived, never stored.

## Flows

**Deleting a project keeps its tasks** in their area, and offers *Deshacer*.

**The folder button leaves Sami** and needs internet. It is a plain link: Sami sends
nothing, and the policy in `app/index.html` does not change.

**Two vacations in a row** count as one for the day of return.

**Coming back early:** the vacation is edited or deleted in *Ajustes*.

## Acceptance

`AGENTS.md` › *Quality Bar*, plus: the owner loads a real project and a real vacation on the
iPad and recognises the sketches in them.

## Tests

`pruebas/proyectos.test.js` for the rules, `pruebas/datos.test.js` for older data and the
backup round trip, `pruebas/pantalla-proyectos.mjs` for the path by touch.

## Agent notes

- The repository is public: the owner's projects, dates and amounts are typed in the app.
  Examples here, in tests and in the guide are invented.
- Not in the sketches, to point out when showing it: *Ver el día completo*, personal tasks
  on vacation, and key dates appearing in *Hoy*.
