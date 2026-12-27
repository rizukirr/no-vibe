# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repo purpose

This repo is the no-vibe plugin for Claude Code, Codex, opencode, Pi and Antigravity. Developing the plugin is normal editing. The write guard applies only when `.no-vibe/active` exists at the repo root.

## What no-vibe is for

People learn by doing the thinking and by typing code by hand. In an existing project the agent first reads it and saves what it learns to `.no-vibe/project.md`, so its questions, goal options and roadmap fit the project and nothing it teaches breaks what already works. It finds the user's level with concrete multiple-choice questions, agrees a goal with them, and plans a book by working backward from the goal to what the user already knows: chapters the user approves, each required or optional, with a goal that builds on the last. When a chapter begins it plans the chapter's sections, then for each one says its goal and why it is needed, explains what matters in a clear structure with visuals that show how to think about it, builds each idea from a naive version up to what people really use and lets the user run both versions to see the difference, traces how each program turns its input into its output, comments the code it gives with why each part is written that way, recaps any earlier section it refers to in a sentence so the user never scrolls up, grows one runnable file per chapter through exercises that are each one tiny step, from the barest idea in `main` to well-structured code, each opening from what the last one built, naming the idea and showing it alone in a tiny example, and saying what problem the step fixes and how the pieces connect, writes out and explains again any earlier code that comes back and never asks the user to copy it, and records what each section taught under its chapter, so a fresh agent can continue the lesson. Each chapter ends with a check on its core ideas. For a goal in the user's project, the last chapters are build chapters where the user types the feature into the project, reusing what exists and following its style. The agent treats all of this as a default and adapts it to the user and the situation, while the user still thinks and types every line.

Test every teaching change against one question: does the user still think and still type every line?

## Sources and generated files

The hand-edited sources are `no-vibe.config.json`, `skills/*/SKILL.md`, `hooks/*.sh`, `hooks/run-hook.cmd`, `bin/`, `lib/`, `runtimes/`, `tests/` and the prose docs. Everything listed in `.no-vibe-manifest` is generated. Edit the source, run `npm run generate`, and never hand-edit a generated file. `npm run check` fails when a generated file is stale.

The version lives only in `no-vibe.config.json`.

## Write guard

`hooks/block-writes.sh` and `hooks/block-bash-writes.sh` are the only guard implementation. Claude Code, Codex and Antigravity call them as hooks, and opencode and Pi call them from their generated plugins.

The Write-tool guard allows writes only under `.no-vibe/**` and `$HOME/.no-vibe/**`, and refuses a path through a symlink or longer than 4000 bytes. The Bash guard reads each command's text and also allows `/tmp/**`, `/var/tmp/**`, `/dev/null`, `/dev/stdout`, `/dev/stderr`, `/dev/tty` and `/dev/fd/*`. It refuses a target that starts with `$` or uses `$(`, `${` or backticks, a glob, a brace or a backslash, an overlong path, a path through a symlink, and any command over 64 KB.

The guards are a guardrail against drift, not a sandbox. The Bash guard matches common write forms with patterns, so shell it does not parse gets through: a variable in the middle of a path (`.no-vibe/$X`), `>|` and `>&` redirects, a second `cp`, `tee` or `sed -i` in one command, a quoted space inside a path, writes through `/dev/fd`, a symlink created and used in the same call, and any script or build tool that writes files itself. no-vibe relies on the skill keeping the agent in chat, and the guard catches it when it slips.

## State

`.no-vibe/ROADMAP.md` holds the current lesson, what each section taught and the user's notes on how to teach, and `hooks/status.sh` reads it for the resume line. `.no-vibe/project.md` holds what the agent learned about an existing project, and is reused across topics.

## Commands

<!-- no-vibe:generated:commands -->
| Command | Effect |
|---|---|
| `/no-vibe [on\|off\|<topic>]` | Learning mode. Use ONLY when `.no-vibe/active` exists at the project root or the user invoked `/no-vibe`. The agent teaches in chat and never writes project files. Every reply starts with the header `[no-vibe] Step: <context\|level\|goal\|roadmap\|learn\|exercise\|check> · Chapter: <n/total\|-> · Section: <k\|-> · Exercise: <k\|->`. |
| `/no-vibe-btw <task>` | One-shot escape hatch to temporarily disable no-vibe write guard for a single scoped task, then restore the marker. |
<!-- /no-vibe:generated -->

## Verification

Run these before finishing a change:

```bash
npm run check
node tests/test_generate.mjs
bash tests/test_block_writes.sh
bash tests/test_block_bash_writes.sh
bash tests/test_json.sh
bash tests/test_status.sh
bash tests/test_escape_hatch.sh
bash tests/test_contract_injection.sh
node tests/test_guard_parity.mjs
node tests/test_manifests.mjs
node tests/test_install.mjs
```
