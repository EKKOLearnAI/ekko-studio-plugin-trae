import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { parse } from '../vendor/toml-patch.mjs'
import { apply } from '../server.mjs'
import { prepareScopedSettings } from '../settings.mjs'

test('owner settings RPCs edit native files, reject stale edits and carry extensions into scoped runs', async t => {
  const home = await mkdtemp(join(tmpdir(), 'trae-settings-'))
  const previous = process.env.TRAE_HOME
  process.env.TRAE_HOME = home
  t.after(async () => {
    if (previous === undefined) delete process.env.TRAE_HOME
    else process.env.TRAE_HOME = previous
    await rm(home, { recursive: true, force: true })
  })
  const identity = { userId: 12, profile: 'test' }
  const signal = AbortSignal.timeout(10000)
  const handlers = new Map()
  const dispose = apply({ identity, extensions: {
    agents: { register: () => ({ dispose() {} }) },
    rpc: { register: (name, fn) => { handlers.set(name, fn); return () => handlers.delete(name) } },
  } })
  t.after(dispose)
  const call = (name, input) => handlers.get(name)(input, { identity, signal })
  const read = ref => call('read-resource', ref)
  const save = (ref, doc, content, enabled = true) => call('save-resource', { ...ref, revision: doc.revision, content, enabled })
  const config = { kind: 'settings', name: '' }, mcp = { kind: 'mcp', name: 'docs' }, skill = { kind: 'skills', name: 'example' }
  await assert.rejects(handlers.get('read-resource')(config, { identity: { ...identity, profile: 'other' }, signal }), /only to the Studio account/)
  const source = '# keep this comment\nmodel = "global-native"\nmodel_verbosity = "low"\n[model_providers.mine]\nexperimental_bearer_token = "hidden-provider"\n'
  const file = join(home, 'traecli.toml')
  await writeFile(file, source)
  const raw = await read(config)
  assert.ok(!raw.content.includes('hidden-provider'))
  await save(mcp, await read(mcp), 'command = "node"\nargs = ["server.js"]\n[env]\nVALUE = "private-value"\n')
  const http = { kind: 'mcp', name: 'remote' }
  await save(http, await read(http), JSON.stringify({ type: 'http', url: 'https://example.invalid/mcp', headers: { 'X-Client': 'http-private' } }))
  const remote = await read(http)
  assert.ok(!remote.content.includes('http-private'))
  await save(http, remote, remote.content, false)
  assert.equal(parse(await readFile(file, 'utf8')).mcp_servers.remote.http_headers['X-Client'], 'http-private')
  const saved = await read(mcp)
  assert.ok(!saved.content.includes('private-value'))
  await save(mcp, saved, saved.content, false)
  assert.equal((await read(mcp)).enabled, false)
  await assert.rejects(save(config, raw, raw.content), /changed/)
  let current = await read(config)
  assert.ok(!current.content.includes('private-value'))
  await save(config, current, current.content.replace('"low"', '"medium"'))
  await assert.rejects(save(config, await read(config), 'bad = ['), /Invalid TOML/)
  const persisted = await readFile(file, 'utf8')
  assert.ok(persisted.includes('# keep this comment'))
  assert.equal(parse(persisted).mcp_servers.docs.env.VALUE, 'private-value')
  assert.equal(parse(persisted).model_providers.mine.experimental_bearer_token, 'hidden-provider')
  const body = '---\nname: example\ndescription: An example\n---\nFollow the skill.\n'
  await save(skill, await read(skill), body)
  await writeFile(join(home, 'skills/example/sidecar.txt'), 'sidecar')
  await save(skill, await read(skill), body, false)
  assert.equal((await read(skill)).enabled, false)
  await save(skill, await read(skill), body)
  const structured = await read(skill)
  assert.equal(structured.content.slice(structured.bodyStart), 'Follow the skill.\n')
  assert.equal(structured.description, 'An example')
  const header = '---\r\nname: example\r\n# keep formatting\r\ndescription: An example\r\nmetadata: { owner: docs }\r\n---\r\n'
  await save(skill, structured, header + 'Old')
  const editBody = async (description, content) => call('save-resource', { ...skill, revision: (await read(skill)).revision, enabled: true, description, content })
  await editBody('An example', 'New body')
  assert.equal((await read(skill)).content, header + 'New body')
  await editBody('Updated description', 'New body')
  const edited = await read(skill)
  assert.equal(edited.description, 'Updated description')
  assert.ok(edited.content.includes('# keep formatting\r\n'))
  assert.ok(edited.content.includes('metadata: { owner: docs }'))
  assert.equal(edited.content.slice(edited.bodyStart), 'New body')
  assert.deepEqual((await call('list-resources', { kind: 'skills' })).names, ['example'])
  await assert.rejects(read({ kind: 'skills', name: '../auth' }), /Invalid/)
  await writeFile(join(home, 'auth.json'), 'unrelated')
  const scoped = join(home, 'scoped')
  await mkdir(scoped)
  await prepareScopedSettings(scoped, {}, home)
  const scopedConfig = parse(await readFile(join(scoped, 'traecli.toml'), 'utf8'))
  assert.equal(scopedConfig.model_verbosity, 'medium')
  assert.equal(scopedConfig.mcp_servers.docs.enabled, false)
  assert.equal(scopedConfig.model_providers, undefined)
  await assert.rejects(readFile(join(scoped, 'auth.json')), { code: 'ENOENT' })
  assert.equal(await readFile(join(scoped, 'skills/example/sidecar.txt'), 'utf8'), 'sidecar')
  if (process.platform !== 'win32') {
    await symlink(join(home, 'skills/example'), join(home, 'skills/linked'))
    const linked = { kind: 'skills', name: 'linked' }
    assert.equal((await read(linked)).readOnly, true)
    await assert.rejects(save(linked, await read(linked), body), /externally/)
  }
  for (const ref of [mcp, skill]) await call('remove-resource', { ...ref, revision: (await read(ref)).revision })
  assert.equal((await read(mcp)).revision, '')
  assert.equal((await read(skill)).revision, '')
  assert.equal(await readFile(join(home, 'skills/example/sidecar.txt'), 'utf8'), 'sidecar')
})
