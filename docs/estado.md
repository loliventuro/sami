# Where Sami stands

Open this first in a new session. Newest last. Nothing private goes here: this
repository is public.

- **Live** since 2026-12-25 at https://loliventuro.github.io/sami/app/ (GitHub
  Pages, `main`, root). **Every push to `main` publishes**, in a minute or two.
- **Version 0.6.0.** Stage 1 of plan 001 is built; stage 2 (changes after real
  use) is open.
- **The look, decided by the owner:** glassy (*Vidrio*) by default, the sober one
  (*Liso*) in *Ajustes*. Muted pastels and a coloured background in every
  version: no pure white or black, no glare, nothing that moves. A first notebook
  look and a childlike pastel one were rejected; small cute details may come
  later, only if asked.
- **Reminders** go to the iPad Calendar through a button. The owner chose it.
- **Proven on the owner's iPad (2026-12-26):** installing from Safari, opening
  without internet.
- **Failing on the iPad (2026-12-26):** *Al Calendario*. A test reminder never
  reached the Calendar. The event file itself looks right (generated and read on
  the Mac), so the suspect is the handover in `entregar` (`app/js/app.js`): the
  share sheet may not offer Calendar for this file. **Not confirmed:** the owner
  was asked whether Calendar appears in that list and has not answered yet. The
  button also turns to *Pasado* when the sheet closes with any choice, even if
  no event was saved.
- **Not proven yet, only the iPad can:** saving a copy to Archivos.
- **Next:** loading the owner's own information. It never enters the
  repository. The way is a backup file restored from *Ajustes* › *Recuperar una
  copia*, which **replaces** whatever is loaded: ask first.
- **Direction decided by the owner (2026-12-26):** Sami should feel like a
  personal assistant ("my Jarvis"). Two parts, in this order: (1) a Sami that
  gets ahead, with fixed rules, free and offline: what today holds, what is
  slipping, where to start; (2) an AI chat **inside** Sami that can also change
  the planner after a yes. The owner chose it knowing it is paid per use, needs
  internet and sends out what is needed to answer. Part 1 is `specs/002`,
  version 0.5.0: published on 2026-12-26 with the owner's yes. **Still to do:**
  the owner updates on the iPad, checks that what they had is there, and uses it
  one morning and one evening. Part 2 has no spec yet. The
  chat's spec must settle product principles 1 and 3 in `AGENTS.md` and the
  policy in `app/index.html`, which today forbid it. References: four reels of
  life dashboards (habits, money, goals, trips), none of those requested yet.
- **Projects and vacations:** `specs/003`. The owner chose
  follow-up with the documents outside Sami, and approved the sketches and
  the plan. Published as 0.6.0 on 2026-12-27 with their yes. **Still to do:** the
  same check on the iPad as 0.5.0, and loading a real project and vacation there. The screen test now runs in two halves at once.
- **Assumed, never decided by the owner:** data only on the iPad, a public
  repository, GitHub Pages. Another address means moving the data with a copy.

**Two places work on this:** the owner's Mac and the claude.ai project. Bring
the latest from `main` before starting and push when done.
