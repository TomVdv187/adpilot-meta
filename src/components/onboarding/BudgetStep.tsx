'use client'

import { useState } from 'react'

interface BudgetStepProps {
  onComplete: () => void
}

export default function BudgetStep({ onComplete }: BudgetStepProps) {
  const [budgetSettings, setBudgetSettings] = useState({
    dailyBudget: 50,
    totalBudget: 1500,
    bidStrategy: 'LOWEST_COST_WITHOUT_CAP'
  })

  const [guardrails, setGuardrails] = useState({
    merTarget: 2.0,
    merMin: 1.5,
    merMax: 3.0,
    maxCPA: 25,
    minDailyBudget: 25,
    maxDailyBudget: 200
  })

  const [autopilotSettings, setAutopilotSettings] = useState({
    enabled: true,
    budgetAdjustmentPercent: 20,
    cooldownPeriod: 3,
    pauseOnLowInventory: true,
    dayParting: false
  })

  const [campaignTypes, setCampaignTypes] = useState({
    asc: { enabled: true, budget: 35, allocation: 70 },
    retargeting: { enabled: true, budget: 15, allocation: 30 }
  })

  const bidStrategies = [
    { value: 'LOWEST_COST_WITHOUT_CAP', label: 'Lowest Cost', description: 'Get the most results for your budget' },
    { value: 'COST_CAP', label: 'Cost Cap', description: 'Control your cost per result' },
    { value: 'BID_CAP', label: 'Bid Cap', description: 'Control your bid amount' }
  ]

  const updateCampaignBudget = (type: keyof typeof campaignTypes, budget: number) => {
    const total = budgetSettings.dailyBudget
    const otherType = type === 'asc' ? 'retargeting' : 'asc'
    const remaining = total - budget
    const allocation = (budget / total) * 100

    setCampaignTypes(prev => ({
      ...prev,
      [type]: { ...prev[type], budget, allocation },
      [otherType]: { ...prev[otherType], budget: remaining, allocation: (remaining / total) * 100 }
    }))
  }

  const calculateProjectedResults = () => {
    const cpm = 8
    const ctr = 1.2
    const cvr = 2.5
    const avgOrderValue = 75

    const impressions = Math.floor((budgetSettings.dailyBudget / cpm) * 1000)
    const clicks = Math.floor(impressions * (ctr / 100))
    const conversions = Math.floor(clicks * (cvr / 100))
    const revenue = conversions * avgOrderValue
    const roas = revenue / budgetSettings.dailyBudget

    return { impressions, clicks, conversions, revenue, roas }
  }

  const projectedResults = calculateProjectedResults()

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Budget & Guardrails</h2>
      <p className="text-gray-600 mb-6">
        Set your budget, MER targets, and autopilot rules to maintain profitable scaling.
      </p>

      <div className="space-y-6">
        <div>
          <h3 className="font-medium mb-4">Campaign Budgets</h3>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Total Daily Budget ($)
              </label>
              <input
                type="number"
                value={budgetSettings.dailyBudget}
                onChange={(e) => {
                  const newTotal = Number(e.target.value)
                  setBudgetSettings(prev => ({ ...prev, dailyBudget: newTotal }))
                  
                  const ascBudget = Math.floor(newTotal * (campaignTypes.asc.allocation / 100))
                  const retargetingBudget = newTotal - ascBudget
                  setCampaignTypes(prev => ({
                    asc: { ...prev.asc, budget: ascBudget },
                    retargeting: { ...prev.retargeting, budget: retargetingBudget }
                  }))
                }}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Total Campaign Budget ($)
              </label>
              <input
                type="number"
                value={budgetSettings.totalBudget}
                onChange={(e) => setBudgetSettings(prev => ({ ...prev, totalBudget: Number(e.target.value) }))}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-md">
              <div>
                <div className="font-medium flex items-center">
                  <input
                    type="checkbox"
                    checked={campaignTypes.asc.enabled}
                    onChange={(e) => setCampaignTypes(prev => ({ ...prev, asc: { ...prev.asc, enabled: e.target.checked } }))}
                    className="mr-3 h-4 w-4 text-blue-600"
                  />
                  Advantage+ Sales Campaign
                </div>
                <div className="text-sm text-gray-600 ml-7">Prospecting new customers</div>
              </div>
              <div className="flex items-center space-x-3">
                <input
                  type="number"
                  value={campaignTypes.asc.budget}
                  onChange={(e) => updateCampaignBudget('asc', Number(e.target.value))}
                  className="w-20 border border-gray-300 rounded px-2 py-1 text-sm"
                  min="0"
                  max={budgetSettings.dailyBudget}
                />
                <span className="text-sm text-gray-500">
                  ({campaignTypes.asc.allocation.toFixed(0)}%)
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-green-50 rounded-md">
              <div>
                <div className="font-medium flex items-center">
                  <input
                    type="checkbox"
                    checked={campaignTypes.retargeting.enabled}
                    onChange={(e) => setCampaignTypes(prev => ({ ...prev, retargeting: { ...prev.retargeting, enabled: e.target.checked } }))}
                    className="mr-3 h-4 w-4 text-blue-600"
                  />
                  Retargeting Campaign
                </div>
                <div className="text-sm text-gray-600 ml-7">Re-engaging past visitors</div>
              </div>
              <div className="flex items-center space-x-3">
                <input
                  type="number"
                  value={campaignTypes.retargeting.budget}
                  onChange={(e) => updateCampaignBudget('retargeting', Number(e.target.value))}
                  className="w-20 border border-gray-300 rounded px-2 py-1 text-sm"
                  min="0"
                  max={budgetSettings.dailyBudget}
                />
                <span className="text-sm text-gray-500">
                  ({campaignTypes.retargeting.allocation.toFixed(0)}%)
                </span>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-medium mb-4">MER Guardrails</h3>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Target MER
              </label>
              <input
                type="number"
                step="0.1"
                value={guardrails.merTarget}
                onChange={(e) => setGuardrails(prev => ({ ...prev, merTarget: Number(e.target.value) }))}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Minimum MER
              </label>
              <input
                type="number"
                step="0.1"
                value={guardrails.merMin}
                onChange={(e) => setGuardrails(prev => ({ ...prev, merMin: Number(e.target.value) }))}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Maximum MER
              </label>
              <input
                type="number"
                step="0.1"
                value={guardrails.merMax}
                onChange={(e) => setGuardrails(prev => ({ ...prev, merMax: Number(e.target.value) }))}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-medium mb-4">Autopilot Settings</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-md">
              <div>
                <div className="font-medium">Enable Autopilot Budget</div>
                <div className="text-sm text-gray-500">Automatically adjust budgets based on MER performance</div>
              </div>
              <input
                type="checkbox"
                checked={autopilotSettings.enabled}
                onChange={(e) => setAutopilotSettings(prev => ({ ...prev, enabled: e.target.checked }))}
                className="h-4 w-4 text-blue-600"
              />
            </div>

            {autopilotSettings.enabled && (
              <div className="ml-4 space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Budget Adjustment (%)
                    </label>
                    <input
                      type="number"
                      value={autopilotSettings.budgetAdjustmentPercent}
                      onChange={(e) => setAutopilotSettings(prev => ({ ...prev, budgetAdjustmentPercent: Number(e.target.value) }))}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      min="5" max="50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Cooldown Period (days)
                    </label>
                    <input
                      type="number"
                      value={autopilotSettings.cooldownPeriod}
                      onChange={(e) => setAutopilotSettings(prev => ({ ...prev, cooldownPeriod: Number(e.target.value) }))}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      min="1" max="7"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                  <span className="text-sm font-medium">Pause ads when inventory is low</span>
                  <input
                    type="checkbox"
                    checked={autopilotSettings.pauseOnLowInventory}
                    onChange={(e) => setAutopilotSettings(prev => ({ ...prev, pauseOnLowInventory: e.target.checked }))}
                    className="h-4 w-4 text-blue-600"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
          <h4 className="font-medium text-blue-900 mb-3">Projected Performance</h4>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
            <div>
              <div className="font-medium text-blue-800">Impressions</div>
              <div className="text-blue-600">{projectedResults.impressions.toLocaleString()}</div>
            </div>
            <div>
              <div className="font-medium text-blue-800">Clicks</div>
              <div className="text-blue-600">{projectedResults.clicks.toLocaleString()}</div>
            </div>
            <div>
              <div className="font-medium text-blue-800">Conversions</div>
              <div className="text-blue-600">{projectedResults.conversions}</div>
            </div>
            <div>
              <div className="font-medium text-blue-800">Revenue</div>
              <div className="text-blue-600">${projectedResults.revenue.toLocaleString()}</div>
            </div>
            <div>
              <div className="font-medium text-blue-800">ROAS</div>
              <div className="text-blue-600">{projectedResults.roas.toFixed(1)}x</div>
            </div>
          </div>
          <div className="text-xs text-blue-700 mt-2">
            *Projections based on industry averages and your settings
          </div>
        </div>

        <button
          onClick={onComplete}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md font-medium hover:bg-blue-700"
        >
          Complete Budget Setup
        </button>
      </div>
    </div>
  )
}