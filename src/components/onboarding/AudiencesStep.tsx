'use client'

import { useState } from 'react'

interface AudiencesStepProps {
  onComplete: () => void
}

export default function AudiencesStep({ onComplete }: AudiencesStepProps) {
  const [exclusions, setExclusions] = useState({
    pastBuyers: { enabled: true, days: 180 },
    engagers: { enabled: true, days: 365 },
    cartAbandoners: { enabled: false, days: 30 },
    lowLTV: { enabled: true, threshold: 50 }
  })

  const [targetingSettings, setTargetingSettings] = useState({
    ageMin: 18,
    ageMax: 65,
    genders: ['all'],
    interests: [] as string[],
    behaviors: [] as string[],
    locations: ['US', 'CA', 'UK', 'AU']
  })

  const suggestedInterests = [
    'Online shopping', 'Fashion', 'Beauty products', 'Home & garden',
    'Technology', 'Fitness', 'Travel', 'Food & cooking'
  ]

  const suggestedBehaviors = [
    'Frequent international travelers', 'Premium brand affinity',
    'Mobile device users', 'Online buyers', 'Luxury goods'
  ]

  const toggleArrayItem = (array: string[], item: string, setter: (items: string[]) => void) => {
    if (array.includes(item)) {
      setter(array.filter(i => i !== item))
    } else {
      setter([...array, item])
    }
  }

  const handleComplete = () => {
    onComplete()
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Audience Configuration</h2>
      <p className="text-gray-600 mb-6">
        Configure audience exclusions and targeting to maximize campaign efficiency.
      </p>

      <div className="space-y-6">
        <div>
          <h3 className="font-medium mb-4">Smart Exclusions</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-md">
              <div>
                <div className="font-medium">Past Buyers</div>
                <div className="text-sm text-gray-500">Exclude customers who purchased recently</div>
              </div>
              <div className="flex items-center space-x-3">
                <input
                  type="number"
                  value={exclusions.pastBuyers.days}
                  onChange={(e) => setExclusions(prev => ({
                    ...prev,
                    pastBuyers: { ...prev.pastBuyers, days: Number(e.target.value) }
                  }))}
                  className="w-16 border border-gray-300 rounded px-2 py-1 text-sm"
                  disabled={!exclusions.pastBuyers.enabled}
                />
                <span className="text-sm text-gray-500">days</span>
                <input
                  type="checkbox"
                  checked={exclusions.pastBuyers.enabled}
                  onChange={(e) => setExclusions(prev => ({
                    ...prev,
                    pastBuyers: { ...prev.pastBuyers, enabled: e.target.checked }
                  }))}
                  className="h-4 w-4 text-blue-600"
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-md">
              <div>
                <div className="font-medium">Engagers</div>
                <div className="text-sm text-gray-500">Exclude users who engaged with ads recently</div>
              </div>
              <div className="flex items-center space-x-3">
                <input
                  type="number"
                  value={exclusions.engagers.days}
                  onChange={(e) => setExclusions(prev => ({
                    ...prev,
                    engagers: { ...prev.engagers, days: Number(e.target.value) }
                  }))}
                  className="w-16 border border-gray-300 rounded px-2 py-1 text-sm"
                  disabled={!exclusions.engagers.enabled}
                />
                <span className="text-sm text-gray-500">days</span>
                <input
                  type="checkbox"
                  checked={exclusions.engagers.enabled}
                  onChange={(e) => setExclusions(prev => ({
                    ...prev,
                    engagers: { ...prev.engagers, enabled: e.target.checked }
                  }))}
                  className="h-4 w-4 text-blue-600"
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-md">
              <div>
                <div className="font-medium">Low LTV Customers</div>
                <div className="text-sm text-gray-500">Exclude customers with low lifetime value</div>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-sm text-gray-500">< $</span>
                <input
                  type="number"
                  value={exclusions.lowLTV.threshold}
                  onChange={(e) => setExclusions(prev => ({
                    ...prev,
                    lowLTV: { ...prev.lowLTV, threshold: Number(e.target.value) }
                  }))}
                  className="w-20 border border-gray-300 rounded px-2 py-1 text-sm"
                  disabled={!exclusions.lowLTV.enabled}
                />
                <input
                  type="checkbox"
                  checked={exclusions.lowLTV.enabled}
                  onChange={(e) => setExclusions(prev => ({
                    ...prev,
                    lowLTV: { ...prev.lowLTV, enabled: e.target.checked }
                  }))}
                  className="h-4 w-4 text-blue-600"
                />
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-medium mb-4">Targeting Parameters</h3>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Age Range
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  value={targetingSettings.ageMin}
                  onChange={(e) => setTargetingSettings(prev => ({ ...prev, ageMin: Number(e.target.value) }))}
                  className="flex-1 border border-gray-300 rounded-md px-3 py-2"
                  min="13" max="65"
                />
                <span>to</span>
                <input
                  type="number"
                  value={targetingSettings.ageMax}
                  onChange={(e) => setTargetingSettings(prev => ({ ...prev, ageMax: Number(e.target.value) }))}
                  className="flex-1 border border-gray-300 rounded-md px-3 py-2"
                  min="18" max="65"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Locations
              </label>
              <input
                type="text"
                value={targetingSettings.locations.join(', ')}
                onChange={(e) => setTargetingSettings(prev => ({ 
                  ...prev, 
                  locations: e.target.value.split(', ').filter(Boolean) 
                }))}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                placeholder="US, CA, UK, AU"
              />
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-medium mb-3">Suggested Interests</h3>
          <div className="flex flex-wrap gap-2">
            {suggestedInterests.map(interest => (
              <button
                key={interest}
                onClick={() => toggleArrayItem(
                  targetingSettings.interests,
                  interest,
                  (interests) => setTargetingSettings(prev => ({ ...prev, interests }))
                )}
                className={`px-3 py-1 rounded-full text-sm border ${
                  targetingSettings.interests.includes(interest)
                    ? 'bg-blue-100 border-blue-300 text-blue-800'
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {interest}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-md p-4">
          <h4 className="font-medium text-green-900 mb-2">ASC Advantage+</h4>
          <p className="text-sm text-green-800">
            We'll use Advantage+ Sales campaigns which let Meta's AI find the best audiences 
            while respecting your exclusion rules. This typically performs better than manual targeting.
          </p>
        </div>

        <button
          onClick={handleComplete}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md font-medium hover:bg-blue-700"
        >
          Save Audience Settings
        </button>
      </div>
    </div>
  )
}