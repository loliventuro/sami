# 001 — The planner

**Status:** the owner said to start on 2026-12-25 and accepted reminders by
option B. The plan is in `docs/superpowers/plans/001-primera-version.md`.
*Asked* is what the owner requested. *Assumed* was chosen by the agent so as not
to stall, is cheap to change, and the owner has not decided it.

## Objective

*Asked.* A personal planner in Spanish, installed on an iPad Air 11" M3 from
Safari, with a pretty, personal design.

**The look** follows four dashboards the owner sent on 2026-12-26, open to
iteration: a greeting by name, the day's numbers on top, month and agenda on
the right. The owner then asked for something **not so childish**, with two
references: a calendar app (white, hairlines, black, pastels only on events, a
week with hours) and a dashboard with a dark sidebar and muted tones. So: no
illustrations, no candy colours, no bubbly shapes. Rejected before: a cloth-bound
notebook, and a soft pastel version with a dog. The owner approved the sober look,
then picked the **glassy** one (translucent cards over blurred colour) as the
default, 2026-12-25. The sober one stays in *Ajustes* as Liso, same layout. Small cute details
may come later, on request. **Colours are pastel, never strong** (the owner,
2026-12-26): a pastel fills and carries dark text on top.
**The background is always coloured, never white**, in every finish: no pure white
or black, no animation or blinking, small text at 4.5:1 or better. A *Tenue* button
in the sidebar dims the whole screen in one tap.

## What enters

*Asked:* the sections and their subjects. *Assumed:* the detail of each.

- **Hoy** — the day's numbers, a month to jump to any date, the meetings in order; three priorities; hours logged
  against a daily goal, each one markable as already passed to the work system;
  the reminders that are due or near; the morning and end-of-day routines.
  Priorities left undone the day before can be brought over with a button.
- **Semana** — Monday to Sunday on a grid of hours, one focus for the week, hours
  by day and by area.
- **Áreas** — four: main job, side work and development, own projects, personal.
  Each has its tasks. Neutral names in the code; the real ones are typed in the
  app.
- **Rutinas** — morning, meeting, end of day. Steps are editable.
- **Notas** — tied to a meeting or loose. A next step can become a task.
- **Avisos** — birthdays, the dogs' vaccines, exercise, others. Once, yearly or on
  chosen weekdays, with days of advance notice.
- **Ajustes** — name, one of five colours, one of two finishes, area names, daily goal, backups.

## What does not

*Assumed.* Reading the iPad or Google calendar, syncing between devices, accounts,
notifications of the app's own, attachments, handwriting.

## Data

*Assumed:* everything lives only on the iPad, in the app's own storage. Deleting
the app deletes it, so a backup file can be exported and restored, and *Hoy*
says so when two weeks pass without one. If what is stored cannot be read it is
set aside, never overwritten.

## Flows

**Reminders** — accepted by the owner: they show in *Hoy*, and a button hands one
to the iPad Calendar as an event with its alarm, which rings with the planner
closed. The app cannot see the Calendar: if the reminder changes afterwards it
says it must be handed over again. A 29 February falls on the 28th in other years.

**Deleting** — acts at once and offers *Deshacer*; no confirmation dialogs.

**Updating** — a new version is announced and enters when the owner accepts.

## Acceptance

`AGENTS.md` › *Quality Bar*, plus: a yearly and a weekly reminder reach the iPad's
Calendar and their alarm rings. That last one can only be proven on the iPad.

## Tests

`pruebas/*.test.js` for dates, derived numbers, calendar events, stored data and
backups. `pruebas/pantalla.mjs` drives the app at iPad size in both orientations
and offline.

## Agent notes

- An earlier sketch was built in a session whose files were not kept.
