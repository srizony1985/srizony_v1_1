import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const navBar = readFileSync(new URL('../components/ui/NavBar.tsx', import.meta.url), 'utf8')

test('navbar donate action falls back to a non-empty localized label', () => {
  assert.match(navBar, /const configuredDonateLabel = ui\?\.\[lang\]\?\.donate/)
  assert.match(navBar, /configuredDonateLabel\.trim\(\)/)
  assert.match(navBar, /tr\('Donate Now', 'এখনই দান করুন'\)/)
})

test('desktop and mobile donate actions use the same resolved localized label', () => {
  assert.equal((navBar.match(/\{donateLabel\}/g) ?? []).length, 2)
  assert.doesNotMatch(navBar, /\{ui\[lang\]\.donate\}/)
})
