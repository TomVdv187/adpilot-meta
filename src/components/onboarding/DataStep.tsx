'use client'

import { useState, useEffect } from 'react'

interface DataStepProps {
  onComplete: () => void
}

interface HealthMetrics {
  eventCoverage: Record<string, boolean>
  matchRate: number
  dedupPercentage: number
  healthScore: number
  alerts: string[]
}

export default function DataStep({ onComplete }: DataStepProps) {
  const [healthMetrics, setHealthMetrics] = useState<HealthMetrics | null>(null)
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    checkDataHealth()
  }, [])

  const checkDataHealth = async () => {
    setIsChecking(true)
    
    setTimeout(() => {
      setHealthMetrics({
        eventCoverage: {
          'PageView': true,
          'ViewContent': true,
          'AddToCart': true,
          'InitiateCheckout': true,
          'Purchase': true,
          'AddPaymentInfo': false,
          'CompleteRegistration': false,
        },
        matchRate: 87.5,
        dedupPercentage: 96.2,
        healthScore: 92,
        alerts: [
          'AddPaymentInfo event not detected in last 7 days',
          'iOS 14+ signal loss estimated at 23%'
        ]
      })
      setIsChecking(false)
    }, 3000)
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600'
    if (score >= 75) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreBg = (score: number) => {
    if (score >= 90) return 'bg-green-500'
    if (score >= 75) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  if (isChecking) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold mb-2">Analyzing Data Quality</h2>
        <p className="text-gray-600">
          Checking Pixel health, CAPI integration, and event deduplication...
        </p>
      </div>
    )
  }

  if (!healthMetrics) return null

  const canProceed = healthMetrics.healthScore >= 85 && healthMetrics.dedupPercentage >= 95

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Data Truth Engine</h2>
      <p className="text-gray-600 mb-6">
        Your pixel and CAPI integration health check results.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Health Score</span>
            <div className={`w-16 h-16 rounded-full flex items-center justify-center text-white font-bold ${getScoreBg(healthMetrics.healthScore)}`}>
              {healthMetrics.healthScore}
            </div>
          </div>
          <div className={`text-2xl font-bold ${getScoreColor(healthMetrics.healthScore)}`}>
            {healthMetrics.healthScore >= 90 ? 'Excellent' : healthMetrics.healthScore >= 75 ? 'Good' : 'Needs Work'}
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <div className="text-sm font-medium text-gray-700 mb-2">Match Rate</div>
          <div className={`text-2xl font-bold ${getScoreColor(healthMetrics.matchRate)}`}>
            {healthMetrics.matchRate.toFixed(1)}%
          </div>
          <div className="text-sm text-gray-500">Server-side events</div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <div className="text-sm font-medium text-gray-700 mb-2">Deduplication</div>
          <div className={`text-2xl font-bold ${getScoreColor(healthMetrics.dedupPercentage)}`}>
            {healthMetrics.dedupPercentage.toFixed(1)}%
          </div>
          <div className="text-sm text-gray-500">Event accuracy</div>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="font-medium mb-3">Event Coverage</h3>
        <div className="grid grid-cols-2 gap-3">
          {Object.entries(healthMetrics.eventCoverage).map(([event, detected]) => (
            <div key={event} className="flex items-center justify-between p-3 border rounded-md">
              <span className="font-medium">{event}</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                detected 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {detected ? 'Detected' : 'Missing'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {healthMetrics.alerts.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 mb-6">
          <h3 className="font-medium text-yellow-800 mb-2">Alerts & Recommendations</h3>
          <ul className="space-y-1">
            {healthMetrics.alerts.map((alert, index) => (
              <li key={index} className="text-sm text-yellow-700 flex items-start">
                <span className="text-yellow-500 mr-2">⚠</span>
                {alert}
              </li>
            ))}
          </ul>
        </div>
      )}

      {canProceed ? (
        <div className="bg-green-50 border border-green-200 rounded-md p-4 mb-4">
          <div className="flex items-center">
            <span className="text-green-500 mr-2 text-lg">✓</span>
            <span className="font-medium text-green-800">
              Data quality meets requirements. You can proceed to the next step.
            </span>
          </div>
        </div>
      ) : (
        <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
          <div className="flex items-start">
            <span className="text-red-500 mr-2 text-lg">✗</span>
            <div>
              <div className="font-medium text-red-800 mb-1">
                Data quality below threshold
              </div>
              <div className="text-sm text-red-700">
                Health score must be ≥85 and deduplication ≥95% to proceed.
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex space-x-3">
        <button
          onClick={checkDataHealth}
          className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-md font-medium hover:bg-gray-50"
        >
          Re-check Data Quality
        </button>
        <button
          onClick={onComplete}
          disabled={!canProceed}
          className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Continue Setup
        </button>
      </div>
    </div>
  )
}