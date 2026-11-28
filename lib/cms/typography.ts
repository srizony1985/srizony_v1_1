import type { ExternalValue, JsonObject } from '@/types/json'
import { ensureThemeContrast } from '@/lib/themeRuntime'
export type CmsTypography = {
  fontFamily?: 'inherit' | 'system' | 'arial' | 'georgia' | 'times' | 'inter' | 'roboto' | 'noto-sans-bengali'
  fontWeight?: 300 | 400 | 500 | 600 | 700 | 800 | 900
  fontSize?: number
  color?: string
  letterSpacing?: number
  lineHeight?: number
  dark?: Omit<CmsTypography, 'dark'>
}

const FONT_STACKS: Record<NonNullable<CmsTypography['fontFamily']>, string> = {
  inherit: 'inherit',
  system: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  arial: 'Arial, Helvetica, sans-serif',
  georgia: 'Georgia, serif',
  times: '"Times New Roman", Times, serif',
  inter: 'Inter, system-ui, sans-serif',
  roboto: 'Roboto, Arial, sans-serif',
  'noto-sans-bengali': '"Noto Sans Bengali", "Nirmala UI", sans-serif',
}

const FONT_FAMILY_VALUES = new Set<CmsTypography['fontFamily']>(['inherit', 'system', 'arial', 'georgia', 'times', 'inter', 'roboto', 'noto-sans-bengali'])

function normalizeLayer(source: JsonObject): Omit<CmsTypography, 'dark'> {
  const result: Omit<CmsTypography, 'dark'> = {}
  if (typeof source.fontFamily === 'string' && FONT_FAMILY_VALUES.has(source.fontFamily as CmsTypography['fontFamily'])) result.fontFamily = source.fontFamily as CmsTypography['fontFamily']
  const weight = Number(source.fontWeight)
  if (Number.isInteger(weight) && [300, 400, 500, 600, 700, 800, 900].includes(weight)) result.fontWeight = weight as NonNullable<CmsTypography['fontWeight']>
  const size = Number(source.fontSize)
  if (source.fontSize !== undefined && Number.isFinite(size) && size >= 10 && size <= 64) result.fontSize = size
  if (typeof source.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(source.color)) result.color = source.color
  const spacing = Number(source.letterSpacing)
  if (source.letterSpacing !== undefined && Number.isFinite(spacing) && spacing >= -0.1 && spacing <= 0.5) result.letterSpacing = spacing
  const height = Number(source.lineHeight)
  if (source.lineHeight !== undefined && Number.isFinite(height) && height >= 0.8 && height <= 2.5) result.lineHeight = height
  return result
}

/** Parse and bound typography coming from persisted CMS JSON or a form payload. */
export function normalizeCmsTypography(input: ExternalValue): CmsTypography | undefined {
  let value = input
  if (typeof value === 'string') {
    try { value = JSON.parse(value) } catch { return undefined }
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined
  const source = value as JsonObject
  const result: CmsTypography = normalizeLayer(source)
  if (source.dark && typeof source.dark === 'object' && !Array.isArray(source.dark)) {
    const dark = normalizeLayer(source.dark as JsonObject)
    if (Object.keys(dark).length) result.dark = dark
  }
  return Object.keys(result).length ? result : undefined
}

export function toCmsTypographyStyle(value?: CmsTypography | null): Record<string, string | number> {
  if (!value || typeof value !== 'object') return {}
  const style: Record<string, string | number> = {}
  const layers = [
    { mode: 'light', value },
    { mode: 'dark', value: value.dark ?? {} },
  ] as const

  for (const layer of layers) {
    const suffix = layer.mode
    const current = layer.value
    if (current.fontFamily && current.fontFamily in FONT_STACKS) {
      const fontFamily = FONT_STACKS[current.fontFamily]
      style[`--sf-cms-font-family-${suffix}`] = fontFamily
      style[`--sf-cms-heading-font-family-${suffix}`] = fontFamily
    }
    if (Number.isInteger(current.fontWeight) && current.fontWeight! >= 300 && current.fontWeight! <= 900) {
      style[`--sf-cms-font-weight-${suffix}`] = current.fontWeight!
      style[`--sf-cms-heading-font-weight-${suffix}`] = current.fontWeight!
    }
    if (Number.isFinite(current.fontSize) && current.fontSize! >= 10 && current.fontSize! <= 64) {
      const size = current.fontSize!
      style[`--sf-cms-font-size-${suffix}`] = `${size}px`
      if (suffix === 'light') style['--sf-cms-font-size'] = `${size}px`
      style[`--sf-cms-h1-size-${suffix}`] = `calc(${size}px * 2.2)`
      style[`--sf-cms-h2-size-${suffix}`] = `calc(${size}px * 1.8)`
      style[`--sf-cms-h3-size-${suffix}`] = `calc(${size}px * 1.5)`
      style[`--sf-cms-h4-size-${suffix}`] = `calc(${size}px * 1.25)`
      style[`--sf-cms-h5-size-${suffix}`] = `calc(${size}px * 1.1)`
      style[`--sf-cms-h6-size-${suffix}`] = `${size}px`
    }
    if (Number.isFinite(current.letterSpacing) && current.letterSpacing! >= -0.1 && current.letterSpacing! <= 0.5) {
      style[`--sf-cms-letter-spacing-${suffix}`] = `${current.letterSpacing}em`
    }
    if (Number.isFinite(current.lineHeight) && current.lineHeight! >= 0.8 && current.lineHeight! <= 2.5) {
      style[`--sf-cms-line-height-${suffix}`] = current.lineHeight!
    }
  }

  if (typeof value.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.color)) {
    style['--sf-cms-text-color-light'] = ensureThemeContrast(value.color, ['#ffffff', '#edf3f7'], 4.5)
    style['--sf-cms-heading-color-light'] = ensureThemeContrast(value.color, ['#ffffff', '#edf3f7'], 7)
  }
  const darkColor = value.dark?.color ?? value.color
  if (typeof darkColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(darkColor)) {
    style['--sf-cms-text-color-dark'] = ensureThemeContrast(darkColor, ['#111c24', '#16252f'], 4.5)
    style['--sf-cms-heading-color-dark'] = ensureThemeContrast(darkColor, ['#111c24', '#16252f'], 7)
  }
  return style
}
