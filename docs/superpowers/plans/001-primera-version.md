# Plan 001 — First version

Spec: `specs/001-el-planner.md`.

**Shape.** Plain web files with no libraries and no build step: what is in `app/`
is what runs. One person, little data, one device — nothing here pays for a
framework, and nothing can go stale. Only the two typefaces come from outside,
bundled with their licences.

**Published** (assumed) with GitHub Pages from `main`, for the trial on the iPad.
Moving to another address later means restoring a backup there, because storage
belongs to the address.

| Stage | What it leaves | Done when |
|---|---|---|
| 1 | The seven sections, saving, offline, backups | Tests pass, both orientations looked at, and the owner used it on the iPad |
| 2 | What the owner asks to change after using it, and the look adjusted to their screenshots | The owner says so |
| 3 | What turns out to be missing (candidates: reading a calendar, syncing) | Own spec first |
