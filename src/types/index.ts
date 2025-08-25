export interface Store {
  id: string
  shopDomain: string
  accessToken: string
  currency: string
  locale: string
  vertical?: string
  catalogLink?: string
}

export interface AdAccountBundle {
  id: string
  businessId: string
  adAccountId: string
  pixelId?: string
  capiToken?: string
  catalogId?: string
  pageId?: string
  instagramId?: string
  isActive: boolean
  storeId: string
}

export interface SignalHealthData {
  eventCoverage: Record<string, any>
  matchRate: number
  dedupPercentage: number
  aemConfig: Record<string, any>
  healthScore: number
  alerts: any[]
}

export interface CampaignPackageData {
  type: 'ASC' | 'RETARGETING' | 'CATALOG'
  name: string
  status: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'ARCHIVED'
  budgets: Record<string, any>
  assets: any[]
  policies: any[]
}

export interface GuardrailsData {
  merBandLower: number
  merBandUpper: number
  minDailyBudget: number
  maxDailyBudget: number
  schedules: any[]
  inventoryRules: any[]
}

export interface OnboardingStep {
  id: string
  title: string
  description: string
  isCompleted: boolean
  isActive: boolean
  component: string
}

export interface MetaApiResponse {
  success: boolean
  data?: any
  error?: string
}