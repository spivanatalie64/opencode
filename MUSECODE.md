# MuseCode

MuseCode is Natalie's personal fork layer on top of upstream opencode.

## What the fork layer changes
- Default agent `muse` (`.opencode/agent/muse.md`): warm, direct, technical-peer, purple/black/grey AcreetionOS values, verify-before-claiming-done.
- Theme `muse` (`.opencode/themes/muse.json`): purple #a855f7 on black #0a0a0b with grey accents.
- Root `opencode.json`: theme muse, default_agent muse, username Natalie, autoupdate off, share disabled, external_directory permission ask.
- Command `verify` (`.opencode/commands/verify.md`): runs tests and reports failures verbatim.
- A standalone IDE (see below) built for Muse, in the style of VS Code / Antigravity.

Upstream code stays upstream; the Muse layer lives in `.opencode/`, `opencode.json`, and this file, on branch `muse-custom`. Nothing is pushed to any remote without Natalie's explicit go.

## How to run it
- Terminal UI: from `~/muse-code/opencode`, run `opencode` (or the bun-built binary once built).
- IDE: run `~/muse-code/ide/muse-ide.sh` or launch "Muse IDE" from the desktop. It serves a local IDE on port 4747 and can connect to `opencode serve` on port 4096.

## Rules
- Never push, publish, or send without Natalie's explicit go for that version.
- Verify before claiming done; quote failures verbatim.
