import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const css = readFileSync(resolve(here, '../app/globals.css'), 'utf8')

test('light-mode development-area hover heading keeps a high-contrast foreground', () => {
  assert.match(
    css,
    /html\[data-mode="light"\] \.sf-main \.sf-areas \.sf-area:is\(:hover, :focus-visible\) \.sf-h3\s*\{[^}]*color:\s*var\(--sf-on-primary,\s*#f5fbf7\)\s*!important/s,
  )
})

test('light-mode development-area hover description keeps a high-contrast foreground', () => {
  assert.match(
    css,
    /html\[data-mode="light"\] \.sf-main \.sf-areas \.sf-area:is\(:hover, :focus-visible\) \.sf-area-hint\s*\{[^}]*color:\s*var\(--sf-on-primary,\s*#f5fbf7\)\s*!important/s,
  )
})
