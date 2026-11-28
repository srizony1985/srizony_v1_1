import { LucideIcon } from "lucide-react";
import { ComponentType } from "react";
import type { ContentComponent, FeedItem } from "@/lib/cms/components";

export type Lang = 'en' | 'bn'
export type Bilingual = { en: string; bn: string }
export type ShapeName = 'rounded' | 'soft' | 'square'
export type IconName = 'heart' | 'leaf' | 'book' | 'scale' | 'users' | 'sun' | 'droplets' | 'briefcase' | 'coins' | 'building' | 'megaphone' | 'shield' | 'play' | 'arrow' | 'check'

export type IllustrationName = 'mission' | 'vision' | 'values' | 'heart' | 'book' | 'users' | 'coins' | 'sprout' | 'store' | 'women-business' | 'small-enterprise' | 'agriculture' | 'migrant-household' | 'rural-development' | 'career' | 'education'

export type MediaItem = {
  src: string
  alt: Bilingual
  caption?: Bilingual
  kind?: 'image' | 'illustration'
  hoverSrc?: string
}

export type SectionButtonConfig = {
  visible: boolean
  mode: 'primary' | 'secondary' | 'both'
  label: Bilingual
  secondaryLabel?: Bilingual
  href: string
  secondaryHref?: string
  action?: 'route' | 'external' | 'anchor'
  secondaryAction?: 'route' | 'external' | 'anchor'
  primaryVariant?: 'primary' | 'accent' | 'ghost' | 'outline' | 'outline-light'
  secondaryVariant?: 'primary' | 'accent' | 'ghost' | 'outline' | 'outline-light'
}
export type Section =
  | { type: 'richText'; eyebrow?: Bilingual; heading?: Bilingual; body: Bilingual[]; image?: MediaItem; reverse?: boolean; dataSource?: 'manual' | 'portfolio-about' }
  | { type: 'stats'; eyebrow?: Bilingual; heading?: Bilingual; introBody?: Bilingual; illustrationYear?: string; items: { value: string; label: Bilingual; note?: Bilingual; icon?: IconName | 'home'; illustration?: IllustrationName; image?: MediaItem }[] }
  | { type: 'cards'; eyebrow?: Bilingual; heading?: Bilingual; variant?: 'default' | 'impact'; dataSource?: 'manual' | 'published-feed'; items: { title: Bilingual; body?: Bilingual; titleTypography?: CmsTypography; bodyTypography?: CmsTypography; icon?: IconName | 'sprout' | 'store'; image?: MediaItem; illustration?: IllustrationName; href?: string; tag?: Bilingual; chips?: Bilingual[] }[]; columns?: 2 | 3 | 4 }
  | { type: 'gallery'; heading?: Bilingual; items: MediaItem[]; columns?: 2 | 3 | 4 }
  | { type: 'timeline'; heading?: Bilingual; variant?: 'list' | 'journey'; items: { year: string; title: Bilingual; body: Bilingual; details?: Bilingual[] }[] }
  | { type: 'diagram'; heading?: Bilingual; body?: Bilingual; variant: 'sdg' | 'impact' | 'governance' }
  | { type: 'table'; heading?: Bilingual; headers: Bilingual[]; rows: Bilingual[][] }
  | { type: 'video'; heading?: Bilingual; body?: Bilingual; poster: string; embedUrl?: string; sourceUrl?: string }
  | { type: 'cta'; heading: Bilingual; body: Bilingual; primary: { label: Bilingual; href: string }; secondary?: { label: Bilingual; href: string } }
  | { type: 'noticeList'; heading?: Bilingual; autoplay?: boolean; items: { date: string; title: Bilingual; body?: Bilingual; href?: string }[] }
  | { type: 'contact'; heading?: Bilingual; address: Bilingual; phones: string[]; emails: string[]; mapLabel?: Bilingual; locations?: { name: Bilingual; address: Bilingual; mapQuery: string; phone?: string; email?: string; kind?: 'site' | 'branch' | 'footprint' }[] }
  | { type: 'donation'; heading?: Bilingual; body?: Bilingual }
  | { type: 'carousel'; eyebrow?: Bilingual; heading?: Bilingual; body?: Bilingual; presentation?: 'collection' | 'scroller'; collectionKind?: 'projects' | 'news' | 'success-stories'; dataSource?: 'manual' | 'published-news' | 'published-success-stories'; maxItems?: number; items: { title: Bilingual; body?: Bilingual; titleTypography?: CmsTypography; bodyTypography?: CmsTypography; image?: MediaItem; href?: string; tag?: Bilingual }[] }
  | { type: 'contentFeed'; heading?: Bilingual; components: ContentComponent[]; items: FeedItem[]; columns?: 2 | 3 | 4 }
  | { type: 'reports'; eyebrow?: Bilingual; heading?: Bilingual; body?: Bilingual; items: { title: Bilingual; description?: Bilingual; file?: string; publishedAt?: string; category?: Bilingual }[] }


