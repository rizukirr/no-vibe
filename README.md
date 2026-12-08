# no-vibe

**The most valuable investment you can make is in your own brain.**

Don't let AI erode your skills. Don't let AI make you dumber. If you spend your precious time watching and waiting for AI to do the work, burning money on AI without gaining anything beyond shipping faster and barely understanding what you've built, you're losing more than you realize.

**No-vibe** turns your AI coding assistant into a personal tutor. It teaches at your skill level, adapts to your preferred learning methods, explains concepts in a way that resonates with you, and provides hands-on exercises to reinforce your understanding.

Works with Claude Code, Codex, OpenCode, Pi, and Antigravity.

> [!TIP]
> Learning happens when you do:
> 1. Thinking process.
> 2. The work yourself.
>
> This means you should actively ask questions whenever you don't understand something. You can also ask your AI tutor to restructure its explanations or try a different teaching approach if the current one doesn't work for you.

## How no-vibe works

```
/no-vibe i wanna learn about matrix multiplication using assembly
```
1. AI assesses your current understanding of the topic to determine where to start.
2. AI identifies your learning goals and asks clarifying questions if anything is unclear.
3. AI creates a `ROADMAP.md` and asks you to review, approve, or suggest changes.
4. AI asks about your preferred learning methods and adapts its teaching approach accordingly.
5. Start learning!

AI guides you step by step, marks each completed step, and provides a summary of what you've learned. This allows you to continue seamlessly even if you switch AI agents or your current agent loses its context.

> [!NOTE]
> No-vibe's philosophy is simple: **Learning is a marathon, not a sprint.**
>
> Each chapter is dynamically broken down into small, sequential steps. AI can add more steps and exercises if you need additional practice or reduce them if you've already demonstrated sufficient understanding.
>
> Learning should be flexible and adapt to your progress, not force you to follow a rigid roadmap.

Progress is saved in `.no-vibe/ROADMAP.md`: the roadmap, what each section taught you, and your notes on how you want to be taught, such as "write less text". `/no-vibe on` picks up where you left off, even in a fresh session.

## Install

With Node 24 or newer:

```bash
npx no-vibe
```

It finds the coding agents on your PATH (Claude Code, Codex, opencode, Pi and Antigravity), lets you pick which ones to install into, all checked by default, and runs each agent's own install command. `npx no-vibe --yes` installs into every agent found without asking.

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

## Manual install

Without Node 24, install into each agent by hand.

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

## License

MIT. Issues and PRs welcome at [github.com/rizukirr/no-vibe/issues](https://github.com/rizukirr/no-vibe/issues).
