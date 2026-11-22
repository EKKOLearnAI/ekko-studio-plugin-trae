import { execFile } from 'node:child_process'
import { constants } from 'node:fs'
import { access, stat } from 'node:fs/promises'
import { homedir } from 'node:os'
import { posix, win32 } from 'node:path'
import { promisify } from 'node:util'

const exec = promisify(execFile)
const environment = /^(PATH|HOME|USERPROFILE|APPDATA|LOCALAPPDATA|SYSTEMROOT|WINDIR|SYSTEMDRIVE|COMSPEC|PATHEXT|TEMP|TMP|TMPDIR|LANG|LC_[A-Z_]+|USER|LOGNAME|USERNAME|XDG_(CONFIG|DATA|CACHE|STATE|BIN)_HOME|TRAE_HOME|TRAECLI_HOST|SSL_CERT_FILE|SSL_CERT_DIR|NODE_EXTRA_CA_CERTS)$/i

export function childEnv(source = process.env, platform = process.platform) {
  const path = platform === 'win32' ? win32 : posix
  const env = Object.fromEntries(Object.entries(source).filter(([key, value]) => environment.test(key) && typeof value === 'string'))
  const pathKey = Object.keys(env).find(key => key.toUpperCase() === 'PATH') || 'PATH'
  env[pathKey] = (env[pathKey] || '').split(path.delimiter).filter(item => path.isAbsolute(item)).join(path.delimiter)
  return env
}

export function executableCandidates(platform, env, home) {
  const windows = platform === 'win32'
  const path = windows ? win32 : posix
  const selected = env.EKKO_TRAE_EXECUTABLE?.trim()
  if (selected) return path.isAbsolute(selected) && (!windows || /\.exe$/i.test(selected)) ? [selected] : []
  const pathKey = Object.keys(env).find(key => key.toUpperCase() === 'PATH')
  const directories = (env[pathKey] || '').split(path.delimiter).filter(item => path.isAbsolute(item))
  if (windows && env.LOCALAPPDATA) directories.push(path.join(env.LOCALAPPDATA, 'Programs', 'TraeCLI', 'bin'))
  if (!windows) directories.push(env.XDG_BIN_HOME, path.join(home, '.local', 'bin'))
  const names = windows ? ['traecli.exe', 'traex.exe'] : ['traecli']
  return [...new Set(directories.filter(item => item && path.isAbsolute(item)).flatMap(dir => names.map(name => path.join(dir, name))))]
}

export async function findExecutable() {
  for (const candidate of executableCandidates(process.platform, process.env, homedir())) {
    try {
      if (!(await stat(candidate)).isFile()) continue
      await access(candidate, constants.X_OK)
      return candidate
    } catch (error) {
      if (!['ENOENT', 'ENOTDIR', 'EACCES', 'EPERM'].includes(error.code)) throw error
    }
  }
}

export async function versionOf(executable, signal) {
  try {
    const { stdout } = await exec(executable, ['--version'], {
      cwd: homedir(), env: childEnv(), windowsHide: true, signal, timeout: 5000, maxBuffer: 16 * 1024,
    })
    return stdout.match(/^traecli (\d+\.\d+\.\d+(?:[-+][a-z0-9.-]+)?)(?:\r?$)/im)?.[1] || ''
  } catch {
    signal.throwIfAborted()
    return ''
  }
}

export async function loginState(executable, signal) {
  try {
    await exec(executable, ['login', 'status'], {
      cwd: homedir(), env: childEnv(), windowsHide: true, signal, timeout: 8000, maxBuffer: 16 * 1024,
    })
    return 'ready'
  } catch (error) {
    signal.throwIfAborted()
    if (/^Not logged in\s*$/m.test(error.stderr || '')) return 'auth_required'
    return error.killed ? 'timeout' : 'error'
  }
}
