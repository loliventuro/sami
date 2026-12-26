# 002 — Sami gets ahead

**Status:** approved by the owner on 2026-12-26 with the plan in
`docs/superpowers/plans/002-sami-se-adelanta.md`; built, not yet used on the iPad. *Asked* is what the owner
requested or approved in conversation on 2026-12-26. *Assumed* was chosen by the
agent, is cheap to change, and the owner has not decided it.

Extends `001`: tasks gain a date, and the line under the greeting in *Hoy* grows
into a summary.

## Objective

*Asked.* Sami should feel like a personal assistant ("my Jarvis"). This is the
first of two parts: it says what the day holds, what is slipping and where to
start. The second, an AI chat inside Sami, gets its own spec.

**Approaches.** *Fixed rules* (picked): free, offline, nothing leaves the iPad,
and the owner can always tell why something is suggested; it does not converse.
*An AI writing the summary*: more natural, but paid, online, and it would send
the planner out at every opening. The owner wants both, in this order, with the
AI in the chat.

## What enters

- *Asked:* **a date on a task, optional.** Shown in *Áreas*, in *Hoy* on its day
  and in *Semana*. Tasks already loaded stay without one.
- *Asked:* **a summary at the top of *Hoy***, only on the current day:
  1. The meetings: the one going on or the next one, and the free stretch after it.
  2. **Empezá por**: one thing and the reason. Overdue tasks first, then those due
     today, then the day's priorities.
  3. **Se te está pasando**: overdue tasks and reminders, and hours of earlier
     days not yet passed to the work system. A task offers *Hacerla hoy* and
     *Cambiar fecha*.
- *Asked:* **it changes with the time of day.** At the end of the day, what was
  left undone takes the place of *Empezá por*, with *Pasar a mañana* in one tap.

*Assumed:*

- The end of the day starts at 18:00, every day of the week.
- Only hours of the first area (the main job) count as "not passed". Otherwise
  personal hours would nag forever.
- Among overdue tasks, the oldest goes first.
- At most three slipping things are listed, then how many more there are.
- A free stretch counts from 30 minutes on.
- Priorities passed to tomorrow are copied; today keeps its own as undone.

## What does not

Notifications with the app closed (the owner set them aside), repeating tasks, a
time of day on a task, a date in the one-line form of *Áreas* (it is set by
opening the task), habits, money, goals, trips, and the chat.

## Data

A task gains `fecha`: a date, or `null`. The stored version stays at 1: whatever
lacks a valid date reads as `null`, so older data and older backups open as they
are. The summary is derived every time and never stored.

## Flows

**Nothing moves by itself.** Every change comes from a tap, and *Pasar a mañana*
offers *Deshacer*.

**Tomorrow already has priorities:** those that fit go into the empty places. If
some do not fit they stay in the list and Sami says so. Tasks always pass.

**Nothing to say:** no meetings, nothing pending and nothing slipping still gives
a sentence, never an empty box.

## Acceptance

`AGENTS.md` › *Quality Bar*, plus: the owner opens Sami in the morning and in the
evening on the iPad and what it suggests makes sense to them.

## Tests

`pruebas/adelanto.test.js` for the rules, `pruebas/datos.test.js` for the date and
older data, `pruebas/pantalla.mjs` for the whole path by touch.

## Agent notes

- The example shown to the owner started with a task due today while an overdue
  one was listed below. The rule written next to it (overdue first) is the one
  that holds; the owner was told.
