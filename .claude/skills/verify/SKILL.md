---
name: verify
description: How to build, launch, and drive Sami end-to-end for runtime verification.
---

# Verifying Sami

## Launch

`npm run servir`, then http://127.0.0.1:4173/app/. Ready at once.

## Build

There is no build. After changing anything in `app/`: `npm run version`. It
rewrites the file list and the version in `app/sw.js`.

## Drive (end to end)

```bash
npm test                                             # rules, stored data, calendar; under a second
NODE_PATH=$(npm root -g) npm run pantalla /tmp/fotos # the whole app; prints "Pantalla: todo bien"
```

The second needs Playwright on the machine (the cloud has it; a Mac may not) and an existing folder for the
pictures (each section at iPad landscape `h`, portrait `v` and half screen `m`).
Look at them. It serves its own copy of `app/` on a free port.

## Gotchas

- **A change does not show up:** the browser is serving the saved copy. Run
  `npm run version`, reload, and accept *Actualizar*.
- **None of this proves the iPad.** The share sheet, the Calendar and the
  installed app exist only there.