export type HeroStat = { id: string; icon: 'heart' | 'users' | 'building' | 'location'; value: Bilingual; label: Bilingual }
export type HeroSlide = { id: string; image: string; title: Bilingual; description: Bilingual; href: string; alt?: Bilingual }
export type HeroData = { eyebrow: Bilingual; headingLineOne: Bilingual; headingLineTwo: Bilingual; description: Bilingual; primaryAction: { label: Bilingual; href: string }; secondaryAction: { label: Bilingual; href: string }; slides: HeroSlide[]; stats: HeroStat[]; autoplay?: boolean; autoplayInterval?: number; videoHref?: string; copyVisible?: boolean; copyRemoved?: boolean }

export type LandingComponentKey =
  | 'hero'
  | 'growth'
  | 'missionVisionValues'
  | 'locations'
  | 'impactCards'
  | 'developmentAreas'
  | 'news'
  | 'successStories'
  | 'stories' // @deprecated legacy identity normalized to news
  | 'newsFeed' // @deprecated legacy identity normalized to news
  | 'donate'
export type ContentCollectionConfig = {
  enabled: boolean
  component: ContentComponent
  maxItems: number
  layout: 'grid' | 'carousel' | 'masonry' | 'list'
  /** Mobile-only arrangement; auto retains the site's responsive defaults. */
  mobileLayout?: 'auto' | 'grid' | 'carousel' | 'list'
  /** Number of columns used when the mobile arrangement is grid. */
  mobileColumns?: 1 | 2
  columns: 2 | 3 | 4
  gap: number
  viewportItems: number
  /** Explicit CMS record IDs included in this section. An empty array means intentionally empty. */
  selectedRecordIds?: number[]
  /** Visitor-facing controls for database content feeds. Omitted flags inherit visible defaults. */
  showSearch?: boolean
  showCategoryFilter?: boolean
  showYearFilter?: boolean
}
export type CmsTypography = { fontFamily?: 'inherit' | 'system' | 'arial' | 'georgia' | 'times' | 'inter' | 'roboto' | 'noto-sans-bengali'; fontWeight?: 300 | 400 | 500 | 600 | 700 | 800 | 900; fontSize?: number; color?: string; letterSpacing?: number; lineHeight?: number; dark?: Omit<CmsTypography, 'dark'> }
export type PageSection = Section & { visible?: boolean; dataSource?: 'manual' | 'published-feed' | 'published-news' | 'published-success-stories' | 'portfolio-about'; buttonConfig?: SectionButtonConfig; homeComponent?: LandingComponentKey; sectionId?: string; contentCollection?: ContentCollectionConfig; typography?: CmsTypography; eyebrowTypography?: CmsTypography; headingTypography?: CmsTypography; bodyTypography?: CmsTypography; mobileLayout?: 'auto' | 'grid' | 'carousel' | 'list'; mobileColumns?: 1 | 2 }

export type PageData = {
  slug: string
  /** Present on generated CMS detail pages so special workflows (e.g. job application) can render safely. */
  contentComponent?: ContentComponent
  contentSlug?: string
  /** True only when the content image was explicitly selected via the CMS media field. */
  cmsMediaManaged?: boolean
  /** Structured application metadata rendered on CMS job detail pages. */
  jobDetails?: { location?: Bilingual; employmentType?: string; vacancies?: string; salary?: string; deadline?: string; postedAt?: string; attachmentUrl?: string }
  layout?: 'standard' | 'wide' | 'narrow' | 'editorial'
  /** CMS-controlled vertical spacing around routed page content below the hero. */
  contentPadding?: 'none' | 'compact' | 'normal' | 'spacious'
  /** CMS-owned component composition for specialised but reusable page templates. */
  pageView?: 'default' | 'staff-directory' | 'resource-library'
  /** CMS-owned presentation profile for published content cards. */
  cardStyle?: 'default' | 'social' | 'enterprise'
  /** Render the separately managed contact/branch map after the page sections. */
  showContactMap?: boolean
  title: Bilingual
  subtitle?: Bilingual
  heroImage?: string
  heroTone?: 'green' | 'light' | 'orange'
  sections: PageSection[]
  metaDescription?: Bilingual
  /** Search engine visibility controls managed by Page Builder. */
  noIndex?: boolean
  noFollow?: boolean
  status?: 'draft' | 'published' | 'archived'
  sortOrder?: number
  typography?: CmsTypography
}

