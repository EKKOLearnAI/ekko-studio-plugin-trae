import { tmpdir } from 'node:os'
import { Acp } from './acp.mjs'
import { childEnv } from './engine.mjs'

export function parseTraeLimits(result) {
  const quota = { windows: [] }
  const buckets = Object.values(result?.rateLimitsByLimitId || {})
  if (!buckets.length && result?.rateLimits) buckets.push(result.rateLimits)
  for (const bucket of buckets) {
    if (!bucket) continue
    if (!quota.plan && typeof bucket.planType === 'string') quota.plan = bucket.planType
    if (!quota.balanceText && typeof bucket.credits?.balance === 'string') quota.balanceText = bucket.credits.balance
    for (const key of ['primary', 'secondary']) {
      const win = bucket[key]
      if (!Number.isFinite(win?.usedPercent)) continue
      const minutes = win.windowDurationMins
      const duration = minutes > 0 ? (minutes % 1440 === 0 ? minutes / 1440 + 'd' : minutes % 60 === 0 ? minutes / 60 + 'h' : minutes + 'm') : key
      const reset = Number.isFinite(win.resetsAt) && new Date(win.resetsAt * 1000)
      quota.windows.push({
        id: (bucket.limitId || 'default') + '-' + key, label: [bucket.limitName || bucket.limitId, duration].filter(Boolean).join(' · '),
        usedPercent: Math.max(0, Math.min(100, win.usedPercent)),
        ...(reset && Number.isFinite(reset.getTime()) ? { resetsAt: reset.toISOString() } : {}),
      })
    }
  }
  return quota
}

export async function traeQuota(executable, signal) {
  const deadline = AbortSignal.any([signal, AbortSignal.timeout(10000)])
  const rpc = new Acp(executable, ['app-server'], { cwd: tmpdir(), env: childEnv() }, ({ id }) => {
    if (id !== undefined) rpc.methodNotFound(id)
  }, { appServer: true })
  try {
    await rpc.request('initialize', { clientInfo: { name: 'ekko-studio', version: '1.0' }, capabilities: {} }, deadline)
    rpc.notify('initialized', {})
    return parseTraeLimits(await rpc.request('account/rateLimits/read', {}, deadline))
  } finally { await rpc.close() }
}
