function targetFromUrl(label, value) {
  let parsed
  try { parsed = new URL(String(value || '').trim()) } catch { throw new Error(`${label} must be a valid PostgreSQL URL.`) }
  if (!['postgres:', 'postgresql:'].includes(parsed.protocol) || !parsed.hostname) throw new Error(`${label} must use postgres:// or postgresql:// with a hostname.`)
  const database = decodeURIComponent(parsed.pathname.replace(/^\//, '')).split('/')[0]
  if (!database) throw new Error(`${label} must include the target database name in its URL path.`)
  return { label, host: parsed.hostname, database, token: `${database}@${parsed.hostname}` }
}

export function assertDatabaseTargetsConfirmed(options = {}) {
  const env = options.env || process.env
  const required = options.required || ['DATABASE_URL', 'BACKUP_DATABASE_URL']
  const configured = required.flatMap((name) => env[name]?.trim() ? [targetFromUrl(name, env[name])] : [])
  if (!configured.length) throw new Error('No database URL is configured. Set DATABASE_URL and/or BACKUP_DATABASE_URL.')

  console.log('\nSrizony database target confirmation (credentials are not displayed)')
  for (const target of configured) console.log(`  ${target.label}: database=${target.database} host=${target.host}`)
  const confirmations = new Set()
  const args = process.argv.slice(2)
  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index]
    if (argument === '--confirm-target' && args[index + 1]) confirmations.add(args[++index])
    else if (argument.startsWith('--confirm-target=')) confirmations.add(argument.slice('--confirm-target='.length))
  }
  const missing = [...new Set(configured.map((target) => target.token))].filter((token) => !confirmations.has(token))
  if (missing.length) {
    throw new Error(`Database operation blocked before connecting. Confirm every configured target with ${missing.map((token) => `--confirm-target ${token}`).join(' and ')}. Re-check the displayed host/database first.`)
  }
  return configured
}
