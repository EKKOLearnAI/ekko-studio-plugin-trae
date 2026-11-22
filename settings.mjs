import { createHash, randomUUID } from 'node:crypto'
import { lstat, mkdir, readdir, readFile, realpath, rename, rm, rmdir, symlink, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { isDeepStrictEqual } from 'node:util'
import { dirname, isAbsolute, join, resolve } from 'node:path'
import { parse, patch, stringify } from './vendor/toml-patch.mjs'
import { dump, load, JSON_SCHEMA } from './vendor/js-yaml.mjs'

const limit = 512 * 1024
const mask = '••••••••'
const locks = new Map()
const missing = err => err.code === 'ENOENT'
const table = value => value && typeof value === 'object' && [null, Object.prototype].includes(Object.getPrototypeOf(value))
const hash = (...values) => createHash('sha256').update(JSON.stringify(values)).digest('hex')
const configPath = home => join(home, 'traecli.toml')
const skillPath = (home, name) => join(home, 'skills', name, 'SKILL.md')
const stat = path => lstat(path).catch(error => { if (!missing(error)) throw error })
export function nativeHome() {
  const home = process.env.TRAE_HOME || join(homedir(), '.trae')
  if (!isAbsolute(home)) throw new Error('TRAE_HOME must be an absolute path.')
  return resolve(home)
}

function checkName(kind, name) {
  if (kind === 'settings' && name === '') return
  // Existing native bundles may use a different directory name from their frontmatter.
  const valid = kind === 'skills' ? /^[^./\\:\x00-\x1f][^/\\:\x00-\x1f]*$/u : /^[a-zA-Z0-9_-]+$/
  if (kind === 'settings' || !valid.test(name) || ['constructor', 'prototype', '__proto__'].includes(name)
    || kind === 'skills' && (/[. ]$/.test(name) || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name))) throw new Error('Invalid resource name.')
}

async function readText(path) {
  const entry = await stat(path)
  if (!entry) return null
  if (!entry.isFile() || entry.size > limit) throw new Error('Only regular files up to 512 KiB are editable.')
  return readFile(path, 'utf8')
}
async function writeText(path, source) {
  if (Buffer.byteLength(source) > limit) throw new Error('File exceeds 512 KiB.')
  await mkdir(dirname(path), { recursive: true, mode: 0o700 })
  const tmp = join(dirname(path), '.' + randomUUID() + '.tmp')
  try {
    await writeFile(tmp, source, { mode: 0o600, flag: 'wx' })
    await rename(tmp, path)
  } finally { await rm(tmp, { force: true }) }
}

function toml(source) {
  try { return parse(source) }
  catch { throw new Error('Invalid TOML. Check the syntax and duplicate keys.') }
}
async function readConfig(home) {
  const source = await readText(configPath(home)) ?? ''
  return { source, value: toml(source) }
}

