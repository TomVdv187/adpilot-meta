'use client'

import { useState } from 'react'

interface CatalogStepProps {
  onComplete: () => void
}

export default function CatalogStep({ onComplete }: CatalogStepProps) {
  const [selectedRules, setSelectedRules] = useState<string[]>(['in-stock'])
  const [selectedTheme, setSelectedTheme] = useState('modern')
  const [customRules, setCustomRules] = useState({
    minMargin: 20,
    minStock: 5,
    maxPrice: 1000,
    excludeCollections: ''
  })

  const rules = [
    { id: 'in-stock', label: 'Only in-stock products', description: 'Exclude out-of-stock items' },
    { id: 'high-margin', label: 'High margin products', description: 'Products with >20% margin' },
    { id: 'fast-movers', label: 'Fast-moving inventory', description: 'Best sellers in last 30 days' },
    { id: 'seasonal', label: 'Seasonal products', description: 'Products relevant to current season' },
  ]

  const themes = [
    { id: 'modern', name: 'Modern', description: 'Clean, minimal design' },
    { id: 'bold', name: 'Bold', description: 'High contrast, attention-grabbing' },
    { id: 'elegant', name: 'Elegant', description: 'Sophisticated, premium look' },
    { id: 'playful', name: 'Playful', description: 'Fun, colorful design' },
  ]

  const toggleRule = (ruleId: string) => {
    setSelectedRules(prev => 
      prev.includes(ruleId) 
        ? prev.filter(id => id !== ruleId)
        : [...prev, ruleId]
    )
  }

  const handleComplete = () => {
    onComplete()
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Product Catalog Configuration</h2>
      <p className="text-gray-600 mb-6">
        Set up product filtering rules and visual themes for your dynamic product ads.
      </p>

      <div className="space-y-6">
        <div>
          <h3 className="font-medium mb-3">Product Selection Rules</h3>
          <div className="space-y-3">
            {rules.map(rule => (
              <div key={rule.id} className="flex items-start space-x-3 p-3 border rounded-md">
                <input
                  type="checkbox"
                  id={rule.id}
                  checked={selectedRules.includes(rule.id)}
                  onChange={() => toggleRule(rule.id)}
                  className="mt-1 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <div className="flex-1">
                  <label htmlFor={rule.id} className="font-medium cursor-pointer">
                    {rule.label}
                  </label>
                  <p className="text-sm text-gray-500 mt-1">{rule.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-medium mb-3">Advanced Filtering</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Minimum Margin (%)
              </label>
              <input
                type="number"
                value={customRules.minMargin}
                onChange={(e) => setCustomRules(prev => ({ ...prev, minMargin: Number(e.target.value) }))}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Minimum Stock Level
              </label>
              <input
                type="number"
                value={customRules.minStock}
                onChange={(e) => setCustomRules(prev => ({ ...prev, minStock: Number(e.target.value) }))}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Maximum Price ($)
              </label>
              <input
                type="number"
                value={customRules.maxPrice}
                onChange={(e) => setCustomRules(prev => ({ ...prev, maxPrice: Number(e.target.value) }))}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Exclude Collections
              </label>
              <input
                type="text"
                value={customRules.excludeCollections}
                onChange={(e) => setCustomRules(prev => ({ ...prev, excludeCollections: e.target.value }))}
                placeholder="collection-1, collection-2"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-medium mb-3">Catalog Overlay Theme</h3>
          <div className="grid grid-cols-2 gap-3">
            {themes.map(theme => (
              <div 
                key={theme.id}
                className={`p-4 border-2 rounded-md cursor-pointer transition-colors ${
                  selectedTheme === theme.id 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedTheme(theme.id)}
              >
                <div className="font-medium">{theme.name}</div>
                <div className="text-sm text-gray-500 mt-1">{theme.description}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
          <h4 className="font-medium text-blue-900 mb-2">Preview Settings</h4>
          <div className="text-sm text-blue-800">
            <p><strong>Selected Rules:</strong> {selectedRules.length} active rules</p>
            <p><strong>Theme:</strong> {themes.find(t => t.id === selectedTheme)?.name}</p>
            <p><strong>Estimated Products:</strong> ~{Math.floor(Math.random() * 200 + 50)} products will be included</p>
          </div>
        </div>

        <button
          onClick={handleComplete}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md font-medium hover:bg-blue-700"
        >
          Save Catalog Configuration
        </button>
      </div>
    </div>
  )
}