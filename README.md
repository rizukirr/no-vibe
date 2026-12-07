# no-vibe

AI coding agents write the code for you, so you ship things you could not write or explain yourself. no-vibe turns your agent into a tutor: it explains, you do the thinking, and you type every line.

- Reads your project first, so lessons fit your stack and never break what already works.
- Finds your level with multiple-choice questions and adapts to how you like to learn.
- Plans a roadmap of chapters, working backward from your goal to what you already know.
- Gives every section a clear explanation and at least 3 exercises with full code for you to type and run.
- Saves progress in `.no-vibe/ROADMAP.md`, so any fresh session picks up where you left off.
- Blocks the agent from writing your project files while a lesson is on.

Works with Claude Code, Codex, opencode, Pi and Antigravity.

## A lesson

```
/no-vibe i wanna learn about matrix multiplication using assembly
```

1. If you are in a project, the agent reads it first, so the lesson fits your stack and never breaks what already works.
2. It finds your level with a few multiple-choice questions, and asks how you like to learn: code first, explanation first or a mix.
3. It agrees a one-sentence goal with you.
4. It researches your goal, looking at existing roadmaps and references, then works backward from your goal to what you already know and writes a roadmap of chapters for you to approve. Each chapter is required or optional, and before an optional one the agent explains it and lets you choose to do it or skip it.
5. When a chapter begins, it plans the chapter's sections. Each section says why it is needed, gives a structured explanation with visuals that show how to think about it, then at least 3 exercises with the full code shown for you to type and run. The code carries short comments that say why each part is written that way, and the agent traces how the input becomes the output you see when you run it. New ideas start from the most naive version you can write by hand and improve step by step toward the tools people really use, and you run both versions to see the difference. Whenever the agent refers to an earlier section, it recaps it in a sentence and says how it connects, so you never have to scroll up.
6. Each chapter ends with a check, such as finding a bug or predicting output, and the agent re-explains what you miss.
7. For a goal in your project, the last chapters guide you to type the real feature into your own code.

Progress is saved in `.no-vibe/ROADMAP.md`: the roadmap, what each section taught you, and your notes on how you want to be taught, such as "write less text". `/no-vibe on` picks up where you left off, even in a fresh session.

## Install

Claude Code, then restart it:

```
/plugin marketplace add rizukirr/no-vibe
/plugin install no-vibe@no-vibe
```

Codex, which asks you to trust the plugin hooks on first use (see `INSTALL.codex.md`):

```bash
codex plugin marketplace add rizukirr/no-vibe
codex plugin add no-vibe --marketplace no-vibe
```

Pi (see `INSTALL.pi.md`):

```bash
pi install npm:no-vibe
```

Antigravity:

```bash
agy plugin install https://github.com/rizukirr/no-vibe
```

opencode v2, with `bash` on PATH: add the plugin to `opencode.json`, then run `opencode reload` (see `.opencode/INSTALL.md`):

```json
{
  "plugin": ["no-vibe@git+https://github.com/rizukirr/no-vibe.git"]
}
```

## Commands

Codex uses `$` instead of `/`.

<!-- no-vibe:generated:commands -->
| Command | Effect |
|---|---|
| `/no-vibe [on\|off\|<topic>]` | Learning mode. Use ONLY when `.no-vibe/active` exists at the project root or the user invoked `/no-vibe`. The agent teaches in chat and never writes project files. Every reply starts with the header `[no-vibe] Step: <context\|level\|goal\|roadmap\|learn\|exercise\|check> · Chapter: <n/total\|-> · Section: <k\|-> · Exercise: <k\|->`. |
| `/no-vibe-btw <task>` | One-shot escape hatch to temporarily disable no-vibe write guard for a single scoped task, then restore the marker. |
<!-- /no-vibe:generated -->

## The write guard

While no-vibe is on, a hook refuses file writes and shell writes outside `.no-vibe/` (shell commands may also write to `/tmp`). It catches an agent that slips, but it is not a sandbox: some shell forms get past it, such as a variable inside a path or a build tool that writes files itself. no-vibe relies on the agent following the skill, and the guard catches it when it does not.

## License

MIT. Issues and PRs welcome at [github.com/rizukirr/no-vibe/issues](https://github.com/rizukirr/no-vibe/issues).
