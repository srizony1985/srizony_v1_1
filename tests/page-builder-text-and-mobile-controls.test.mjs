import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (path) => readFileSync(path, 'utf8')

test('Page Builder offers per-section text typography and per-card title/description typography', () => {
  const builder = read('app/admin/dashboard/page-builder/page.tsx')
  const renderer = read('components/pages/SectionContent.tsx')
  const sharedHeading = read('components/ui/SectionHeading.tsx')
  assert.match(builder, /Section eyebrow \/ label typography/)
  assert.match(builder, /Section heading typography/)
  assert.match(builder, /Section body \/ description typography/)
  assert.match(builder, /Card \$\{index \+ 1\} title typography/)
  assert.match(builder, /Card \$\{index \+ 1\} description typography/)
  assert.match(renderer, /toCmsTypographyStyle\(item\.titleTypography\)/)
  assert.match(renderer, /toCmsTypographyStyle\(item\.bodyTypography\)/)
  assert.match(sharedHeading, /eyebrowTypography/)
  assert.match(sharedHeading, /headingTypography/)
  assert.match(sharedHeading, /leadTypography/)
})

test('manual card and gallery showcases expose mobile arrangement and mobile columns controls', () => {
  const builder = read('app/admin/dashboard/page-builder/page.tsx')
  const renderer = read('components/pages/SectionContent.tsx')
  const landingRenderer = read('components/home/DevelopmentAreas.tsx')
  const css = read('app/globals.css')
  assert.match(builder, /Mobile arrangement/)
  assert.match(builder, /Columns on mobile/)
  assert.match(builder, /Horizontal carousel/)
  assert.match(builder, /Single-column list/)
  assert.match(renderer, /mobileLayout = collection\?\.mobileLayout \?\? managedSection\.mobileLayout/)
  assert.match(renderer, /'--sf-grid-columns-mobile': mobileColumns/)
  assert.match(landingRenderer, /data-mobile-layout=\{section\?\.mobileLayout/)
  assert.match(landingRenderer, /'--sf-grid-columns-mobile': section\?\.mobileColumns/)
  assert.match(css, /\.sf-main :is\(\.sf-grid, \.sf-scroller, \.sf-areas-grid\)\[data-mobile-layout="grid"\]/)
  assert.match(css, /data-mobile-layout="grid"/)
  assert.match(css, /data-mobile-layout="carousel"/)
  assert.match(css, /data-mobile-layout="list"/)
})

test('special pinned Mission/Vision/Values story does not expose an unsupported card-grid control', () => {
  const builder = read('app/admin/dashboard/page-builder/page.tsx')
  assert.match(builder, /!isMissionStory && !section\.contentCollection\?\.enabled && <MobileShowcaseSettings/)
})

test('dark-mode typography survives normalization and is applied as mode-specific CSS variables', () => {
  const normalizer = read('lib/cms/typography.ts')
  const css = read('app/globals.css')
  const editor = read('components/admin/CmsTypographyEditor.tsx')
  assert.match(normalizer, /source\.dark/)
  assert.match(normalizer, /--sf-cms-font-size-\$\{suffix\}/)
  assert.match(normalizer, /value\.dark\?\.color \?\? value\.color/)
  assert.match(css, /cms-typography-scope--heading/)
  assert.match(css, /cms-typography-scope--text/)
  assert.match(editor, /type="color"/)
})
