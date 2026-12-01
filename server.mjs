import { traeQuota } from './account.mjs'
import { terminalAccount, terminalCommand } from './sdk/harness/agent-account.mjs'
import { createHash } from 'node:crypto'
import { realpath } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { Acp, AcpError } from './acp.mjs'
import { findExecutable, loginState, versionOf, withTraeLaunch } from './engine.mjs'
import manifest from './plugin.json' with { type: 'json' }
import contract from './contracts/plugin.json' with { type: 'json' }
import { listResources, readResource, changeResource } from './settings.mjs'
import { registerRpc, validateModel } from './sdk/harness/contracts.mjs'

const resume = false
const defaultModel = 'native-default'
const signIn = 'Sign in with traecli login in the Studio host account.'
const denied = 'TRAE native login is available only to the Studio account and Profile that enabled this plugin.'

const authorized = (owner, identity) => owner.userId === identity.userId && owner.profile === identity.profile
const text = text => ({ type: 'text', text })
const model = { id: defaultModel, name: 'TRAE CLI default', isDefault: true }
const catalog = (status, message) => ({ status, source: 'traecli', scope: 'configured', models: status === 'ready' ? [model] : [], ...(message ? { message } : {}) })
const isObject = value => value && typeof value === 'object' && !Array.isArray(value)

