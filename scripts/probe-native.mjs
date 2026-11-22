import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Acp } from '../acp.mjs'
import { childEnv, findExecutable, loginState, versionOf } from '../engine.mjs'

const expectedVersion = process.argv[2]
assert.ok(expectedVersion, 'Supply the expected official TRAE CLI version')
const executable = await findExecutable()
assert.ok(executable, 'Native TRAE executable is missing')
const signal = AbortSignal.timeout(20_000)
const version = await versionOf(executable, signal)
assert.equal(version, expectedVersion)
console.log(JSON.stringify({ platform: process.platform, arch: process.arch, version, binaryFound: true }))
const cwd = await mkdtemp(join(tmpdir(), 'studio-trae-native-'))
const acp = new Acp(executable, ['--permission-mode', 'default', 'acp', 'serve'], { cwd, env: childEnv() }, () => {})
try {
  const hello = await acp.request('initialize', { protocolVersion: 1, clientCapabilities: {}, clientInfo: { name: 'studio-trae-probe', version: '0.1.0' } }, signal)
  assert.equal(hello.protocolVersion, 1)
  assert.equal(hello.agentInfo?.version, expectedVersion)
  console.log(JSON.stringify({ acp: hello.protocolVersion, loadSessionAdvertised: hello.agentCapabilities?.loadSession === true }))
  const login = await loginState(executable, signal)
  console.log(JSON.stringify({ nativeLogin: login }))
  assert.equal(login, 'auth_required', 'Use a fresh vendor home for the native smoke probe')
  await assert.rejects(acp.request('session/new', { cwd, mcpServers: [] }, signal), error => error.code === -32000)
  console.log(JSON.stringify({ sessionNew: 'authentication_required', code: -32000 }))
} finally {
  await acp.close()
  await rm(cwd, { recursive: true, force: true })
}
