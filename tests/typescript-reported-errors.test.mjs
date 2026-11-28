import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8')

test('database target safety keeps environment labels and values as typed tuples', async () => {
  const source = await read('lib/db-target-safety.ts')
  assert.match(source, /const configuredValues: Array<\[label: string, value: string \| undefined\]>/)
  assert.match(source, /configuredValues\.flatMap\(\(\[label, value\]\)/)
  assert.match(source, /parseTarget\(label, value\.trim\(\)\)/)
})

test('Google Drive JSON readers validate filenames before querying Drive', async () => {
  const source = await read('lib/google/drive.ts')
  assert.match(source, /function safeDriveName\(name: string\): string/)
  assert.ok(source.includes("^[a-zA-Z0-9][a-zA-Z0-9._-]{0,119}\\.json$"))
  assert.match(source, /safeDriveName\(name\)/)
  assert.match(source, /const safeName = safeDriveName\(name\)/)
})

test('CMS registry seed imports and executes the explicit database-target guard', async () => {
  const source = await read('scripts/seed-cms-registry.ts')
  assert.match(source, /import \{ assertDatabaseTargetsConfirmed \} from '@\/lib\/db-target-safety'/)
  assert.match(source, /assertDatabaseTargetsConfirmed\(\)/)
  assert.ok(source.indexOf('assertDatabaseTargetsConfirmed()') < source.indexOf('new Pool('))
})
