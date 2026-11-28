import { ArrowRight } from 'lucide-react'
import Button from '@/components/ui/ActionButton'
import type { Lang, SectionButtonConfig } from '@/types/entityType'

type ButtonVariant = NonNullable<SectionButtonConfig['primaryVariant']>

/** CMS-managed primary/secondary actions shared by page sections and landing sections. */
export default function SectionActions({ config, lang, arrow = false, block = false, className = '', primaryVariant = 'primary', secondaryVariant = 'outline' }: {
  config?: SectionButtonConfig
  lang: Lang
  arrow?: boolean
  block?: boolean
  className?: string
  primaryVariant?: ButtonVariant
  secondaryVariant?: ButtonVariant
}) {
  if (!config?.visible) return null

  const mode = config.mode ?? 'primary'
  const primary = mode !== 'secondary' && config.label?.[lang]?.trim() && config.href?.trim()
    ? { label: config.label[lang], href: config.href, action: config.action }
    : null
  const secondaryHref = config.secondaryHref ?? config.href
  const secondaryLabel = (config.secondaryLabel ?? config.label)?.[lang]
  const secondary = mode !== 'primary' && secondaryLabel?.trim() && secondaryHref?.trim()
    ? { label: secondaryLabel, href: secondaryHref, action: config.secondaryAction ?? config.action }
    : null

  if (!primary && !secondary) return null
  const icon = arrow ? <ArrowRight size={16} aria-hidden="true" /> : null
  const actions = <div className={`sf-cta-actions ${className}`.trim()}>
    {primary && <Button href={primary.href} action={primary.action} variant={config.primaryVariant ?? primaryVariant}>{primary.label} {icon}</Button>}
    {secondary && <Button href={secondary.href} action={secondary.action} variant={config.secondaryVariant ?? secondaryVariant}>{secondary.label} {icon}</Button>}
  </div>

  return block ? <section className="sf-block sf-section-button-row">{actions}</section> : actions
}