export type NavItem = { label: Bilingual; href: string; featured?: boolean; menuType?: 'page' | 'external' | 'folder'; renderedComponents?: Section['type'][]; typography?: CmsTypography; children?: NavItem[] }
export type NavGroup = { label: Bilingual; items: NavItem[] }

export type ColorMode = 'light' | 'dark'
export type ContentCategory = 'project' | 'news' | 'notice' | 'career' | 'enterprise'
export type ContentEntry = {
  slug: string
  title: Bilingual
  excerpt: Bilingual
  date?: string
  category: ContentCategory
  image: MediaItem
  body: Bilingual[]
  tags?: Bilingual[]
  related?: string[]
  href?: string
  gallery?: MediaItem[]
  video?: { embedUrl: string; sourceUrl?: string }
}
export type ThemeDefinition = {
  label: Bilingual
  primary: string
  secondary: string
  accent: string
  background: string
  surface: string
  surfaceAlt: string
  surfaceRaised: string
  border: string
  ink: string
  muted: string
  headerBg: string
  headerInk: string
  footerBg: string
  footerInk: string
  success: string
  warning: string
  danger: string
  focus: string
  darkBackground: string
  darkSurface: string
  darkSurfaceAlt: string
  darkSurfaceRaised: string
  darkBorder: string
  darkInk: string
  darkMuted: string
  darkHeaderBg: string
  darkHeaderInk: string
  darkFooterBg: string
  darkFooterInk: string
  typography: { body: string; display: string; tracking: string; radius: string; baseSize?: number; bodyWeight?: number; headingWeight?: number; headingScale?: number; lineHeight?: number; letterSpacing?: number; navFontSize?: number; navFontWeight?: number; bodyScale?: number; h1Scale?: number; h2Scale?: number; h3Scale?: number; leadScale?: number; eyebrowScale?: number; buttonScale?: number; buttonWeight?: number; breadcrumbScale?: number; cardTitleScale?: number; cardBodyScale?: number; metaScale?: number; labelScale?: number; brandScale?: number; footerHeadingScale?: number; footerLinkScale?: number; bodyColor?: string; headingColor?: string; navColor?: string; scopes?: { header?: Record<string, string | number>; content?: Record<string, string | number>; footer?: Record<string, string | number>; cms?: Record<string, string | number> } }
}
export type UIContent = { en: Record<string,string>; bn: Record<string,string> }
export type ContactInfo = { email: string; primaryPhone: string; phones: string[]; address: Bilingual; maps: { headOffice: string }; socials: { linkedin: string }; footprint: { name: Bilingual; address: Bilingual; mapQuery: string; kind?: 'site' | 'branch' | 'footprint' }[] }

export type SDGStep = { n: string; en: string; bn: string; enText: string; bnText: string; Icon: LucideIcon }


export type ThemeName = string
export type SiteContextValue = { lang:Lang; setLang:(v:Lang)=>void; theme:ThemeName; setTheme:(v:ThemeName)=>void; shape:ShapeName; setShape:(v:ShapeName)=>void; mode:ColorMode; setMode:(v:ColorMode)=>void }

export type PaymentMethod = 'cards' | 'bkash' | 'nagad' | 'rocket' | 'internet'

export type PaymentInfo = {
  id: PaymentMethod
  icon: ComponentType<{ size?: number }>
  en: string
  bn: string
  noteEn: string
  noteBn: string
}

export type ContentCardItem = {
  title:Bilingual
  body?:Bilingual
  icon?:IconName
  image?:MediaItem
  illustration?:IllustrationName
  href?:string
  tag?:Bilingual
}