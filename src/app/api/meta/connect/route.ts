import { NextRequest, NextResponse } from 'next/server'
import { MetaAPI } from '@/lib/meta-api'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const { storeId, accessToken, businessId, adAccountId, pixelId, catalogId, pageId, instagramId } = await request.json()

    if (!storeId || !accessToken || !businessId || !adAccountId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const metaAPI = new MetaAPI(accessToken)

    const businessCheck = await metaAPI.getBusinessAccounts()
    if (!businessCheck.success) {
      return NextResponse.json({ error: 'Invalid Meta access token or permissions' }, { status: 400 })
    }

    const adAccountCheck = await metaAPI.getAdAccount(adAccountId)
    if (!adAccountCheck.success) {
      return NextResponse.json({ error: 'Unable to access ad account' }, { status: 400 })
    }

    const bundle = await prisma.adAccountBundle.upsert({
      where: {
        storeId_adAccountId: {
          storeId,
          adAccountId,
        }
      },
      update: {
        businessId,
        pixelId,
        catalogId,
        pageId,
        instagramId,
        isActive: true,
      },
      create: {
        storeId,
        businessId,
        adAccountId,
        pixelId,
        catalogId,
        pageId,
        instagramId,
        isActive: true,
      }
    })

    if (pixelId) {
      await checkPixelHealth(metaAPI, bundle.id, pixelId)
    }

    return NextResponse.json({ success: true, bundle })
  } catch (error) {
    console.error('Meta connection error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

async function checkPixelHealth(metaAPI: MetaAPI, bundleId: string, pixelId: string) {
  try {
    const events = await metaAPI.getPixelEvents(pixelId)
    
    const healthScore = calculateHealthScore({
      eventCoverage: events.data || {},
      matchRate: 0.85,
      dedupPercentage: 95,
      aemConfig: {}
    })

    await prisma.signalHealth.upsert({
      where: {
        adAccountBundleId: bundleId,
      },
      update: {
        eventCoverage: events.data || {},
        matchRate: 0.85,
        dedupPercentage: 95,
        aemConfig: {},
        healthScore,
        alerts: [],
      },
      create: {
        adAccountBundleId: bundleId,
        eventCoverage: events.data || {},
        matchRate: 0.85,
        dedupPercentage: 95,
        aemConfig: {},
        healthScore,
        alerts: [],
      }
    })
  } catch (error) {
    console.error('Pixel health check error:', error)
  }
}

function calculateHealthScore(data: any): number {
  let score = 0
  
  if (data.matchRate >= 0.9) score += 30
  else if (data.matchRate >= 0.8) score += 25
  else if (data.matchRate >= 0.7) score += 15
  
  if (data.dedupPercentage >= 95) score += 30
  else if (data.dedupPercentage >= 90) score += 25
  else if (data.dedupPercentage >= 85) score += 15
  
  score += Math.min(40, Object.keys(data.eventCoverage).length * 5)
  
  return Math.min(100, score)
}