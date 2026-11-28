import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('public fallback global removes server-only image lookup helpers before Client Component serialization', () => {
  const site = read('lib/site.ts')
  assert.match(site, /const \{ imageForSlug: _serverOnlyImageForSlug, \.\.\.serializableSystemData \} = systemData/)
  assert.match(site, /\.\.\.serializableSystemData/)
  assert.doesNotMatch(site, /return\s*\{\s*\.\.\.systemData\s*,/)
})
