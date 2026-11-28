import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (path) => readFileSync(path, 'utf8')

test('Page Builder exposes editable bilingual button labels, destinations, actions and visual styles', () => {
  const builder = read('app/admin/dashboard/page-builder/page.tsx')
  const types = read('types/entityType.ts')
  assert.match(builder, /Show section button\(s\)/)
  assert.match(builder, /Primary button title/)
  assert.match(builder, /Secondary button title/)
  assert.match(builder, /Primary destination \/ route/)
  assert.match(builder, /Secondary destination \/ route/)
  assert.match(builder, /External URL/)
  assert.match(builder, /Page anchor/)
  assert.match(builder, /Primary button style/)
  assert.match(builder, /Secondary button style/)
  assert.match(types, /primaryVariant\?: 'primary' \| 'accent' \| 'ghost' \| 'outline' \| 'outline-light'/)
  assert.match(types, /secondaryVariant\?: 'primary' \| 'accent' \| 'ghost' \| 'outline' \| 'outline-light'/)
})

test('shared button renderer honors primary and secondary labels, routes, actions and styles', () => {
  const renderer = read('components/ui/SectionActions.tsx')
  assert.match(renderer, /config\.primaryVariant \?\? primaryVariant/)
  assert.match(renderer, /config\.secondaryVariant \?\? secondaryVariant/)
  assert.match(renderer, /action=\{primary\.action\}/)
  assert.match(renderer, /action=\{secondary\.action\}/)
  assert.match(renderer, /mode !== 'secondary'/)
  assert.match(renderer, /mode !== 'primary'/)
})

test('special landing sections render the saved section button configuration instead of hardcoded destinations', () => {
  const news = read('components/home/NewsRail.tsx')
  const success = read('components/home/SuccessStoriesGallery.tsx')
  const growth = read('components/home/GrowthSection.tsx')
  assert.match(news, /<SectionActions config=\{button\}/)
  assert.doesNotMatch(news, /const newsHref = '\/news'/)
  assert.match(success, /<SectionActions config=\{button\}/)
  assert.doesNotMatch(success, /href="\/success-stories"/)
  assert.match(growth, /<SectionActions config=\{section\.buttonConfig\}/)
})

test('CTA and Donate renderers honor admin-selected primary and secondary button variants', () => {
  const cta = read('components/pages/SectionContent.tsx')
  const donate = read('components/home/DonateBanner.tsx')
  assert.match(cta, /settings\?\.primaryVariant \?\? 'accent'/)
  assert.match(cta, /settings\?\.secondaryVariant \?\? 'outline-light'/)
  assert.match(donate, /settings\?\.primaryVariant \?\? 'accent'/)
  assert.match(donate, /settings\?\.secondaryVariant \?\? 'outline-light'/)
})
