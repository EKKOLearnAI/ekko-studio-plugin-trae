#!/usr/bin/env node
import { appendFileSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { randomUUID } from 'node:crypto'

if (process.argv.includes('--version')) { console.log('traecli 0.216.0'); process.exit(0) }
if (process.argv.slice(2).join(' ') === 'login status') process.exit(0)
const appServer = process.argv[2] === 'app-server'
const acpArgString = process.argv.slice(2).join(' ')
if (!appServer && acpArgString !== 'acp serve --yolo' && acpArgString !== '-c sandbox_mode="read-only" -c approval_policy="on-request" acp serve') process.exit(2)
const log = join(process.cwd(), 'fixture.jsonl')
const send = message => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...message }) + '\n')
const update = (sessionId, value) => send({ method: 'session/update', params: { sessionId, update: value } })
const emit = (sessionId, text) => update(sessionId, { sessionUpdate: 'agent_message_chunk', content: { type: 'text', text } })
let permission
let waiting
createInterface({ input: process.stdin }).on('line', line => {
  const frame = JSON.parse(line)
  if (appServer) {
    // Native app-server responses are unversioned; ACP responses include jsonrpc.
    if (frame.id !== undefined) {
      const result = frame.method === 'account/rateLimits/read' ? { rateLimits: { primary: { usedPercent: 35 } } } : {}
      process.stdout.write(JSON.stringify({ id: frame.id, result }) + '\n')
    }
    return
  }
  appendFileSync(log, JSON.stringify(frame) + '\n')
  const { id, method, params } = frame
  if (method === 'initialize') send({ id, result: { protocolVersion: 1, agentCapabilities: { loadSession: true, promptCapabilities: { image: true, embeddedContext: true }, mcpCapabilities: { http: true } } } })
  if (method === 'session/new') send({ id, result: { sessionId: randomUUID() } })
  if (method === 'session/load') {
    const previous = readFileSync(log, 'utf8').trim().split('\n').map(JSON.parse)
    if (!previous.some(frame => frame.method === 'session/prompt' && frame.params.sessionId === params.sessionId)) {
      send({ id, error: { code: -32602, message: 'secret=should-not-escape' } })
    } else {
      emit(params.sessionId, 'history replay')
      send({ id, result: {} })
    }
  }
  if (method === 'session/prompt') {
    const { sessionId, prompt } = params
    const last = prompt.at(-1)?.text
    if (last === 'auth') return send({ id, error: { code: -32000, message: 'secret=should-not-escape' } })
    if (last === 'wait') { waiting = { id, sessionId }; emit(sessionId, 'waiting'); return }
    if (['permission', 'execute-permission'].includes(last)) {
      permission = { id, sessionId }
      update(sessionId, { sessionUpdate: 'tool_call', toolCallId: 'tool-1', status: 'pending', kind: last === 'permission' ? 'other' : 'execute' })
      send({
        id: 'permission', method: 'session/request_permission', params: { sessionId,
          toolCall: { toolCallId: 'tool-1', title: 'Run approved fixture', rawInput: { command: 'echo token api_key=fixture-secret' } },
          options: [{ optionId: 'no', kind: 'reject_once' }, { optionId: 'always', kind: 'allow_always' }, { optionId: 'yes', kind: 'allow_once' }],
        },
      })
      return
    }
    emit(sessionId, 'fixture ')
    emit(sessionId, 'reply')
    send({ id, result: { stopReason: 'end_turn' } })
  }
  if (method === 'session/cancel' && waiting?.sessionId === params.sessionId) {
    send({ id: waiting.id, result: { stopReason: 'cancelled' } })
    process.stdin.destroy()
  }
  if (id === 'permission' && permission) {
    update(permission.sessionId, { sessionUpdate: 'tool_call_update', toolCallId: 'tool-1', status: frame.result?.outcome?.optionId === 'yes' ? 'completed' : 'failed' })
    emit(permission.sessionId, frame.result?.outcome?.optionId === 'no' ? 'denied' : 'other')
    send({ id: permission.id, result: { stopReason: 'end_turn' } })
  }
})
