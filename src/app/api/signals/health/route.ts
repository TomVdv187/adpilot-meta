import { NextRequest, NextResponse } from 'next/server'
import { DataTruthEngine } from '@/lib/data-truth-engine'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const { bundleId, accessToken } = await request.json()

    if (!bundleId || !accessToken) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const bundle = await prisma.adAccountBundle.findUnique({
      where: { id: bundleId }
    })

    if (!bundle || !bundle.pixelId) {
      return NextResponse.json({ error: 'Bundle or Pixel not found' }, { status: 404 })
    }

    const dataEngine = new DataTruthEngine(accessToken)
    const healthReport = await dataEngine.analyzeSignalHealth(bundle.pixelId)
    
    await dataEngine.storeHealthReport(bundleId, healthReport)

    return NextResponse.json({ 
      success: true, 
      healthReport 
    })
  } catch (error) {
    console.error('Signal health check error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const bundleId = request.nextUrl.searchParams.get('bundleId')
    
    if (!bundleId) {
      return NextResponse.json({ error: 'Bundle ID required' }, { status: 400 })
    }

    const signalHealth = await prisma.signalHealth.findUnique({
      where: { adAccountBundleId: bundleId },
      include: {
        adAccountBundle: {
          include: {
            store: true
          }
        }
      }
    })

    if (!signalHealth) {
      return NextResponse.json({ error: 'Signal health data not found' }, { status: 404 })
    }

    return NextResponse.json({ 
      success: true, 
      signalHealth 
    })
  } catch (error) {
    console.error('Get signal health error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}