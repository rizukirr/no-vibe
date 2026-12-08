// tests/test_install.mjs: runs bin/install.mjs against stub agents on a fake
// PATH and checks which install commands it ran.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const INSTALL = new URL('../bin/install.mjs', import.meta.url).pathname

// A stub appends its argv to log and exits with `code`, or with 1 when its
// arguments contain `failOn`.
function setup(stubs) {
  const dir = mkdtempSync(join(tmpdir(), 'nv-install-'))
  const log = join(dir, 'log')
  for (const [name, { failOn = '' } = {}] of Object.entries(stubs)) {
    const path = join(dir, name)
    writeFileSync(path, `#!/bin/sh\necho "${name} $*" >> "${log}"\ncase "$*" in *"${failOn || '\x01'}"*) exit 1;; esac\nexit 0\n`, { mode: 0o755 })
  }
  return { dir, log }
}

function run(dir, args = ['--yes']) {
  return spawnSync(process.execPath, [INSTALL, ...args], { env: { PATH: dir }, encoding: 'utf8' })
}

const lines = log => (existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n') : [])

let failures = 0
function test(name, fn) {
  try {
    fn()
    console.log(`ok ${name}`)
  } catch (e) {
    failures++
    console.log(`FAIL ${name}\n${e.message}`)
  }
}

test('installs into every agent found, in order, with each agent\'s commands', () => {
  const { dir, log } = setup({ claude: {}, codex: {}, opencode: {}, pi: {}, agy: {} })
  const r = run(dir)
  assert.equal(r.status, 0, r.stdout + r.stderr)
  assert.deepEqual(lines(log), [
    'claude plugin marketplace add rizukirr/no-vibe',
    'claude plugin marketplace update no-vibe',
    'claude plugin install no-vibe@no-vibe -y',
    'codex plugin marketplace add rizukirr/no-vibe',
    'codex plugin marketplace upgrade no-vibe',
    'codex plugin add no-vibe --marketplace no-vibe',
    'opencode plugin add no-vibe@git+https://github.com/rizukirr/no-vibe.git',
    'pi install npm:no-vibe',
    'agy plugin install https://github.com/rizukirr/no-vibe',
  ])
  rmSync(dir, { recursive: true })
})

test('skips agents not on PATH', () => {
  const { dir, log } = setup({ pi: {} })
  const r = run(dir)
  assert.equal(r.status, 0, r.stdout + r.stderr)
  assert.deepEqual(lines(log), ['pi install npm:no-vibe'])
  rmSync(dir, { recursive: true })
})

test('a marketplace that is already added does not fail the install', () => {
  const { dir, log } = setup({ claude: { failOn: 'marketplace add' } })
  const r = run(dir)
  assert.equal(r.status, 0, r.stdout + r.stderr)
  assert.equal(lines(log).at(-1), 'claude plugin install no-vibe@no-vibe -y')
  rmSync(dir, { recursive: true })
})

test('a failed install is reported, exits 1, and the other agents still install', () => {
  const { dir, log } = setup({ claude: { failOn: 'plugin install' }, pi: {} })
  const r = run(dir)
  assert.equal(r.status, 1)
  assert.match(r.stdout, /failed\S*\s+Claude Code/)
  assert.match(r.stdout, /ok\S*\s+Pi/)
  assert.equal(lines(log).at(-1), 'pi install npm:no-vibe')
  rmSync(dir, { recursive: true })
})

test('no agent found exits 1 with a message', () => {
  const { dir } = setup({})
  const r = run(dir)
  assert.equal(r.status, 1)
  assert.match(r.stderr, /No supported agent found/)
  rmSync(dir, { recursive: true })
})

test('without a terminal it installs without asking', () => {
  const { dir, log } = setup({ pi: {} })
  const r = run(dir, [])
  assert.equal(r.status, 0, r.stdout + r.stderr)
  assert.deepEqual(lines(log), ['pi install npm:no-vibe'])
  rmSync(dir, { recursive: true })
})

if (failures) process.exit(1)
