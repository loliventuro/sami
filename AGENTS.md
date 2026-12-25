# Sami

Source of truth for **how this project is built**: principles, quality bar,
verification, commit rules, and the rules that are not optional. **How the
product works** is decided in `specs/`, and this file only points at it.

**Every agent working here reads this file first, whichever tool it runs in.**
Tool-specific plumbing lives elsewhere and is named at the bottom; the method is
here.

**Which one wins.** On how we work, this file decides and nothing overrides it.
On what the product does — flows, who does what, what travels where, what stays
outside, how anything is counted — the spec decides. Where the two disagree about
the product, **the spec is right and this file is the bug**, fixed in the commit
that finds it. The asymmetry is the whole reason: this file is loaded whole in
every session and the specs are not, so a stale sentence here is the one that
gets believed, and the correct spec is never opened.

> **What is still open says so.** Replace each *Open* with the real answer as the
> project decides it. A section left as a question is honest;
> a section filled with a plausible guess is a lie an agent will act on.

## Read This First

- **Read this whole file before any work.** Never contradict it on how we work —
  and never take it over a spec on what the product does. See *Which one wins*.
- Before implementing a meaningful feature, read the relevant spec in `specs/`
  (index in `specs/README.md`).
- **Commit as you go, not all at once at the end.**

## This Project Outranks Global Rules

Your tool almost certainly loads a global instructions file of its own — one that
applies to **every** project on this machine, including the ones it was never
written for. If it names a stack, a package manager, a UI flow or a testing
convention, **none of that applies here unless *Technical Direction* below says
it does.**

Write the exception down here the first time it bites — one line naming what does
not apply and why. A rule inherited from a project this is not costs an agent a
wrong assumption in every session, and nothing in the code will ever contradict
it: it fails silently, as a suggestion that sounds informed.

## Human Language

The human language of this project is: **Spanish (Rioplatense)**.

Everything a person reads — the app itself, `docs/guia/`, `CHANGELOG.md`, the
conversation — is written in that language. Everything a machine reads — this
file, the specs, the skills — is written in English.

## Product Vision

Sami is a personal planner for one person, its owner: a web app installed on an
iPad Air 11" M3 from Safari (*Add to Home Screen*), in Spanish, with a look of
its own. It is private use, not a product for sale.

**What it contains is decided in `specs/001`.** Its stages are in
`docs/superpowers/plans/001-primera-version.md`.

## Collaboration Style

**The owner is not an engineer.** They decide what the planner does, not how it is
built.

- **No jargon without its plain-language equivalent right there.**
- **Lead with the consequence, not the cause.**
- **One question per message**, with a recommended option.
- **Never paste raw errors, package names or commands** unless asked.
- **Technical decisions are the agent's to make and the owner's to veto.** Ask
  only when the options differ in something they can feel: cost, time, risk, or
  what the planner does.
- **No app code before the owner approves the plan.**

## Product Principles

1. **What the owner writes in the planner is theirs.** Nothing they load is sent
   anywhere without them having decided it.
2. **No personal data in the code.** This repository may be public, and whoever
   has the app's address can read its code. Names of employers, clients, people
   and pets are typed in the app, never committed — not in examples, tests or
   docs either.
3. **It is free to run.** A feature that needs a paid service is rejected.

*Open: the owner has not reviewed this list yet.*

## Technical Direction

**Settled by the request:** a web app, installable on iPadOS from Safari, that
keeps its data and is published for free.

**No libraries and no build step.** HTML, CSS and JavaScript modules: what is in
`app/` is what runs. Tests use Node's own runner; screens are driven with
Playwright. The reasons and the hosting are in plan 001.

> This is one of the three places in this method where a technology may be named.
> The other two are the tool settings file and the verification skill.

## Application Architecture

```
app/js/datos.js       what is stored: its shape, reading, saving, backups
app/js/fechas.js      dates and durations
app/js/reglas.js      everything counted or derived; draws and saves nothing
app/js/calendario.js  the event handed to the iPad Calendar
app/js/html.js        templates that escape whatever is typed
app/js/vistas/        one file per section; each only turns data into HTML
app/js/fichas.js      the forms that open over the page
app/js/app.js         the only place that changes data, and always through `cambiar`
app/sw.js             keeps the app for offline; its list is written by a script
```

- **Only `app.js` touches the browser's storage, and only through `datos.js`.**
- **Nothing leaves the device.** The policy in `app/index.html` blocks requests to
  anywhere else; loosening it is a decision of the owner's.
- **After changing anything in `app/`, run `npm run version`**, or the iPad keeps
  opening the old copy. A test goes red if it was forgotten.

## Rules That Cost Us

**This section starts empty on purpose. That is correct — do not fill it with
best practices.**

A rule enters here when **something actually broke and it was expensive to find**.
Not a preference, not a lesson from another project, not a rule you read
somewhere. A rule without the scar that produced it is superstition, and it costs
every future agent the context to read it.

How to write one when the day comes:

- **The heading is the lesson, not the bug.** "A read-only lock is not the
  editable attribute" — not "fixed bug #47".