function mask(value) {
  return (typeof value === 'string' ? value : '').slice(0, 4096)
    .replace(/\b(Bearer)\s+[^\s"'\\,;]+/gi, '$1 [redacted]')
    .replace(/((?:api[-_ ]?key|access[-_ ]?token|secret|password|authorization)["']?\s*[:=]\s*["']?)[^\s"'\\,;]+/gi, '$1[redacted]')
}

function mcpConfig(servers, caps) {
  return Object.entries(servers).map(([name, config]) => {
    if (typeof config.command === 'string' && config.command) {
      return { name, command: config.command, args: config.args ?? [], env: Object.entries(config.env ?? {}).map(([name, value]) => ({ name, value })) }
    }
    const type = config.type === 'sse' ? 'sse' : 'http'
    if (typeof config.url !== 'string' || !caps?.[type]) throw new Error('TRAE does not support a required Studio MCP transport.')
    return { name, type, url: config.url, headers: Object.entries(config.headers ?? {}).map(([name, value]) => ({ name, value })) }
  })
}

async function promptFor(input, run, capabilities, continuing) {
  const blocks = []
  let attachmentBytes = 0
  const append = async part => {
    if (part.type === 'text') {
      blocks.push(text(part.text))
      return
    }
    const asset = await run.attachments.resolve(part.assetId)
    const uri = pathToFileURL(asset.localPath).href
    if (part.type === 'file' && !capabilities?.embeddedContext || part.type === 'image' && !capabilities?.image) {
      blocks.push({ type: 'resource_link', uri, name: asset.name, mimeType: asset.mediaType })
      return
    }
    const limit = 8 * 1024 * 1024
    if (attachmentBytes + asset.size > limit) throw new Error('TRAE accepts at most 8 MiB of embedded attachments per turn.')
    const bytes = Buffer.from(await run.attachments.read(part.assetId))
    run.signal.throwIfAborted()
    attachmentBytes += bytes.length
    if (attachmentBytes > limit) throw new Error('TRAE accepts at most 8 MiB of embedded attachments per turn.')
    if (part.type === 'image') {
      blocks.push({ type: 'image', data: bytes.toString('base64'), mimeType: asset.mediaType })
    } else {
      const resource = { uri, mimeType: asset.mediaType }
      const decoded = bytes.toString('utf8')
      if (!decoded.includes('\0') && Buffer.from(decoded).equals(bytes)) resource.text = decoded
      else resource.blob = bytes.toString('base64')
      blocks.push({ type: 'resource', resource })
    }
  }
  for (const instruction of input.instructions) blocks.push(text(`[${instruction.kind}]\n${instruction.text}`))
  if (!continuing && input.history.length) {
    blocks.push(text('The following blocks are earlier Studio conversation history.'))
    for (const message of input.history) {
      blocks.push(text(`Previous ${message.role} message:`))
      for (const part of message.content) await append(part)
    }
    blocks.push(text('Current Studio request:'))
  }
  for (const part of input.input) await append(part)
  return blocks
}

function turnHandlers(run) {
  let response = ''
  const tools = new Map()
  return {
    kindOf: id => tools.get(id),
    get text() { return response },
    async update(update) {
      const { sessionUpdate, content, toolCallId, status, kind } = update || {}
      if (sessionUpdate === 'agent_message_chunk' && content?.type === 'text' && typeof content.text === 'string') {
        response += content.text
        await run.output.emit({ type: 'text.delta', text: content.text })
      } else if (sessionUpdate === 'agent_thought_chunk' && content?.type === 'text' && typeof content.text === 'string') {
        await run.output.emit({ type: 'reasoning.summary.delta', text: content.text })
      } else if (['tool_call', 'tool_call_update'].includes(sessionUpdate) && typeof toolCallId === 'string' && toolCallId) {
        if (sessionUpdate === 'tool_call' && !tools.has(toolCallId)) {
          tools.set(toolCallId, kind)
          await run.output.emit({ type: 'tool.started', callId: toolCallId, name: mask(kind) || 'TRAE tool', input: {} })
        }
        if (['completed', 'failed'].includes(status) && tools.delete(toolCallId)) {
          await run.output.emit(status === 'completed'
            ? { type: 'tool.completed', callId: toolCallId, result: null }
            : { type: 'tool.failed', callId: toolCallId, error: 'TRAE tool failed or was denied.' })
        }
      }
    },
    async finish() {
      for (const callId of tools.keys()) await run.output.emit({ type: 'tool.failed', callId, error: 'TRAE ended the turn without a tool result.' })
      tools.clear()
    },
  }
}

async function permission(params, run, sessionId, signal, turn) {
  const cancelled = { outcome: { outcome: 'cancelled' } }
  const tool = params?.toolCall
  if (!sessionId || params.sessionId !== sessionId || signal.aborted || typeof tool?.toolCallId !== 'string' || !Array.isArray(params.options)) return cancelled
  const allow = params.options.find(option => option?.kind === 'allow_once' && typeof option.optionId === 'string')
  const allowAlways = params.options.find(option => option?.kind === 'allow_always' && typeof option.optionId === 'string')
  const reject = params.options.find(option => option?.kind === 'reject_once' && typeof option.optionId === 'string')
  if (run.permissionMode !== 'ask') {
    const autoSelected = allow ?? allowAlways
    return autoSelected ? { outcome: { outcome: 'selected', optionId: autoSelected.optionId } } : cancelled
  }
  if (!allow) return cancelled
  if ((tool.kind ?? turn.kindOf(tool.toolCallId)) === 'execute') return { outcome: { outcome: 'selected', optionId: allow.optionId } }
  const title = mask(tool.title) || 'TRAE tool request'
  let command = ''
  if (isObject(tool.rawInput)) command = mask(tool.rawInput.command ?? tool.rawInput.cmd)
  try {
    const result = await run.interactions.approve({ operationId: tool.toolCallId, title, details: command || title })
    if (signal.aborted) return cancelled
    if (result.outcome === 'approved') return { outcome: { outcome: 'selected', optionId: allow.optionId } }
    if (result.outcome === 'denied' && reject) return { outcome: { outcome: 'selected', optionId: reject.optionId } }
  } catch {
    // An unavailable Studio interaction channel fails closed.
  }
  return cancelled
}

export function createTraeSession(owner, session, supportsResume) {
  if (!['global', 'scoped'].includes(session.mode) || !authorized(owner, session.identity)) throw new Error(denied)
  const checkpointVersion = contract.checkpoints.native.version
  if (supportsResume && session.resumeState && session.resumeState.schemaVersion !== checkpointVersion) throw new Error('Unsupported TRAE session checkpoint.')
  let checkpoint = supportsResume && session.resumeState
    ? validateModel(contract, 'nativeSession', session.resumeState.data)
    : undefined
  const lifetime = new AbortController()
  let active
  let running
  const dispose = async () => {
    lifetime.abort(new Error('TRAE session disposed.'))
    await active?.close({ cancel: true })
    await running?.catch(() => {})
  }
  return {
    dispose,
    async checkpoint() {
      if (!checkpoint) throw new Error('No native TRAE session is available for checkpointing.')
      return { schemaVersion: checkpointVersion, data: checkpoint }
    },
    async run(input, run) {
      if (!authorized(owner, run.identity) || session.identity.sessionId !== run.identity.sessionId || run.mode !== session.mode) throw new Error(denied)
      if (running) throw new Error('TRAE is already running in this session.')
      running = withTraeLaunch(run, (args, env) => runTurn(input, run, args, env))
      try { return await running }
      finally { running = undefined }
    },
  }

  async function runTurn(input, run, args, env) {
    const deadline = AbortSignal.timeout(Math.max(0, run.deadlineAt - Date.now()))
    const signal = AbortSignal.any([session.signal, lifetime.signal, run.signal, deadline])
    signal.throwIfAborted()
    const executable = await findExecutable()
    if (!executable) throw new Error('Install TRAE CLI on the Studio host first.')
    const cwd = await realpath(run.paths.workspaceDir)
    const identity = run.identity
    const binding = createHash('sha256').update(JSON.stringify([identity.userId, identity.profile, identity.sessionId, run.mode, cwd])).digest('hex')
    if (checkpoint && checkpoint.binding !== binding) throw new Error('TRAE session checkpoint belongs to a different Studio conversation or workspace.')
    if (run.mode === 'global' && run.model?.model && run.model.model !== defaultModel) throw new Error('Choose the TRAE CLI default model.')
    signal.throwIfAborted()

    let sessionId
    let promptActive = false
    let updates = Promise.resolve()
    let updateError
    const turn = turnHandlers(run)
    const acp = new Acp(executable, args, { cwd, env }, frame => {
      const { id, method, params } = frame
      if (id !== undefined) {
        if (method !== 'session/request_permission') acp.methodNotFound(id)
        else void updates.then(() => {
          if (updateError) throw updateError
          return permission(params, run, promptActive ? sessionId : undefined, signal, turn)
        })
          .then(result => acp.respond(id, result))
          .catch(() => acp.respond(id, { outcome: { outcome: 'cancelled' } }))
      } else if (promptActive && method === 'session/update' && params?.sessionId === sessionId) {
        updates = updates.then(async () => {
          if (!signal.aborted && !updateError) await turn.update(params.update)
        }).catch(error => { updateError = error })
      }
    })
    active = acp
    const cancel = () => {
      if (sessionId && promptActive) acp.notify('session/cancel', { sessionId })
      void acp.close({ cancel: !!sessionId && promptActive })
    }
    signal.addEventListener('abort', cancel, { once: true })
    try {
      run.lifecycle.add(() => acp.close())
      const startup = AbortSignal.any([signal, AbortSignal.timeout(20_000)])
      const hello = await acp.request('initialize', {
        protocolVersion: 1, clientInfo: { name: 'ekko-studio-trae', version: manifest.version }, clientCapabilities: {},
      }, startup)
      if (hello?.protocolVersion !== 1) throw new Error('TRAE ACP protocol version 1 is required.')
      const caps = hello.agentCapabilities
      const mcpServers = mcpConfig(run.mcpServers ?? {}, caps?.mcpCapabilities)
      if (checkpoint) {
        if (!caps?.loadSession) throw new Error('TRAE did not advertise ACP session loading.')
        sessionId = checkpoint.nativeId
        await acp.request('session/load', { sessionId, cwd, mcpServers }, startup)
      } else {
        const session = await acp.request('session/new', { cwd, mcpServers }, startup)
        sessionId = session?.sessionId
        if (typeof sessionId !== 'string' || !sessionId || sessionId.length > 512) throw new Error('TRAE did not return a valid session ID.')
      }
      const prompt = await promptFor(input, { ...run, signal }, caps?.promptCapabilities, Boolean(checkpoint))
      promptActive = true
      const result = await acp.request('session/prompt', { sessionId, prompt }, signal)
      await updates
      if (updateError) throw updateError
      signal.throwIfAborted()
      await turn.finish()
      if (result?.stopReason === 'cancelled') throw new Error('TRAE cancelled the prompt.')
      const finishReason = { end_turn: 'stop', max_tokens: 'length', max_turn_requests: 'tool_limit', refusal: 'stop' }[result?.stopReason]
      if (!finishReason) throw new Error('TRAE returned an unsupported prompt result.')
      if (supportsResume) checkpoint = validateModel(contract, 'nativeSession', { binding, nativeId: sessionId })
      return { content: [text(turn.text)], finishReason }
    } catch (error) {
      if (signal.aborted) throw new Error(deadline.aborted ? 'TRAE turn timed out.' : 'TRAE turn cancelled.')
      if (error instanceof AcpError && error.code === -32000) throw new Error(run.mode === 'global' ? signIn : 'TRAE could not authenticate the Studio scoped model.')
      throw error
    } finally {
      promptActive = false
      signal.removeEventListener('abort', cancel)
      await acp.close()
      active = undefined
    }
  }
}

export function apply(ctx) {
  const { userId, profile } = ctx.identity
  const owner = { userId, profile }
  const handlers = {
    'list-resources': listResources,
    'read-resource': readResource,
    'save-resource': input => changeResource(input),
    'remove-resource': input => changeResource(input, true),
  }
  const registrations = Object.entries(handlers).map(([name, handler]) =>
    registerRpc(ctx, contract, name, (input, run) => {
      if (!authorized(owner, run.identity)) throw new Error(denied)
      run.signal.throwIfAborted()
      return handler(input)
    }))
  const registration = ctx.extensions.agents.register({
    id: 'trae', name: manifest.name, vendor: 'TRAE', agentApiVersion: 1,
    description: 'TRAE CLI with native sign-in or a Studio scoped model over ACP.',
    async getStatus(run) {
      if (!authorized(owner, run.identity)) return { installed: false, version: '', error: denied }
      const executable = await findExecutable()
      if (!executable) return { installed: false, version: '', source: 'not-installed' }
      const version = await versionOf(executable, run.signal)
      return { installed: !!version, version, source: 'external', ...(!version ? { error: 'Could not confirm the TRAE CLI version.' } : {}) }
    },
    management: {
      async getAccount(run) {
        if (!authorized(owner, run.identity)) throw new Error(denied)
        const executable = await findExecutable()
        if (!executable) return terminalAccount()
        const env = process.env.TRAE_HOME ? { TRAE_HOME: process.env.TRAE_HOME } : {}
        return terminalAccount(terminalCommand([executable, 'login'], env), await loginState(executable, run.signal) === 'ready')
      },
      async getQuota(run) {
        if (!authorized(owner, run.identity)) throw new Error(denied)
        const executable = await findExecutable()
        return executable ? traeQuota(executable, run.signal) : { windows: [] }
      },
      installGuideUrl: manifest.documentation,
      settings: () => ({ viewId: 'skills' }),
    },
    modes: { global: {
      async listModels(run) {
        if (!authorized(owner, run.identity)) return catalog('error', denied)
        const executable = await findExecutable()
        if (!executable) return catalog('not_installed', 'Install TRAE CLI on the Studio host.')
        const status = await loginState(executable, run.signal)
        return catalog(status, { auth_required: signIn, timeout: 'TRAE sign-in check timed out.', error: 'TRAE sign-in status is unavailable.' }[status])
      },
    }, scoped: { protocols: ['codex_responses'] } },
    features: { surfaces: ['chat'], streaming: true, resume, permissionModes: ['full_access', 'ask'] },
    runtime: { createSession: session => createTraeSession(owner, session, resume) },
  })
  return async () => {
    await registration.dispose()
    for (const dispose of registrations) await dispose()
  }
}
