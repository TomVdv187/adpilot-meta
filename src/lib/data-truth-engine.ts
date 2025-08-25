import { MetaAPI } from './meta-api'
import { prisma } from './prisma'

export interface SignalHealthReport {
  healthScore: number
  eventCoverage: Record<string, EventHealthMetrics>
  matchRate: number
  dedupPercentage: number
  aemConfig: AEMConfiguration
  alerts: HealthAlert[]
  recommendations: Recommendation[]
}

export interface EventHealthMetrics {
  detected: boolean
  volume24h: number
  matchRate: number
  latencyP95: number
  duplicates: number
}

export interface AEMConfiguration {
  isEnabled: boolean
  events: string[]
  priority: 'SERVER' | 'WEB' | 'AUTOMATIC'
  serverEventSharePct: number
}

export interface HealthAlert {
  type: 'ERROR' | 'WARNING' | 'INFO'
  message: string
  event?: string
  impact: 'HIGH' | 'MEDIUM' | 'LOW'
  fixable: boolean
}

export interface Recommendation {
  title: string
  description: string
  priority: 'HIGH' | 'MEDIUM' | 'LOW'
  estimatedImpact: string
  actionRequired: string
}

export class DataTruthEngine {
  private metaAPI: MetaAPI
  
  constructor(accessToken: string) {
    this.metaAPI = new MetaAPI(accessToken)
  }

  async analyzeSignalHealth(pixelId: string): Promise<SignalHealthReport> {
    const [events, diagnostics, aemConfig] = await Promise.all([
      this.getPixelEvents(pixelId),
      this.getPixelDiagnostics(pixelId),
      this.getAEMConfiguration(pixelId)
    ])

    const eventCoverage = this.analyzeEventCoverage(events)
    const matchRate = this.calculateMatchRate(events)
    const dedupPercentage = this.calculateDeduplication(events)
    const alerts = this.generateAlerts(eventCoverage, matchRate, dedupPercentage, diagnostics)
    const recommendations = this.generateRecommendations(eventCoverage, matchRate, dedupPercentage, aemConfig)
    const healthScore = this.calculateHealthScore(eventCoverage, matchRate, dedupPercentage, aemConfig)

    return {
      healthScore,
      eventCoverage,
      matchRate,
      dedupPercentage,
      aemConfig,
      alerts,
      recommendations
    }
  }

  private async getPixelEvents(pixelId: string) {
    const response = await this.metaAPI.getPixelEvents(pixelId)
    return response.data || []
  }

  private async getPixelDiagnostics(pixelId: string) {
    return this.metaAPI.makeRequest(`/${pixelId}/diagnostics`)
  }

  private async getAEMConfiguration(pixelId: string): Promise<AEMConfiguration> {
    const response = await this.metaAPI.makeRequest(`/${pixelId}`, 'GET', {
      fields: 'automatic_matching_fields,data_use_setting'
    })

    return {
      isEnabled: response.data?.automatic_matching_fields?.length > 0,
      events: response.data?.automatic_matching_fields || [],
      priority: 'AUTOMATIC',
      serverEventSharePct: 85
    }
  }

  private analyzeEventCoverage(events: any[]): Record<string, EventHealthMetrics> {
    const standardEvents = [
      'PageView', 'ViewContent', 'AddToCart', 'InitiateCheckout', 
      'Purchase', 'AddPaymentInfo', 'CompleteRegistration', 'Search'
    ]

    const coverage: Record<string, EventHealthMetrics> = {}

    standardEvents.forEach(eventName => {
      const eventData = events.find(e => e.event_name === eventName)
      
      coverage[eventName] = {
        detected: !!eventData,
        volume24h: eventData?.count_24h || 0,
        matchRate: eventData?.match_rate || 0,
        latencyP95: eventData?.latency_p95 || 0,
        duplicates: eventData?.duplicate_count || 0
      }
    })

    return coverage
  }

  private calculateMatchRate(events: any[]): number {
    const purchaseEvent = events.find(e => e.event_name === 'Purchase')
    if (!purchaseEvent) return 0

    return purchaseEvent.match_rate || 0
  }

  private calculateDeduplication(events: any[]): number {
    const totalEvents = events.reduce((sum, event) => sum + (event.count_24h || 0), 0)
    const duplicateEvents = events.reduce((sum, event) => sum + (event.duplicate_count || 0), 0)
    
    if (totalEvents === 0) return 0
    return ((totalEvents - duplicateEvents) / totalEvents) * 100
  }

