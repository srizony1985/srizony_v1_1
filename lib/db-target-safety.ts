type Target = { label: string; database: string; host: string; token: string }

function parseTarget(label: string, raw: string): Target {
  let url: URL
  try { url = new URL(raw) } catch { throw new Error(`${label} is not a valid database URL.`) }
  if (!['postgres:', 'postgresql:'].includes(url.protocol) || !url.hostname) throw new Error(`${label} must use a PostgreSQL URL with a hostname.`)
  const database = decodeURIComponent(url.pathname.replace(/^\//, '')).split('/')[0]
  if (!database) throw new Error(`${label} must include a database name in its URL.`)
  return { label, database, host: url.hostname, token: `${database}@${url.hostname}` }
}

export function assertDatabaseTargetsConfirmed() {
  const configuredValues: Array<[label: string, value: string | undefined]> = [
    ['DATABASE_URL', process.env.DATABASE_URL],
    ['BACKUP_DATABASE_URL', process.env.BACKUP_DATABASE_URL],
  ]
  const configured = configuredValues.flatMap(([label, value]) =>
    value?.trim() ? [parseTarget(label, value.trim())] : [],
  )
  if (!configured.length) throw new Error('Database operation blocked: set DATABASE_URL and/or BACKUP_DATABASE_URL.')
  console.log('\nSrizony database target confirmation (credentials are not displayed)')
  configured.forEach(({ label, database, host }) => console.log(`  ${label}: database=${database} host=${host}`))
  const confirmed = new Set<string>()
  for (let index = 2; index < process.argv.length; index += 1) {
    const arg = process.argv[index]
    if (arg === '--confirm-target' && process.argv[index + 1]) confirmed.add(process.argv[++index])
    else if (arg.startsWith('--confirm-target=')) confirmed.add(arg.slice('--confirm-target='.length))
  }
  const missing = [...new Set(configured.map((target) => target.token))].filter((token) => !confirmed.has(token))
  if (missing.length) throw new Error(`Database operation blocked before connecting. Re-check the displayed host/database, then pass ${missing.map((token) => `--confirm-target ${token}`).join(' and ')}.`)
  return configured
}
