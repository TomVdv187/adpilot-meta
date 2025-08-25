import { MetaAPI } from './meta-api'
import { CampaignPackageData } from '@/types'

export interface CampaignTemplate {
  id: string
  name: string
  type: 'ASC' | 'RETARGETING' | 'CATALOG'
  description: string
  settings: CampaignSettings
}

export interface CampaignSettings {
  objective: string
  optimizationGoal: string
  bidStrategy: string
  placements: string[]
  exclusions: AudienceExclusion[]
  creativeSpecs: CreativeSpecs
  budgetSettings: BudgetSettings
}

export interface AudienceExclusion {
  type: 'CUSTOM_AUDIENCE' | 'LOOKALIKE' | 'BEHAVIOR'
  name: string
  retention_days?: number
  conditions?: any
}

export interface CreativeSpecs {
  formats: string[]
  aspectRatios: string[]
  dynamicFormats: boolean
  carouselCards: number
}

export interface BudgetSettings {
  budgetType: 'DAILY' | 'LIFETIME'
  bidCap?: number
  costCap?: number
  spendCap?: number
}

export class CampaignTemplateEngine {
  private metaAPI: MetaAPI
  
  constructor(accessToken: string) {
    this.metaAPI = new MetaAPI(accessToken)
  }

  getTemplates(): CampaignTemplate[] {
    return [
      {
        id: 'asc-prospecting',
        name: 'Advantage+ Sales - Prospecting',
        type: 'ASC',
        description: 'AI-powered prospecting campaign for new customer acquisition',
        settings: {
          objective: 'OUTCOME_SALES',
          optimizationGoal: 'OFFSITE_CONVERSIONS',
          bidStrategy: 'LOWEST_COST_WITHOUT_CAP',
          placements: ['facebook_feeds', 'instagram_feeds', 'facebook_stories', 'instagram_stories', 'facebook_reels', 'instagram_reels'],
          exclusions: [
            {
              type: 'CUSTOM_AUDIENCE',
              name: 'Past Purchasers',
              retention_days: 180
            },
            {
              type: 'CUSTOM_AUDIENCE', 
              name: 'Ad Engagers',
              retention_days: 365
            }
          ],
          creativeSpecs: {
            formats: ['SINGLE_IMAGE', 'SINGLE_VIDEO', 'CAROUSEL'],
            aspectRatios: ['1:1', '4:5', '9:16'],
            dynamicFormats: true,
            carouselCards: 10
          },
          budgetSettings: {
            budgetType: 'DAILY'
          }
        }
      },
      {
        id: 'retargeting-warm',
        name: 'Warm Retargeting',
        type: 'RETARGETING',
        description: 'Re-engage website visitors and cart abandoners',
        settings: {
          objective: 'OUTCOME_SALES',
          optimizationGoal: 'OFFSITE_CONVERSIONS',
          bidStrategy: 'LOWEST_COST_WITHOUT_CAP',
          placements: ['facebook_feeds', 'instagram_feeds', 'audience_network_native', 'messenger_inbox'],
          exclusions: [
            {
              type: 'CUSTOM_AUDIENCE',
              name: 'Recent Purchasers',
              retention_days: 30
            }
          ],
          creativeSpecs: {
            formats: ['SINGLE_IMAGE', 'SINGLE_VIDEO', 'CAROUSEL', 'COLLECTION'],
            aspectRatios: ['1:1', '4:5'],
            dynamicFormats: true,
            carouselCards: 8
          },
          budgetSettings: {
            budgetType: 'DAILY'
          }
        }
      },
      {
        id: 'catalog-dpa',
        name: 'Dynamic Product Ads',
        type: 'CATALOG',
        description: 'Automated catalog-based product promotion',
        settings: {
          objective: 'OUTCOME_SALES',
          optimizationGoal: 'OFFSITE_CONVERSIONS', 
          bidStrategy: 'LOWEST_COST_WITHOUT_CAP',
          placements: ['facebook_feeds', 'instagram_feeds', 'facebook_marketplace', 'instagram_shop'],
          exclusions: [],
          creativeSpecs: {
            formats: ['DYNAMIC_PRODUCT_AD'],
            aspectRatios: ['1:1', '4:5'],
            dynamicFormats: true,
            carouselCards: 10
          },
          budgetSettings: {
            budgetType: 'DAILY'
          }
        }
      }
    ]
  }

