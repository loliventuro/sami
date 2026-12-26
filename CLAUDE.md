@AGENTS.md

# Claude Code plumbing for Sami

`AGENTS.md`, imported above, is the method and the source of truth. This file
holds only what is specific to Claude Code. If the two ever disagree, `AGENTS.md`
wins and this file is the one that is wrong.

## Verification Skill

`.claude/skills/verify/SKILL.md` says how to launch, build, and drive this app
end to end. Keep it true. Every hour it saves is an agent not re-discovering how
to run the project.

## Memory

`docs/estado.md` says where the project stands: read it at the start of a session
and update it when something in it changes. It is the only memory both places
share: this project is worked on from the owner's Mac and from the claude.ai
project, which also keeps notes of its own that a session on the Mac cannot see.
meto2's index generator is not used here. **Nothing private goes in this
repository**, `docs/estado.md` included.

## Tooling

`.claude/settings.json` does two things.

Its `hooks` block re-injects one line before **every** message: *re-read
Collaboration Style and Human Language in `AGENTS.md`*. It **points, it never
copies** — so it cannot go stale, and it works even if those sections are filled
in three weeks from now. It exists because a rule loaded once at session start
loses to every instruction that arrives after it, and is the first thing context
compression throws away. Keep it, and keep it short: it rides on every turn.

Its `enabledPlugins` block lists which plugins this project turns off. **This project
decides which tools are noise.** A plugin left on that this project never uses
costs context in every single session, silently. An explicit `false` means this
project decided; an absent entry means nobody did.

meto2's `.mcp.json` was left out on purpose: it needs a program installed on one
computer and a fixed folder on it. Add it if this is ever developed there.
