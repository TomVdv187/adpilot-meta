import { NextRequest, NextResponse } from 'next/server'
import { CampaignTemplateEngine } from '@/lib/campaign-templates'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const templateEngine = new CampaignTemplateEngine('')
    const templates = templateEngine.getTemplates()
    
    return NextResponse.json({ 
      success: true, 
      templates 
    })
  } catch (error) {
    console.error('Get templates error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { 
      bundleId, 
      templateId, 
      customSettings, 
      accessToken 
    } = await request.json()

    if (!bundleId || !templateId || !accessToken) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const bundle = await prisma.adAccountBundle.findUnique({
      where: { id: bundleId },
      include: { store: true }
    })

    if (!bundle) {
      return NextResponse.json({ error: 'Ad account bundle not found' }, { status: 404 })
    }

    const templateEngine = new CampaignTemplateEngine(accessToken)
    const template = templateEngine.getTemplateById(templateId)
    
    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 })
    }

    const validationErrors = templateEngine.validateTemplate(template, bundle.adAccountId)
    if (validationErrors.length > 0) {
      return NextResponse.json({ 
        error: 'Template validation failed', 
        details: validationErrors 
      }, { status: 400 })
    }

    const campaignResult = await templateEngine.createCampaignFromTemplate(
      bundle.adAccountId,
      templateId,
      customSettings,
      bundle.catalogId || undefined
    )

    const campaignPackage = await prisma.campaignPackage.create({
      data: {
        type: template.type,
        name: customSettings.name || template.name,
        status: 'DRAFT',
        budgets: customSettings.budgets || {},
        assets: campaignResult.campaign ? [campaignResult.campaign] : [],
        policies: [],
        storeId: bundle.storeId,
        adAccountBundleId: bundleId
      }
    })

    return NextResponse.json({ 
      success: true, 
      campaignPackage,
      metaCampaign: campaignResult.campaign,
      metaAdSet: campaignResult.adSet
    })
  } catch (error: any) {
    console.error('Create campaign from template error:', error)
    return NextResponse.json({ 
      error: error.message || 'Internal server error' 
    }, { status: 500 })
  }
}