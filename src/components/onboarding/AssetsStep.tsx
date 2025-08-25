'use client'

import { useState } from 'react'

interface AssetsStepProps {
  onComplete: () => void
}

export default function AssetsStep({ onComplete }: AssetsStepProps) {
  const [formData, setFormData] = useState({
    businessId: '',
    adAccountId: '',
    pixelId: '',
    catalogId: '',
    pageId: '',
    instagramId: '',
    accessToken: ''
  })

  const [isConnecting, setIsConnecting] = useState(false)
  const [error, setError] = useState('')

  const handleConnect = async () => {
    setIsConnecting(true)
    setError('')

    try {
      const response = await fetch('/api/meta/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeId: 'current-store-id',
          ...formData
        })
      })

      const result = await response.json()

      if (result.success) {
        onComplete()
      } else {
        setError(result.error || 'Failed to connect')
      }
    } catch (err) {
      setError('Network error occurred')
    } finally {
      setIsConnecting(false)
    }
  }

  const isFormValid = formData.businessId && formData.adAccountId && formData.accessToken

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Connect Your Meta Assets</h2>
      <p className="text-gray-600 mb-6">
        Connect your Meta Business Manager, Ad Account, and other assets to get started.
      </p>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Meta Access Token *
          </label>
          <input
            type="password"
            value={formData.accessToken}
            onChange={(e) => setFormData(prev => ({ ...prev, accessToken: e.target.value }))}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Your Meta API access token"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Business Manager ID *
          </label>
          <input
            type="text"
            value={formData.businessId}
            onChange={(e) => setFormData(prev => ({ ...prev, businessId: e.target.value }))}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="123456789012345"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Ad Account ID *
          </label>
          <input
            type="text"
            value={formData.adAccountId}
            onChange={(e) => setFormData(prev => ({ ...prev, adAccountId: e.target.value }))}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="123456789012345"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Pixel ID
            </label>
            <input
              type="text"
              value={formData.pixelId}
              onChange={(e) => setFormData(prev => ({ ...prev, pixelId: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="123456789012345"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Catalog ID
            </label>
            <input
              type="text"
              value={formData.catalogId}
              onChange={(e) => setFormData(prev => ({ ...prev, catalogId: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="123456789012345"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Facebook Page ID
            </label>
            <input
              type="text"
              value={formData.pageId}
              onChange={(e) => setFormData(prev => ({ ...prev, pageId: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="123456789012345"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Instagram Account ID
            </label>
            <input
              type="text"
              value={formData.instagramId}
              onChange={(e) => setFormData(prev => ({ ...prev, instagramId: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="123456789012345"
            />
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
          <h3 className="font-medium text-blue-900 mb-2">Need Help Finding Your IDs?</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Business Manager ID: Found in Business Settings → Business Info</li>
            <li>• Ad Account ID: Found in Ads Manager URL or Business Settings → Accounts</li>
            <li>• Pixel ID: Found in Events Manager → Data Sources</li>
            <li>• Page & Instagram IDs: Found in Business Settings → Accounts</li>
          </ul>
        </div>

        <button
          onClick={handleConnect}
          disabled={!isFormValid || isConnecting}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isConnecting ? 'Connecting...' : 'Connect & Verify Assets'}
        </button>
      </div>
    </div>
  )
}