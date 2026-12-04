# Muse CLI

## How Natalie uses it

- **Terminal:** open Alacritty (or GNOME Terminal) and type `muse-cli`, then Enter. It works in a fresh login shell -- `~/.local/bin` is already on your PATH via `~/.bashrc`, and Muse CLI needs no server, no password, and no env vars set by anyone else.
- **App menu / Desktop:** launch **Muse CLI** from your app menu, or double-click the **muse-cli** launcher on your Desktop. Both open Alacritty in your home directory running `muse-cli`.
- **Open it in a project folder:** `cd` into the folder first, then run `muse-cli` -- or pass the folder as the (verified upstream) positional argument: `muse-cli ~/path/to/project`.
- **Quit:** type `/exit` (or just `exit` / `quit`) in the prompt, or press Ctrl+C / Ctrl+D.
- **Caveat -- `serve` mode:** the normal TUI above is standalone. Only the optional headless `muse-cli serve` server mode uses HTTP Basic auth via a server password env var (`OPENCODE_SERVER_PASSWORD` / `OPENCODE_PASSWORD` in upstream v2); you do not need it to use Muse CLI, and no launcher here depends on a serve process.

## What this is

Muse CLI is Natalie's own build of OpenCode -- a fork-and-rebuild in the same
style as Muse IDE vs VS Code. It is NOT stock `opencode` (which is untouched at
`/usr/bin/opencode`) and NOT a config wrapper around it: it is compiled from
the forked source in this directory.

- Upstream: https://github.com/anomalyco/opencode
- Based on upstream commit `4688075b` (root package version 2.4.4), via the
  MuseCode layer commit `28b19329` on branch `muse-custom`.
- This fork: branch `muse-cli`, source home `~/muse-cli/` (a git worktree of
  `~/muse-code/opencode`, sharing its `node_modules` by symlink to save disk).
- Version string: `2.4.4-muse.1` (upstream version + muse build tag), built
  with `OPENCODE_VERSION=2.4.4-muse.1 OPENCODE_CHANNEL=muse-cli`.
- Upstream MIT license and attribution are intact (see `LICENSE`).

## What was changed vs stock opencode

- Command/program name is `muse-cli`: `OPENCODE_CLI_NAME` is defined as
  `muse-cli` in `packages/cli/script/build.ts` (root command spec in
  `packages/cli/src/commands/commands.ts`), the build user-agent says
  `muse-cli/...`, and `packages/cli/package.json` gains a `muse-cli` bin.
- Muse is the default agent: `.opencode/agent/muse.md` (primary mode, color
  `#a855f7`), carried over from MuseCode, plus root `opencode.json` with
  `default_agent: "muse"`.
- Purple muse theme is the default: `.opencode/themes/muse.json`
  (purple `#a855f7` on black/grey), `theme: "muse"` in config.
- Share disabled (`share: "disabled"`) and autoupdate off
  (`autoupdate: false`) in config.
- A standalone global config for Natalie lives at `~/.config/muse-cli/`
  (same muse agent/theme/defaults); the installed launcher points
  `OPENCODE_CONFIG_DIR` there (only if you have not set it yourself), so
  `muse-cli` behaves the same in any folder.
- `/verify` command carried over from MuseCode.

## Install layout (on Natalie's PC)

- Real compiled binary: `~/.local/lib/muse-cli/muse-cli`
- Launcher on PATH: `~/.local/bin/muse-cli` (sets the config dir above, then execs the real binary)
- Desktop entries: `~/.local/share/applications/muse-cli.desktop` and `~/Desktop/muse-cli.desktop`

## How to rebuild

```bash
export PATH="$HOME/.bun/bin:$PATH"
cd ~/muse-cli/packages/cli
OPENCODE_VERSION=2.4.4-muse.1 OPENCODE_CHANNEL=muse-cli bun run script/build.ts --single
cp dist/cli-linux-x64/bin/opencode ~/.local/lib/muse-cli/muse-cli
chmod +x ~/.local/lib/muse-cli/muse-cli
```

That is the upstream single-binary route (`packages/cli` `build` script,
`--single` = this machine's platform only). Live build log: `~/muse-cli-live.log`.

## How to update from upstream

```bash
cd ~/muse-code/opencode
git fetch origin
git checkout muse-custom && git merge origin/dev   # resolve, re-check the Muse layer
git checkout muse-cli && git merge muse-custom    # bring it into this fork
# then rebuild as above and bump the -muse.N tag
```

Nothing is pushed to any remote without Natalie's explicit go.

## Known blocker (not a build defect)

Sending a prompt to a hosted/local LLM through OpenCode providers can return
403 unless an active OpenCode Go subscription or your own provider API key is
connected. That is a provider/account matter, separate from this build:
the binary, TUI, config, agent, and theme all load without any key.
