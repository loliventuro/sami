# Specs Index

This folder holds the product and technical specs. Agents read `AGENTS.md` first,
then the relevant spec, before meaningful implementation work.

Naming: `NNN-short-name.md`, three digits, never renumbered. A spec is a
decision record — it keeps its number even when superseded, and the newer spec
says what it replaces.

Sections of a spec: Objective / What enters / What does not / Data / Flows /
Acceptance / Tests / Agent notes.

## Spec Order

1. `001-el-planner.md` — what Sami is and contains.
2. `002-sami-se-adelanta.md` — task dates and the summary at the top of Hoy.
3. `003-proyectos-y-vacaciones.md` — following projects, and quiet days on vacation.

## Where Detail Lives (topic → spec)

**This table is the only routing index, and it lives only here.** An agent
looking for the right spec reads this file; nothing duplicates it.

| Topic | Spec |
|---|---|
| what goes in the planner, sections, reminders, data | `001` |
| the daily summary, where to start, what is slipping, task dates | `002` |
| projects, next step, key dates, link to documents, vacations | `003` |

One row per topic once specs exist. Keep the topic in the words someone would
actually use to look for it, not in the spec's own vocabulary.
