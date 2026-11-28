import type { CSSProperties } from 'react'
import type { Bilingual, Lang } from '@/types/entityType'
import { plainSectionTitle } from '@/lib/sectionTitle'
import { toCmsTypographyStyle } from '@/lib/cms/typography'
import type { CmsTypography } from '@/types/entityType'

/** Shared bilingual heading for CMS-driven content sections. */
export default function SectionHeading({ eyebrow, heading, lead, lang, className = '', eyebrowTypography, headingTypography, leadTypography }: { eyebrow?: Bilingual; heading?: Bilingual; lead?: Bilingual; lang: Lang; className?: string; eyebrowTypography?: CmsTypography; headingTypography?: CmsTypography; leadTypography?: CmsTypography }) {
  const eyebrowText = plainSectionTitle(eyebrow?.[lang])
  const headingText = plainSectionTitle(heading?.[lang])
  if (!eyebrowText && !headingText && !lead?.[lang]) return null
  return <header className={`sf-sec-head ${className}`.trim()}>
    {eyebrowText && <span className="sf-eyebrow cms-typography-scope cms-typography-scope--text" style={toCmsTypographyStyle(eyebrowTypography) as CSSProperties}>{eyebrowText}</span>}
    {headingText && <h2 className="sf-h2 cms-typography-scope cms-typography-scope--heading" style={toCmsTypographyStyle(headingTypography) as CSSProperties}>{headingText}</h2>}
    {lead?.[lang] && <p className="sf-lead cms-typography-scope cms-typography-scope--text" style={toCmsTypographyStyle(leadTypography) as CSSProperties}>{lead[lang]}</p>}
  </header>
}
