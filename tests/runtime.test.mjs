import assert from 'node:assert/strict'
import { mkdtemp, mkdir, copyFile, chmod, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { apply, createTraeSession } from '../server.mjs'
import { childEnv, executableCandidates } from '../engine.mjs'

const owner = { userId: 1, profile: 'default' }
const identity = { ...owner, sessionId: 'studio-session' }
const lifecycle = { add() {} }
const text = text => ({ type: 'text', text })
const request = (...input) => ({ input, instructions: [], history: [], options: {} })

async function fixture(t) {
  const cwd = await mkdtemp(join(tmpdir(), 'studio-trae-'))
  const runtimeDir = join(cwd, 'runtime')
  await mkdir(runtimeDir)
  const executable = join(cwd, 'traecli')
  await copyFile(new URL('./fixtures/acp-engine.mjs', import.meta.url), executable)
  await chmod(executable, 0o755)
  const before = process.env.EKKO_TRAE_EXECUTABLE
  process.env.EKKO_TRAE_EXECUTABLE = executable
  t.after(async () => {
    if (before === undefined) delete process.env.EKKO_TRAE_EXECUTABLE
    else process.env.EKKO_TRAE_EXECUTABLE = before
    await rm(cwd, { recursive: true, force: true })
  })
  const paths = { workspaceDir: cwd, runtimeDir }
  const session = { identity, paths, mode: 'global', signal: new AbortController().signal }
  const events = []
  const run = {
    ...session, identity: { ...identity, runId: 'run-1' }, lifecycle,
    deadlineAt: Date.now() + 10000, model: { model: 'native-default' }, output: { emit: async event => { events.push(event) } },
    interactions: { approve: async () => ({ outcome: 'denied' }) },
    attachments: {
      resolve: async id => ({ localPath: join(cwd, id), name: id, size: 3, mediaType: id === 'image' ? 'image/png' : 'text/plain' }),
      read: async id => Buffer.from(id === 'image' ? [1, 2, 3] : 'abc'),
    },
  }
  return { session, run, events, frames: async () => (await readFile(join(cwd, 'fixture.jsonl'), 'utf8')).trim().split('\n').map(JSON.parse) }
}

test('native Windows arguments use executable files and the vendor installer directory', () => {
  assert.deepEqual(executableCandidates('win32', { Path: 'relative;C:\\Tools', LOCALAPPDATA: 'C:\\User\\Local' }, 'C:\\User'), [
    'C:\\Tools\\traecli.exe', 'C:\\Tools\\traex.exe',
    'C:\\User\\Local\\Programs\\TraeCLI\\bin\\traecli.exe', 'C:\\User\\Local\\Programs\\TraeCLI\\bin\\traex.exe',
  ])
  assert.deepEqual(executableCandidates('win32', { EKKO_TRAE_EXECUTABLE: 'C:\\Tools\\traecli.cmd' }, 'C:\\User'), [])
  assert.deepEqual(childEnv({ PATH: '.:/bin:/usr/bin', HOME: '/home', AUTH_TOKEN: 'host', TRAECLI_PERSONAL_ACCESS_TOKEN: 'native', OPENAI_API_KEY: 'provider' }, 'linux'),
    { PATH: '/bin:/usr/bin', HOME: '/home' })
})

test('Agent API registration binds owner and exposes only chat and native global mode', async () => {
  let agent
  const cleanup = apply({ identity: owner, extensions: { agents: { register(value) { agent = value; return { dispose() {} } } } } })
  assert.equal(agent.id, 'trae')
  assert.equal(agent.agentApiVersion, 1)
  assert.deepEqual(Object.keys(agent.modes), ['global'])
  assert.deepEqual(agent.features, { surfaces: ['chat'], streaming: true, resume: false })
  assert.equal((await agent.getStatus({ identity: { ...owner, userId: 2 } })).installed, false)
  assert.equal((await agent.modes.global.listModels({ identity: { ...owner, profile: 'other' } })).status, 'error')
  assert.throws(() => agent.runtime.createSession({ identity: { ...identity, profile: 'other' }, mode: 'global' }), /only to the Studio account/)
  await cleanup()
})

const posixFixture = { skip: process.platform === 'win32' ? 'fixture uses a POSIX executable shebang' : false }
test('model status, workspace, attachments, history, stream and final reply', posixFixture, async t => {
  const { session, run, events, frames } = await fixture(t)
  let agent
  apply({ identity: owner, extensions: { agents: { register(value) { agent = value; return { dispose() {} } } } } })
  assert.deepEqual(await agent.getStatus(run), { installed: true, version: '0.216.0', source: 'external' })
  assert.deepEqual((await agent.modes.global.listModels(run)).models.map(model => model.id), ['native-default'])
  const engine = agent.runtime.createSession(session)
  const input = request(text('hello'), { type: 'image', assetId: 'image' }, { type: 'file', assetId: 'file' })
  input.history = [{ role: 'assistant', content: [text('earlier result')] }]
  input.instructions = [{ kind: 'task', text: 'context' }]
  const result = await engine.run(input, run)
  assert.deepEqual(result, { content: [text('fixture reply')], finishReason: 'stop' })
  assert.deepEqual(events, [{ type: 'text.delta', text: 'fixture ' }, { type: 'text.delta', text: 'reply' }])
  const wire = await frames()
  assert.equal(wire.find(frame => frame.method === 'session/new').params.cwd, await import('node:fs/promises').then(fs => fs.realpath(run.paths.workspaceDir)))
  const parts = wire.find(frame => frame.method === 'session/prompt').params.prompt
  assert.ok(parts.some(part => part.text === 'earlier result'))
  assert.ok(parts.some(part => part.text === '[task]\ncontext'))
  assert.equal(parts.find(part => part.type === 'image').data, 'AQID')
  assert.equal(parts.find(part => part.type === 'resource').resource.text, 'abc')
  await engine.dispose()
})

test('permission refusal closes the tool and strips credentials from approval text and ACP errors', posixFixture, async t => {
  const { session, run, events, frames } = await fixture(t)
  const engine = createTraeSession(owner, session, false)
  let approval
  run.interactions.approve = async request => { approval = request; return { outcome: 'denied' } }
  assert.equal((await engine.run(request(text('permission')), run)).content[0].text, 'denied')
  assert.equal(approval.details, 'echo token api_key=[redacted]')
  assert.deepEqual(events.map(event => event.type), ['tool.started', 'tool.failed', 'text.delta'])
  assert.equal((await frames()).find(frame => frame.id === 'permission').result.outcome.optionId, 'no')
  await assert.rejects(engine.run(request(text('auth')), run), /^Error: Sign in with traecli login/)
  await engine.dispose()
})

test('cancellation and timeout send session/cancel for the active native ID', posixFixture, async t => {
  const { session, run, frames } = await fixture(t)
  const engine = createTraeSession(owner, session, false)
  const abort = new AbortController()
  run.signal = abort.signal
  run.output.emit = async () => abort.abort()
  await assert.rejects(engine.run(request(text('wait')), run), /turn cancelled/)
  run.signal = new AbortController().signal
  run.deadlineAt = Date.now() + 600
  run.output.emit = async () => {}
  await assert.rejects(engine.run(request(text('wait')), run), /turn timed out/)
  const wire = await frames()
  assert.deepEqual(wire.filter(frame => frame.method === 'session/cancel').map(frame => frame.params.sessionId),
    wire.filter(frame => frame.method === 'session/prompt').map(frame => frame.params.sessionId))
  assert.equal(wire.filter(frame => frame.method === 'session/cancel').length, 2)
  await engine.dispose()
})

test('candidate native load uses the persisted ID across engine instances and binds the checkpoint', posixFixture, async t => {
  const { session, run, events, frames } = await fixture(t)
  const first = createTraeSession(owner, session, true)
  await first.run(request(text('first message')), run)
  const resumeState = JSON.parse(JSON.stringify(await first.checkpoint()))
  await first.dispose()
  events.length = 0
  const second = createTraeSession(owner, { ...session, resumeState }, true)
  await second.run(request(text('second message')), run)
  assert.deepEqual(await second.checkpoint(), resumeState)
  const wire = await frames()
  assert.equal(wire.filter(frame => frame.method === 'session/new').length, 1)
  assert.equal(wire.find(frame => frame.method === 'session/load').params.sessionId, resumeState.data.nativeId)
  assert.ok(events.every(event => event.text !== 'history replay'))
  await second.dispose()
  const otherIdentity = { ...identity, sessionId: 'other-session' }
  const other = createTraeSession(owner, { ...session, identity: otherIdentity, resumeState }, true)
  await assert.rejects(other.run(request(text('foreign')), { ...run, identity: otherIdentity }), /different Studio conversation/)
  await other.dispose()
  assert.throws(() => createTraeSession(owner, { ...session, resumeState: { schemaVersion: 2 } }, true), /Unsupported/)
})
