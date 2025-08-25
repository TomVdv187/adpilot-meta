import axios from 'axios'
import { MetaApiResponse } from '@/types'

export class MetaAPI {
  private baseUrl = 'https://graph.facebook.com/v18.0'
  private accessToken: string

  constructor(accessToken: string) {
    this.accessToken = accessToken
  }

  private async makeRequest(endpoint: string, method = 'GET', data?: any): Promise<MetaApiResponse> {
    try {
      const response = await axios({
        method,
        url: `${this.baseUrl}${endpoint}`,
        data,
        params: {
          access_token: this.accessToken,
          ...data,
        },
      })

      return { success: true, data: response.data }
    } catch (error: any) {
      return { 
        success: false, 
        error: error.response?.data?.error?.message || error.message 
      }
    }
  }

  async getAdAccount(adAccountId: string) {
    return this.makeRequest(`/act_${adAccountId}`)
  }

  async getBusinessAccounts() {
    return this.makeRequest('/me/businesses')
  }

  async getPixels(businessId: string) {
    return this.makeRequest(`/${businessId}/owned_pixels`)
  }

  async getPixelEvents(pixelId: string) {
    return this.makeRequest(`/${pixelId}/events`)
  }

  async getCatalogs(businessId: string) {
    return this.makeRequest(`/${businessId}/owned_product_catalogs`)
  }

  async getPages(businessId: string) {
    return this.makeRequest(`/${businessId}/client_pages`)
  }

  async createCampaign(adAccountId: string, campaignData: any) {
    return this.makeRequest(`/act_${adAccountId}/campaigns`, 'POST', campaignData)
  }

  async createAdSet(adAccountId: string, adSetData: any) {
    return this.makeRequest(`/act_${adAccountId}/adsets`, 'POST', adSetData)
  }

  async createAd(adAccountId: string, adData: any) {
    return this.makeRequest(`/act_${adAccountId}/ads`, 'POST', adData)
  }

  async getInsights(adAccountId: string, fields: string[], params?: any) {
    const fieldsStr = fields.join(',')
    return this.makeRequest(`/act_${adAccountId}/insights`, 'GET', {
      fields: fieldsStr,
      ...params,
    })
  }

  async sendServerEvent(pixelId: string, eventData: any) {
    return this.makeRequest(`/${pixelId}/events`, 'POST', eventData)
  }

  async validatePixelEvents(pixelId: string, events: any[]) {
    return this.makeRequest(`/${pixelId}/events`, 'POST', {
      data: events,
      test_event_code: 'TEST12345',
    })
  }

  async getAudienceInsights(adAccountId: string, audienceData: any) {
    return this.makeRequest(`/act_${adAccountId}/audienceinsights`, 'POST', audienceData)
  }

  async checkAccountHealth(adAccountId: string) {
    return this.makeRequest(`/act_${adAccountId}`, 'GET', {
      fields: 'account_status,disable_reason,funding_source_details'
    })
  }
}