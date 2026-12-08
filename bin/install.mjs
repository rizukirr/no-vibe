#!/usr/bin/env node
// bin/install.mjs: `npx no-vibe` installs the plugin into every coding agent
// found on PATH, by running each agent's own install command. No dependencies,
// so npx starts it without downloading anything else.
import { spawnSync } from 'node:child_process'
import { accessSync, constants } from 'node:fs'
import { delimiter, join } from 'node:path'
import { emitKeypressEvents } from 'node:readline'

const REPO = 'rizukirr/no-vibe'
const URL = `https://github.com/${REPO}`

// Each step is [command, ...args]. A step marked `tolerate` may fail without
// failing the install: adding a marketplace that is already added errors, and
// refreshing one that was just added has nothing to do.
const TOOLS = [
  {
    id: 'claude',
    name: 'Claude Code',
    steps: [
      { run: ['claude', 'plugin', 'marketplace', 'add', REPO], tolerate: true },
      { run: ['claude', 'plugin', 'marketplace', 'update', 'no-vibe'], tolerate: true },
      { run: ['claude', 'plugin', 'install', 'no-vibe@no-vibe', '-y'] },
    ],
    after: 'Restart Claude Code.',
  },
  {
    id: 'codex',
    name: 'Codex',
    steps: [
      { run: ['codex', 'plugin', 'marketplace', 'add', REPO], tolerate: true },
      { run: ['codex', 'plugin', 'marketplace', 'upgrade', 'no-vibe'], tolerate: true },
      { run: ['codex', 'plugin', 'add', 'no-vibe', '--marketplace', 'no-vibe'] },
    ],
    after: 'Codex asks you to trust the plugin hooks the first time they run.',
  },
  {
    id: 'opencode',
    name: 'opencode',
    steps: [{ run: ['opencode', 'plugin', 'add', `no-vibe@git+${URL}.git`] }],
    after: 'Run `opencode reload`. opencode needs `bash` on PATH.',
  },
  {
    id: 'pi',
    name: 'Pi',
    steps: [{ run: ['pi', 'install', 'npm:no-vibe'] }],
  },
  {
    id: 'agy',
    name: 'Antigravity',
    steps: [{ run: ['agy', 'plugin', 'install', URL] }],
  },
]

const WIN = process.platform === 'win32'

function onPath(command, env = process.env) {
  const exts = WIN ? (env.PATHEXT ?? '.EXE;.CMD;.BAT').split(';') : ['']
  for (const dir of (env.PATH ?? '').split(delimiter).filter(Boolean)) {
    for (const ext of exts) {
      try {
        accessSync(join(dir, command + ext), constants.X_OK)
        return true
      } catch {}
    }
  }
  return false
}

// Arrow keys move, space toggles, `a` toggles all, enter confirms. Resolves to
// the chosen tools, or null when the user cancels.
function choose(tools) {
  const found = tools.filter(t => t.found)
  const picked = new Set(found.map(t => t.id))
  let cursor = 0
  const { stdin, stdout } = process
  const lines = tools.length + 2

  const draw = first => {
    if (!first) stdout.write(`\x1b[${lines}A`)
    tools.forEach(t => {
      const here = found[cursor] === t ? '\x1b[36m>\x1b[0m' : ' '
      const row = t.found
        ? `${here} [${picked.has(t.id) ? 'x' : ' '}] ${t.name}`
        : `\x1b[2m  [ ] ${t.name}  (not found)\x1b[0m`
      stdout.write(`\x1b[2K${row}\n`)
    })
    stdout.write('\x1b[2K\n\x1b[2K\x1b[2mup/down move, space toggle, a all, enter install, ctrl+c cancel\x1b[0m\n')
  }

  return new Promise(resolve => {
    emitKeypressEvents(stdin)
    stdin.setRawMode(true)
    stdin.resume()
    stdout.write('\x1b[?25l')
    draw(true)
    const done = value => {
      stdin.off('keypress', onKey)
      stdin.setRawMode(false)
      stdin.pause()
      stdout.write('\x1b[?25h')
      resolve(value)
    }
    const onKey = (_, key = {}) => {
      if (key.ctrl && key.name === 'c') return done(null)
      if (key.name === 'escape' || key.name === 'q') return done(null)
      if (key.name === 'return') return done(found.filter(t => picked.has(t.id)))
      if (key.name === 'up' || key.name === 'k') cursor = (cursor + found.length - 1) % found.length
      if (key.name === 'down' || key.name === 'j') cursor = (cursor + 1) % found.length
      if (key.name === 'space') {
        const id = found[cursor].id
        picked.has(id) ? picked.delete(id) : picked.add(id)
      }
      if (key.name === 'a') {
        if (picked.size === found.length) picked.clear()
        else found.forEach(t => picked.add(t.id))
      }
      draw(false)
    }
    stdin.on('keypress', onKey)
  })
}

function install(tool) {
  console.log(`\n\x1b[1m${tool.name}\x1b[0m`)
  for (const step of tool.steps) {
    console.log(`\x1b[2m$ ${step.run.join(' ')}\x1b[0m`)
    const [command, ...args] = step.run
    // Windows starts .cmd shims only through a shell.
    const result = spawnSync(command, args, { stdio: 'inherit', shell: WIN })
    if (result.status !== 0 && !step.tolerate) return false
  }
  return true
}

async function main(argv) {
  if (argv.includes('-h') || argv.includes('--help')) {
    console.log('Usage: npx no-vibe [--yes]\n\nInstalls no-vibe into each coding agent found on PATH: Claude Code, Codex, opencode, Pi and Antigravity.\n\n  -y, --yes   install into every agent found, without asking')
    return 0
  }
  const tools = TOOLS.map(t => ({ ...t, found: onPath(t.steps[0].run[0]) }))
  if (!tools.some(t => t.found)) {
    console.error(`No supported agent found on PATH. Install one of: ${TOOLS.map(t => t.name).join(', ')}.`)
    return 1
  }

  let chosen = tools.filter(t => t.found)
  if (!argv.includes('-y') && !argv.includes('--yes') && process.stdin.isTTY && process.stdout.isTTY) {
    console.log('\x1b[1mno-vibe\x1b[0m: turn your coding agent into a tutor.\n\nInstall into:')
    chosen = await choose(tools)
    if (!chosen) {
      console.log('Cancelled.')
      return 130
    }
    if (chosen.length === 0) {
      console.log('Nothing selected.')
      return 0
    }
  }

  const results = chosen.map(t => [t, install(t)])
  console.log('\n\x1b[1mDone\x1b[0m')
  for (const [t, ok] of results) {
    console.log(`${ok ? '\x1b[32mok\x1b[0m    ' : '\x1b[31mfailed\x1b[0m'} ${t.name}${ok && t.after ? `: ${t.after}` : ''}`)
  }
  console.log('\nStart a lesson with `/no-vibe <topic>` (`$no-vibe` in Codex).')
  return results.every(([, ok]) => ok) ? 0 : 1
}

process.exitCode = await main(process.argv.slice(2))
