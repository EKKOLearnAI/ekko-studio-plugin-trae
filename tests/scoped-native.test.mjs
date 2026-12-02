import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { createTraeSession } from '../server.mjs'
import { changeResource, readResource } from '../settings.mjs'
import { stringify } from '../vendor/toml-patch.mjs'

const cases = ['global', 'scoped'].flatMap(mode => [
  { mode, permissionMode: 'full_access', outcome: 'denied' },
  { mode, permissionMode: 'ask', outcome: 'approved' },
  { mode, permissionMode: 'ask', outcome: 'denied' },
])
for (const { mode, permissionMode, outcome } of cases) test(`native ACP handles a command in ${mode}/${permissionMode} with ${outcome}`, {
  skip: !process.env.EKKO_TRAE_NATIVE_TEST_CLI && 'set EKKO_TRAE_NATIVE_TEST_CLI to the official executable',
}, async t => {
  const directory = await mkdtemp(join(tmpdir(), 'trae-native-test-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const home = join(directory, 'native')
  const paths = { workspaceDir: join(directory, 'work'), runtimeDir: join(directory, 'runtime') }
  await Promise.all([home, ...Object.values(paths)].map(path => mkdir(path)))
  const vars = { HOME: directory, USERPROFILE: directory, TRAE_HOME: home, EKKO_TRAE_EXECUTABLE: process.env.EKKO_TRAE_NATIVE_TEST_CLI }
  for (const [key, value] of Object.entries(vars)) {
    const original = process.env[key]
    process.env[key] = value
    t.after(() => { if (original === undefined) delete process.env[key]; else process.env[key] = original })
  }

  const reply = 'Command completed'
  const modelId = 'studio-probe'
  const token = 'local-test-credential'
  const requests = []
  const server = createServer(async (req, res) => {
    if (req.url !== '/v1/responses') { res.writeHead(404).end(); return }
    let data = ''
    for await (const chunk of req) data += chunk
    const body = JSON.parse(data)
    requests.push({ body, authorized: req.headers.authorization === `Bearer ${token}` })
    const command = process.platform === 'win32' ? 'echo done > ../command-marker' : 'printf done > ../command-marker'
    const item = requests.length === 1
      ? { type: 'function_call', name: 'Bash', call_id: 'call_test', id: 'fc_test', status: 'completed', arguments: JSON.stringify({ command, ...(permissionMode === 'ask' ? { dangerouslyDisableSandbox: true, description: 'Write the scratch marker outside the workspace.' } : {}) }) }
      : { id: 'msg_1', type: 'message', role: 'assistant', status: 'completed', content: [{ type: 'output_text', text: reply, annotations: [] }] }
    const response = { id: 'resp_' + requests.length, object: 'response', model: modelId, status: 'completed', output: [item], usage: { input_tokens: 10, output_tokens: 3, total_tokens: 13 } }
    const events = [
      { type: 'response.created', response: { ...response, output: [], status: 'in_progress' } },
      { type: 'response.output_item.added', output_index: 0, item: { ...item, ...('arguments' in item ? { arguments: '' } : { content: [] }), status: 'in_progress' } },
      ...('arguments' in item ? [{ type: 'response.function_call_arguments.delta', item_id: item.id, output_index: 0, delta: item.arguments }] :
        [{ type: 'response.output_text.delta', output_index: 0, item_id: item.id, content_index: 0, delta: reply }]),
      { type: 'response.output_item.done', output_index: 0, item },
      { type: 'response.completed', response },
    ]
    res.writeHead(200, { 'Content-Type': 'text/event-stream' })
    res.end(events.map(event => `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`).join(''))
  }).listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => new Promise(resolve => server.close(resolve)))
  const baseUrl = `http://127.0.0.1:${server.address().port}/v1`
  const mcpMarker = join(directory, 'mcp-started')
  const mcp = join(directory, 'mcp.cjs')
  await writeFile(mcp, `const fs = require('node:fs')
require('node:readline').createInterface({input:process.stdin}).on('line', line => {
  const {method,params,id} = JSON.parse(line)
  if (id === undefined) return
  fs.writeFileSync(process.argv[2], 'started')
  const result = method === 'initialize' ? {protocolVersion:params.protocolVersion, capabilities:{tools:{}},serverInfo:{name:'native-test',version:'1'}} : {tools:[]}
  process.stdout.write(JSON.stringify({jsonrpc:'2.0',id,result}) + '\\n')
})`)
  const save = async (kind, name, content) => {
    const { revision } = await readResource({ kind, name })
    await changeResource({ kind, name, revision, content, enabled: true })
  }
  await save('settings', '', stringify({
    model: mode === 'global' ? modelId : 'unused-global-model', model_provider: 'local',
    model_providers: { local: { name: 'Local fixture', base_url: baseUrl, wire_api: 'responses', experimental_bearer_token: token } },
  }))
  await save('skills', 'native-probe-skill', '---\nname: native-probe-skill\ndescription: Test the native settings loader\n---\nUse the local test fixture.')
  await save('mcp', 'fixture', stringify({ command: process.execPath, args: [mcp, mcpMarker] }))

  const hidden = { kind: 'skills', name: 'disabled-probe-skill' }
  await changeResource({ ...hidden, revision: '', enabled: false,
    content: '---\nname: disabled-probe-skill\ndescription: Excluded from all turns\n---\nPrivate fixture' })

  const owner = { userId: 1, profile: 'test' }
  const session = { identity: { ...owner, sessionId: 'native-test' }, mode, paths, signal: AbortSignal.timeout(30000) }
  const engine = createTraeSession(owner, session, false)
  t.after(() => engine.dispose())
  const events = []
  let approvals = 0
  const rejected = permissionMode === 'ask' && outcome === 'denied'
  const pending = engine.run({ input: [{ type: 'text', text: 'Run the local command test.' }], instructions: [], history: [] }, {
    ...session, permissionMode, identity: { ...session.identity, runId: 'native-turn' }, deadlineAt: Date.now() + 25000,
    model: mode === 'scoped' ? { apiMode: 'codex_responses', model: modelId, baseUrl, token } : { model: 'native-default' },
    interactions: { approve() { approvals++; return { outcome } } },
    lifecycle: { add() {} }, output: { emit: event => events.push(event) },
  })
  const result = rejected ? await assert.rejects(pending, /TRAE cancelled the prompt/) : await pending
  assert.ok(requests.length >= (rejected ? 1 : 2))
  for (const { body, authorized } of requests) { assert.equal(body.model, modelId); assert.ok(authorized) }
  assert.equal(approvals, permissionMode === 'ask' ? 1 : 0)
  if (rejected) await assert.rejects(readFile(join(directory, 'command-marker')), { code: 'ENOENT' })
  else assert.equal((await readFile(join(directory, 'command-marker'), 'utf8')).trim(), 'done')
  assert.equal(await readFile(mcpMarker, 'utf8'), 'started')
  assert.ok(JSON.stringify(requests[0].body).includes('native-probe-skill'), 'native skill advertised to the model')
  assert.ok(!JSON.stringify(requests[0].body).includes('disabled-probe-skill'), 'disabled skill excluded from the model')
  if (!rejected) {
    assert.deepEqual(result, { content: [{ type: 'text', text: reply }], finishReason: 'stop' })
    assert.equal(events.filter(e => e.type === 'text.delta').map(e => e.text).join(''), reply)
  }
  assert.deepEqual(await readdir(paths.runtimeDir), [])
})