// Preserve comments and formatting, including when temporarily masking credentials.
function redact(value, original, restore = false, parent = '') {
  if (Array.isArray(value)) return value.map((v, i) => redact(v, original?.[i], restore, parent))
  if (!table(value)) return value
  return Object.fromEntries(Object.entries(value).map(([key, item]) => {
    if (['constructor', 'prototype', '__proto__'].includes(key)) throw new Error('Unsupported configuration key.')
    const sensitive = /(?:api.?key|token|secret|password|authorization|cookie|credential|private.?key)$/i.test(key)
      || /^(env|http_headers|headers|query_params|experimental_http_headers)$/i.test(parent)
      || (key === 'url' || key === 'base_url') && typeof item === 'string' && (item === mask || /[?#]|\/\/[^/]*@/.test(item))
    if (sensitive && typeof item === 'string' && item) {
      if (!restore) return [key, mask]
      if (item === mask) {
        if (typeof original?.[key] !== 'string') throw new Error('Enter the credential for the new field.')
        return [key, original[key]]
      }
    }
    return [key, redact(item, original?.[key], restore, key)]
  }))
}

const skillHeader = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/
function parseSkill(source) {
  const header = skillHeader.exec(source)
  try {
    const meta = header && load(header[1], { schema: JSON_SCHEMA })
    if (typeof meta?.name === 'string' && meta.name.trim() && typeof meta.description === 'string' && meta.description.trim()) return meta
  } catch {}
  throw new Error('SKILL.md needs YAML frontmatter with a name and description.')
}
function skillMarkdown(source, name, description, body) {
  const header = source && skillHeader.exec(source)
  const meta = header ? parseSkill(source) : { name }
  if (header && meta.description === description) return header[0] + body

  const updated = { ...meta, description }
  // Keep comments and quoting on unrelated keys for normal single-line descriptions.
  if (header) {
    const candidate = header[0].replace(/^(description:[ \t]*)(?:"(?:\\.|[^"\\])*"|'(?:''|[^'])*'|[^#\r\n]+?)([ \t]*(?:#[^\r\n]*)?)(\r?)$/m,
      (_line, key, comment, cr) => key + JSON.stringify(description) + comment + cr)
    try { if (isDeepStrictEqual(parseSkill(candidate), updated)) return candidate + body } catch {}
  }
  const eol = source?.includes('\r\n') ? '\r\n' : '\n'
  const yaml = dump(updated, { schema: JSON_SCHEMA, lineWidth: -1 }).replace(/\n/g, eol)
  return '---' + eol + yaml + '---' + eol + body
}

async function skillState(home, name, config) {
  const path = skillPath(home, name)
  for (const component of [join(home, 'skills'), dirname(path), path]) {
    if ((await stat(component))?.isSymbolicLink()) return { path, linked: true }
  }
  const source = await readText(path)
  const canonical = await realpath(path).catch(error => { if (!missing(error)) throw error; return path })
  const matches = item => typeof item.path === 'string' && [path, canonical].includes(resolve(item.path))
  const rules = config.skills?.config || []
  if (!Array.isArray(rules) || rules.some(item => !table(item))) throw new Error('Invalid skills.config in traecli.toml.')
  return { path, source, enabled: !rules.some(item => matches(item) && item.enabled === false), matches }
}

export async function listResources({ kind }, home = nativeHome()) {
  const { value } = await readConfig(home)
  if (kind === 'mcp') return { names: Object.keys(value.mcp_servers || {}).sort(), path: configPath(home) }
  const path = join(home, 'skills')
  if ((await stat(path))?.isSymbolicLink()) throw new Error('The linked skills directory is managed externally.')
  const entries = await readdir(path, { withFileTypes: true }).catch(error => { if (!missing(error)) throw error; return [] })
  const names = []
  for (const entry of entries) {
    if (entry.name.startsWith('.') || !entry.isDirectory() && !entry.isSymbolicLink()) continue
    if (entry.isSymbolicLink() || await stat(skillPath(home, entry.name))) names.push(entry.name)
  }
  return { names: names.sort(), path }
}

async function document(home, kind, name, config) {
  checkName(kind, name)
  if (kind === 'settings') return {
    ...(typeof config.value.model === 'string' ? { model: config.value.model } : {}),
    ...(typeof config.value.model_provider === 'string' ? { modelProvider: config.value.model_provider } : {}),
    path: configPath(home), content: patch(config.source, redact(config.value)), revision: hash(config.source), readOnly: false, enabled: true,
  }
  if (kind === 'mcp') {
    const server = config.value.mcp_servers?.[name]
    const { enabled = true, ...fields } = server || {}
    return { path: configPath(home), content: server ? JSON.stringify(redact(fields), null, 2) : '', revision: server ? hash(server) : '', enabled, readOnly: false }
  }
  const item = await skillState(home, name, config.value)
  let skillFields = {}
  if (item.source) {
    try { skillFields = { description: parseSkill(item.source).description, bodyStart: skillHeader.exec(item.source)[0].length } }
    catch { /* A malformed existing Skill can still be repaired in the full-file editor. */ }
  }
  return { ...skillFields, path: item.path, content: item.source ?? '', revision: item.linked ? 'linked' : item.source == null ? '' : hash(item.source, item.enabled),
    enabled: item.enabled ?? true, readOnly: Boolean(item.linked) }
}
export async function readResource({ kind, name }, home = nativeHome()) {
  return document(home, kind, name, await readConfig(home))
}

function serverFields(content) {
  if (!content.trimStart().startsWith('{')) return toml(content)
  let fields
  try { fields = JSON.parse(content) }
  catch { throw new Error('Invalid MCP JSON.') }
  if (!table(fields)) throw new Error('Enter one MCP server configuration.')
  const { type, headers, ...native } = fields
  if (type !== undefined && !(type === 'stdio' && native.command || ['http', 'streamable-http'].includes(type) && native.url)) {
    throw new Error('Use a stdio or streamable HTTP MCP server.')
  }
  if (headers !== undefined) {
    if (native.http_headers !== undefined) throw new Error('Specify headers only once.')
    native.http_headers = headers
  }
  return native
}
function validateServer(server) {
  if (server.enabled !== undefined) throw new Error('Use the Enabled switch.')
  const stdio = typeof server.command === 'string' && server.command.trim()
  if (server.command !== undefined && !stdio || server.url !== undefined && typeof server.url !== 'string'
    || Boolean(stdio) === Boolean(server.url) || server.url && !URL.canParse(server.url)) throw new Error('Specify a command or an HTTP(S) URL.')
  if (server.url && !['https:', 'http:'].includes(new URL(server.url).protocol)) throw new Error('Invalid MCP transport.')
  if (server.args !== undefined && (!Array.isArray(server.args) || server.args.some(arg => typeof arg !== 'string'))) throw new Error('MCP args must be a list of strings.')
  for (const key of ['env', 'http_headers', 'env_http_headers']) {
    if (server[key] !== undefined && (!table(server[key]) || Object.values(server[key]).some(v => typeof v !== 'string'))) throw new Error('Invalid MCP environment or headers.')
  }
}

async function change(input, remove, home) {
  const { kind, name, revision } = input
  let content = input.content
  const config = await readConfig(home)
  const current = await document(home, kind, name, config)
  if (current.readOnly) throw new Error('Linked Skills are managed externally.')
  if (current.revision !== revision) throw new Error('The file has changed. Reload before saving.')
  if (kind === 'settings') {
    if (remove) throw new Error('The configuration file cannot be removed here.')
    const edited = toml(content)
    const restored = redact(edited, config.value, true)
    await writeText(current.path, patch(content, restored))
  } else if (kind === 'mcp') {
    const servers = config.value.mcp_servers ||= Object.create(null)
    if (remove) delete servers[name]
    else {
      const fields = redact(serverFields(content), servers[name], true)
      validateServer(fields)
      servers[name] = { ...fields, enabled: input.enabled }
    }
    await writeText(current.path, patch(config.source, config.value))
  } else {
    const item = await skillState(home, name, config.value)
    if (!remove && input.description !== undefined) content = skillMarkdown(item.source, name, input.description, content)
    if (!remove) {
      const meta = parseSkill(content)
      if (!current.revision && (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) || name.length > 64 || meta.name !== name)) {
        throw new Error('Use the same lowercase Skill name in the directory and frontmatter.')
      }
    }
    const rules = config.value.skills?.config || []
    const needsRule = !remove && !input.enabled
    const changeRules = needsRule ? item.enabled : rules.some(item.matches)
    if (!remove && content !== item.source) await writeText(item.path, content)
    try {
      if (changeRules) {
        const remaining = rules.filter(rule => !item.matches(rule))
        if (needsRule) remaining.push({ path: await realpath(item.path), enabled: false })
        const skills = config.value.skills ||= {}
        skills.config = remaining
        await writeText(configPath(home), patch(config.source, config.value))
      }
      if (remove && item.source != null) await rm(item.path)
    } catch (error) {
      if (!remove && content !== item.source) {
        if (item.source === null) await rm(item.path, { force: true })
        else await writeText(item.path, item.source)
      } else if (remove && changeRules) await writeText(configPath(home), config.source)
      throw error
    }
    if (remove && item.source != null) await rmdir(dirname(item.path)).catch(error => {
      if (!['ENOENT', 'ENOTEMPTY', 'EEXIST'].includes(error.code)) throw error
    })
  }
  return { ok: true }
}

export async function changeResource(input, remove = false, home = nativeHome()) {
  const previous = locks.get(home) || Promise.resolve()
  const operation = previous.catch(() => {}).then(() => change(input, remove, home))
  locks.set(home, operation)
  try { return await operation }
  finally { if (locks.get(home) === operation) locks.delete(home) }
}

export async function prepareScopedSettings(target, managed = {}, home = nativeHome()) {
  const { value } = await readConfig(home)
  // Share native extensions and presentation settings. The Studio transport and login have a separate lifetime.
  const scoped = {}
  for (const key of ['skills', 'model_verbosity', 'model_reasoning_summary', 'personality', 'project_doc_max_bytes']) {
    if (value[key] !== undefined) scoped[key] = value[key]
  }
  if (value.mcp_servers) scoped.mcp_servers = Object.fromEntries(Object.entries(value.mcp_servers).filter(([name]) => !Object.hasOwn(managed, name)))
  if (Object.keys(scoped).length) await writeText(configPath(target), stringify(scoped))
  const folder = join(home, 'skills')
  if ((await stat(folder))?.isDirectory()) await symlink(folder, join(target, 'skills'), process.platform === 'win32' ? 'junction' : 'dir')
}
