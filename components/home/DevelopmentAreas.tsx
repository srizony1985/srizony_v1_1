'use client'

import type { CSSProperties } from 'react'
import type { Lang, PageData } from '@/types/entityType'
import Container from '@/components/containers/Container'
import ProjectCard, { type ProjectArea } from '@/components/home/ProjectCard'
import Reveal from '@/components/containers/Reveal'
import SectionActions from '@/components/ui/SectionActions'
import { AREAS, AREAS_INTRO } from '@/data/homeContent'

const normalizeHeading = (value?: string) => (value ?? '').trim().toLocaleLowerCase().replace(/[\s_-]+/g, ' ')
type CardsSection = Extract<PageData['sections'][number], { type: 'cards' }>


function resolveAreas(page: PageData): { intro: { eyebrow: { en: string; bn: string }; title: { en: string; bn: string } }; areas: ProjectArea[]; section?: CardsSection } | null {
  const section = page.sections.find((item): item is CardsSection =>
    item.type === 'cards' && (item.homeComponent === 'developmentAreas' || normalizeHeading(item.heading?.en) === 'integrated development areas'),
  )
  if (section?.visible === false) return null
  if (!section) return null
  const starterAreas: CardsSection['items'] = AREAS.map((area) => ({ title: area.title, body: area.body, href: area.href, icon: area.icon, illustration: area.icon, ...(area.chips ? { chips: area.chips } : {}) }))
  const items: CardsSection['items'] = Array.isArray(section.items)
    ? (section.items.length || section.dataSource === 'manual' ? section.items : starterAreas)
    : starterAreas
  const eyebrow = section.eyebrow ?? AREAS_INTRO.eyebrow
  const heading = section.heading ?? AREAS_INTRO.title
  if (!items.length) return { intro: { eyebrow, title: heading }, areas: [], section }

  const validIcons = new Set<ProjectArea['icon']>(['heart', 'book', 'users', 'coins', 'sprout', 'store'])
  const areas = items.map((item) => {
    const chosenIcon = item.illustration ?? item.icon
    return {
      href: item.href ?? '#',
      icon: typeof chosenIcon === 'string' && validIcons.has(chosenIcon as ProjectArea['icon']) ? chosenIcon as ProjectArea['icon'] : 'users',
      illustration: item.illustration,
      title: item.title,
      body: item.body ?? { en: '', bn: '' },
      chips: Array.isArray(item.chips) ? item.chips : item.tag ? [item.tag] : undefined,
      imageAlt: item.image?.alt ?? item.title,
      // An image is deliberately opt-in. The default landing page keeps its animated SVG art,
      // while an editor can replace a card's illustration with a chosen CMS image.
      image: item.image?.src ?? '',
    }
  })
  return {
    intro: { eyebrow, title: heading },
    areas,
    section,
  }
}

export default function DevelopmentAreas({ lang, page }: { lang: Lang; page: PageData }) {
  const resolved = resolveAreas(page)
  if (!resolved) return null
  const { intro, areas, section } = resolved
  return (
    <section className="sf-section sf-areas" aria-labelledby="sf-areas-title">
      <Container>
        <Reveal>
          <header className="sf-sec-head sf-sec-head--center">
            <span className="sf-eyebrow">{intro.eyebrow[lang]}</span>
            <h2 id="sf-areas-title" className="sf-h2">{intro.title[lang]}</h2>
          </header>
        </Reveal>
        {areas.length > 0 && <div
          className="sf-areas-grid"
          data-columns={section?.columns ?? 3}
          data-mobile-layout={section?.mobileLayout && section.mobileLayout !== 'auto' ? section.mobileLayout : undefined}
          style={{
            '--cols': section?.columns ?? 3,
            '--sf-grid-columns-mobile': section?.mobileColumns ?? 1,
          } as CSSProperties}
        >
          {areas.map((area, index) => <ProjectCard key={`${area.href}-${index}`} area={area} lang={lang} index={index} />)}
        </div>}
        <SectionActions config={section?.buttonConfig} lang={lang} arrow className="sf-home-section-actions" />
      </Container>
    </section>
  )
}