  async createCampaignFromTemplate(
    adAccountId: string,
    templateId: string,
    customSettings: Partial<CampaignPackageData>,
    catalogId?: string
  ): Promise<any> {
    const template = this.getTemplates().find(t => t.id === templateId)
    if (!template) {
      throw new Error('Template not found')
    }

    const campaignData = this.buildCampaignData(template, customSettings, adAccountId)
    const adSetData = this.buildAdSetData(template, customSettings, adAccountId, catalogId)
    
    const campaign = await this.metaAPI.createCampaign(adAccountId, campaignData)
    if (!campaign.success) {
      throw new Error(`Failed to create campaign: ${campaign.error}`)
    }

    const adSet = await this.metaAPI.createAdSet(adAccountId, {
      ...adSetData,
      campaign_id: campaign.data.id
    })
    
    if (!adSet.success) {
      throw new Error(`Failed to create ad set: ${adSet.error}`)
    }

    return {
      campaign: campaign.data,
      adSet: adSet.data,
      template
    }
  }

  private buildCampaignData(template: CampaignTemplate, customSettings: any, adAccountId: string) {
    return {
      name: customSettings.name || `${template.name} - ${new Date().toLocaleDateString()}`,
      objective: template.settings.objective,
      status: 'PAUSED',
      special_ad_categories: [],
      special_ad_category_country: [],
    }
  }

  private buildAdSetData(template: CampaignTemplate, customSettings: any, adAccountId: string, catalogId?: string) {
    const baseAdSet: any = {
      name: `${customSettings.name || template.name} - Ad Set`,
      optimization_goal: template.settings.optimizationGoal,
      billing_event: 'IMPRESSIONS',
      bid_strategy: template.settings.bidStrategy,
      daily_budget: (customSettings.budgets?.daily || 50) * 100,
      start_time: new Date().toISOString(),
      targeting: this.buildTargeting(template),
      status: 'PAUSED'
    }

    if (template.type === 'ASC') {
      baseAdSet.promoted_object = {
        pixel_id: customSettings.pixelId,
        custom_event_type: 'PURCHASE'
      }
      baseAdSet.attribution_spec = [
        {
          event_type: 'CLICK_THROUGH',
          window_days: 7
        },
        {
          event_type: 'VIEW_THROUGH', 
          window_days: 1
        }
      ]
    }

    if (template.type === 'CATALOG' && catalogId) {
      baseAdSet.promoted_object = {
        pixel_id: customSettings.pixelId,
        product_catalog_id: catalogId,
        custom_event_type: 'PURCHASE'
      }
    }

    return baseAdSet
  }

  private buildTargeting(template: CampaignTemplate) {
    const targeting: any = {
      geo_locations: {
        countries: ['US', 'CA', 'GB', 'AU']
      },
      age_min: 18,
      age_max: 65,
      publisher_platforms: ['facebook', 'instagram'],
      facebook_positions: ['feed', 'story', 'video_feeds'],
      instagram_positions: ['stream', 'story', 'explore', 'reels'],
      device_platforms: ['mobile', 'desktop']
    }

    if (template.type === 'ASC') {
      targeting.advantage_audience = 1
    }

    if (template.settings.exclusions?.length > 0) {
      targeting.exclusions = {
        custom_audiences: template.settings.exclusions
          .filter(exc => exc.type === 'CUSTOM_AUDIENCE')
          .map(exc => ({ name: exc.name }))
      }
    }

    return targeting
  }

  async createCustomAudiences(adAccountId: string, exclusions: AudienceExclusion[]): Promise<any[]> {
    const audiences = []
    
    for (const exclusion of exclusions) {
      if (exclusion.type === 'CUSTOM_AUDIENCE') {
        const audienceData = {
          name: exclusion.name,
          subtype: 'CUSTOM',
          customer_file_source: 'BOTH_USER_AND_PARTNER_PROVIDED',
          retention_days: exclusion.retention_days || 180
        }

        const audience = await this.metaAPI.makeRequest(
          `/act_${adAccountId}/customaudiences`, 
          'POST', 
          audienceData
        )
        
        if (audience.success) {
          audiences.push(audience.data)
        }
      }
    }
    
    return audiences
  }

  getTemplateById(templateId: string): CampaignTemplate | undefined {
    return this.getTemplates().find(t => t.id === templateId)
  }

  validateTemplate(template: CampaignTemplate, adAccountId: string): string[] {
    const errors: string[] = []
    
    if (!template.settings.objective) {
      errors.push('Campaign objective is required')
    }
    
    if (!template.settings.optimizationGoal) {
      errors.push('Optimization goal is required')
    }
    
    if (template.settings.placements?.length === 0) {
      errors.push('At least one placement is required')
    }
    
    return errors
  }
}