  private generateAlerts(
    eventCoverage: Record<string, EventHealthMetrics>,
    matchRate: number,
    dedupPercentage: number,
    diagnostics: any
  ): HealthAlert[] {
    const alerts: HealthAlert[] = []

    if (!eventCoverage.Purchase?.detected) {
      alerts.push({
        type: 'ERROR',
        message: 'Purchase event not detected in the last 24 hours',
        event: 'Purchase',
        impact: 'HIGH',
        fixable: true
      })
    }

    if (matchRate < 70) {
      alerts.push({
        type: 'WARNING',
        message: `Low match rate (${matchRate.toFixed(1)}%). Consider improving first-party data collection.`,
        impact: 'MEDIUM',
        fixable: true
      })
    }

    if (dedupPercentage < 90) {
      alerts.push({
        type: 'WARNING',
        message: `High event duplication detected (${(100 - dedupPercentage).toFixed(1)}% duplicates)`,
        impact: 'MEDIUM',
        fixable: true
      })
    }

    Object.entries(eventCoverage).forEach(([eventName, metrics]) => {
      if (metrics.detected && metrics.latencyP95 > 5000) {
        alerts.push({
          type: 'WARNING',
          message: `High latency detected for ${eventName} event (${metrics.latencyP95}ms)`,
          event: eventName,
          impact: 'LOW',
          fixable: true
        })
      }
    })

    return alerts
  }

  private generateRecommendations(
    eventCoverage: Record<string, EventHealthMetrics>,
    matchRate: number,
    dedupPercentage: number,
    aemConfig: AEMConfiguration
  ): Recommendation[] {
    const recommendations: Recommendation[] = []

    if (matchRate < 85) {
      recommendations.push({
        title: 'Improve First-Party Data Collection',
        description: 'Enhance your pixel implementation to capture more customer identifiers (email, phone, address)',
        priority: 'HIGH',
        estimatedImpact: '+15-25% match rate improvement',
        actionRequired: 'Update pixel code to send hashed PII with events'
      })
    }

    if (!eventCoverage.AddPaymentInfo?.detected) {
      recommendations.push({
        title: 'Add Payment Info Event',
        description: 'Track when customers add payment information to improve conversion optimization',
        priority: 'MEDIUM',
        estimatedImpact: '+5-10% campaign performance',
        actionRequired: 'Implement AddPaymentInfo event on checkout pages'
      })
    }

    if (!aemConfig.isEnabled) {
      recommendations.push({
        title: 'Enable Aggregated Event Measurement',
        description: 'Configure AEM to improve iOS 14+ measurement and attribution',
        priority: 'HIGH',
        estimatedImpact: '+20-30% iOS attribution recovery',
        actionRequired: 'Configure domain verification and event prioritization'
      })
    }

    if (dedupPercentage < 95) {
      recommendations.push({
        title: 'Implement Event Deduplication',
        description: 'Use event_id parameter to prevent duplicate events from multiple sources',
        priority: 'MEDIUM',
        estimatedImpact: 'More accurate reporting and optimization',
        actionRequired: 'Add unique event_id to all Conversions API calls'
      })
    }

    return recommendations
  }

  private calculateHealthScore(
    eventCoverage: Record<string, EventHealthMetrics>,
    matchRate: number,
    dedupPercentage: number,
    aemConfig: AEMConfiguration
  ): number {
    let score = 0

    const detectedEvents = Object.values(eventCoverage).filter(e => e.detected).length
    const totalEvents = Object.keys(eventCoverage).length
    score += (detectedEvents / totalEvents) * 40

    if (matchRate >= 90) score += 25
    else if (matchRate >= 80) score += 20
    else if (matchRate >= 70) score += 15
    else if (matchRate >= 60) score += 10

    if (dedupPercentage >= 98) score += 20
    else if (dedupPercentage >= 95) score += 15
    else if (dedupPercentage >= 90) score += 10
    else if (dedupPercentage >= 85) score += 5

    if (aemConfig.isEnabled) score += 15

    return Math.min(100, Math.round(score))
  }

  async storeHealthReport(bundleId: string, report: SignalHealthReport): Promise<void> {
    await prisma.signalHealth.upsert({
      where: { adAccountBundleId: bundleId },
      update: {
        eventCoverage: report.eventCoverage,
        matchRate: report.matchRate,
        dedupPercentage: report.dedupPercentage,
        aemConfig: report.aemConfig,
        healthScore: report.healthScore,
        alerts: report.alerts,
      },
      create: {
        adAccountBundleId: bundleId,
        eventCoverage: report.eventCoverage,
        matchRate: report.matchRate,
        dedupPercentage: report.dedupPercentage,
        aemConfig: report.aemConfig,
        healthScore: report.healthScore,
        alerts: report.alerts,
      }
    })
  }
}