- Say what was measured, not what was assumed.
- Say what the wrong version looked like from outside, because that is how the
  next person will meet it again.
- Keep the trap that made it hard to find. That is the part worth the tokens.

**Cut the case file, keep the sign.** Headline and trap stay here; the commit
hashes, test counts and blow-by-blow go to the spec. This is the only section
with no ceiling — it is how an instructions file reaches 97 KB, measured, ~24,000
tokens paid in every session.

Nothing gets truncated (measured: 121 KB loads whole). The cost is worse than
that: every frontier model tested gets gradually worse as its input grows, and
text that is present but irrelevant to the task measurably lowers accuracy. A
case file is irrelevant to 99% of tasks and paid for in all of them. **Order
matters too** — what sits near the start is retrieved best, which is why this
file opens with what cannot be violated and ends with references.

## Verification Rules

**These arrive filled in.** They are not about any one product — they are about
working with agents, and they were paid for in another project.

1. **A massive red is almost never the code.** Measure the environment before
   reading the diff: ports, stale servers, reused state.
2. **A green can be a file nobody ran.** Check that the runner's output *names*
   the file. "No test files found" is a green that means nothing.
3. **A red is a claim, not a verdict.** Run the same command against the baseline
   and compare rates. One failure alone proves nothing.
4. **How long it took to fail names its cause.** Sub-second is an assertion;
   five seconds is a timeout. They lead to opposite investigations.
5. **"Pre-existing and unrelated" is not accepted without checking.** In the
   project this method came from, those failures were two real data-loss bugs.
6. **Plan defects are normal, and hollow tests are too.** The rule that catches
   them: *name the line where the test fails if you delete its control*.
7. **Look at the screen before calling it done.** Tests assert that elements
   exist, not that the composition works.
8. **The manual gate finds what the tests don't.** In one feature, two manual
   gates found 11 bugs — more than all the build tasks combined.

### The flow

**brainstorm → spec → plan → TDD → manual gate → merge.**

- **brainstorm** — intent and requirements, before any design.
- **spec** — a numbered file in `specs/`; see the rule below.
- **plan** — the slices and what "done" means for each.
- **TDD** — the test fails first, for the right reason, and names its file.
- **manual gate** — a person drives the real thing. Rule 8 is why.
- **merge** — only after the gate.

### Commit conventions

**Conventional Commits**, subject in English, imperative, no trailing period.
One commit is one change a person could describe in a sentence, carrying
whatever the three rules below demand.

## The Specs Rule

Every meaningful feature gets a numbered spec in `specs/` before it is built.
Sections: Objective / What enters / What does not / Data / Flows / Acceptance /
Tests / Agent notes.

**Active** since `specs/001`.

## The User Guide Rule

The user-facing guide, in this project's human language, lives in `docs/guia/`
(one file per topic; index at `docs/guia-de-uso.md`). Every user-visible feature
or behavior change is documented **in the same commit that implements it** — edit
the topic file it touches, or create a new one and add it to the index. Update
the index's last-updated line too.

Specs describe intent for builders; the guide describes usage for people. No
technical jargon.

**Trigger:** the first feature the owner can use. Until then this rule is written
down and not yet active, and `docs/guia-de-uso.md` says so.

## The Changelog Rule

`CHANGELOG.md` at the root is what a person reads to find out what changed. Every
user-visible change adds its bullet to the section of the version in progress
**in the same commit that implements it**. In the project's human language, one
bullet per change, no jargon.

Writing it at release time does not work: by then the change is a diff nobody can
translate back into a sentence, and whatever build step reads this file has
already run.

**Trigger:** there is a first distributable version. Until then, `CHANGELOG.md`
says so.

## Quality Bar

A feature is done when all of these are true:

1. **The owner used it on the iPad**, installed from Safari. Chromium at iPad size
   is a rehearsal, not the gate.
2. **What was loaded is still there** after closing the app, reopening it without
   internet, and updating to a new version. Each has a test.
3. **A backup can be exported and restored**, and a test proves the round trip.
4. It works in portrait and landscape, by touch.
5. Nothing personal entered the repository.

**High-risk area: losing the owner's data.** 2 and 3 get the extra care.

## Where Detail Lives

Detail lives in `specs/`. **The topic → spec table is in `specs/README.md`, and
that is the only place it exists.**

It used to live here, and that was a defect: this file is loaded in full in every
session, so a routing table here grows forever at the cost of every session — and
a second copy of a list is a list that will disagree with the first one within a
year. One list, one click away.

**One fact, one home.** The rule is not about the table; the table is only where
it was learned first. Any fact a spec decides and this file repeats is a second
copy, and the two will disagree within a year. When they do, the wrong one is the
one that gets used — silently, because nothing in the code contradicts either.

## Agent-Controlled Development

Agents drive development here: explicit architecture, small focused modules,
clear feature boundaries, no clever abstractions, decisions in specs, tests
around risky behaviour.

## Tool-Specific Plumbing

Three things are **not** in this file because they differ per tool: how to launch
and drive this app, which tools this project turns off, and where this project's
memory lives. If your tool loads a file of its own next to this one, that is
where they are named. Do not invent your own version of any of them.
