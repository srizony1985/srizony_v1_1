import { NextResponse } from 'next/server'
import { readCmsSettingValueInfo } from '@/lib/cms/settings-store'
import { DEFAULT_WEBSITE_ESSENTIALS, normalizeWebsiteEssentials } from '@/lib/websiteEssentials'
import { BRANCHES } from '@/lib/cms/fallback-gateway'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
const PUBLIC_CACHE = 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400'

export async function GET() {
  try {
    const bootstrapDefaults = { ...DEFAULT_WEBSITE_ESSENTIALS, locations: BRANCHES }
    const result = await readCmsSettingValueInfo('cms-document:website-essentials.json')
    const normalized = normalizeWebsiteEssentials(result.value ?? bootstrapDefaults)
    const value = { ...normalized, locations: normalized.locations.length ? normalized.locations : BRANCHES, staff: normalized.staff.filter((person) => person.published) }
    return NextResponse.json(value, { headers: {
      'Cache-Control': PUBLIC_CACHE,
      'X-Website-Essentials-Configured': result.value !== null ? 'true' : 'false',
      'X-Srizony-Data-Source': result.source,
      ...(result.snapshotAt ? { 'X-Snapshot-Updated-At': result.snapshotAt, Warning: '110 - \"Response is stale\"' } : {}),
    } })
  } catch (error) {
    console.error('Website essentials unavailable; using safe defaults.', error instanceof Error ? error.message : error)
    const fallback = normalizeWebsiteEssentials({ ...DEFAULT_WEBSITE_ESSENTIALS, locations: BRANCHES })
    return NextResponse.json({ ...fallback, staff: fallback.staff.filter((person) => person.published) }, { headers: { 'Cache-Control': PUBLIC_CACHE, 'X-Website-Essentials-Configured': 'false' } })
  }
}
