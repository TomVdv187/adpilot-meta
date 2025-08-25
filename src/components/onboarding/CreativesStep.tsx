'use client'

import { useState } from 'react'

interface CreativesStepProps {
  onComplete: () => void
}

export default function CreativesStep({ onComplete }: CreativesStepProps) {
  const [uploadedCreatives, setUploadedCreatives] = useState<string[]>([])
  const [copyVariants, setCopyVariants] = useState({
    headlines: ['', '', ''],
    primaryTexts: ['', '', ''],
    descriptions: ['', '']
  })
  const [brandSettings, setBrandSettings] = useState({
    primaryColor: '#3B82F6',
    secondaryColor: '#1E40AF',
    font: 'Inter',
    tone: 'professional'
  })

  const toneOptions = [
    { value: 'professional', label: 'Professional' },
    { value: 'friendly', label: 'Friendly' },
    { value: 'urgent', label: 'Urgent' },
    { value: 'playful', label: 'Playful' }
  ]

  const fontOptions = [
    'Inter', 'Roboto', 'Montserrat', 'Open Sans', 'Lato'
  ]

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files) {
      const newFiles = Array.from(files).map(file => URL.createObjectURL(file))
      setUploadedCreatives(prev => [...prev, ...newFiles])
    }
  }

  const removeCreative = (index: number) => {
    setUploadedCreatives(prev => prev.filter((_, i) => i !== index))
  }

  const updateCopyVariant = (type: keyof typeof copyVariants, index: number, value: string) => {
    setCopyVariants(prev => ({
      ...prev,
      [type]: prev[type].map((item, i) => i === index ? value : item)
    }))
  }

  const generateCopyVariants = () => {
    const headlines = [
      "Discover Your Perfect Match",
      "Shop Now, Love Forever",
      "Transform Your Style Today"
    ]
    const primaryTexts = [
      "Find exactly what you've been looking for with our curated collection.",
      "Quality products, unbeatable prices, and fast shipping guaranteed.",
      "Join thousands of happy customers who've found their favorites."
    ]
    const descriptions = [
      "Free shipping on orders over $50",
      "30-day money-back guarantee"
    ]

    setCopyVariants({ headlines, primaryTexts, descriptions })
  }

  const canProceed = uploadedCreatives.length >= 3 || copyVariants.headlines.filter(Boolean).length >= 2

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Creative Assets</h2>
      <p className="text-gray-600 mb-6">
        Upload your creative assets and set up copy variants for optimal performance.
      </p>

      <div className="space-y-6">
        <div>
          <h3 className="font-medium mb-3">Upload Creative Assets</h3>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
            <div className="text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <div className="text-sm text-gray-600 mb-2">
                <label htmlFor="file-upload" className="font-medium text-blue-600 hover:text-blue-500 cursor-pointer">
                  Click to upload
                </label>
                <span> or drag and drop</span>
              </div>
              <p className="text-xs text-gray-500">PNG, JPG, MP4 up to 10MB each</p>
              <input
                id="file-upload"
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
          </div>

          {uploadedCreatives.length > 0 && (
            <div className="grid grid-cols-3 gap-4 mt-4">
              {uploadedCreatives.map((creative, index) => (
                <div key={index} className="relative group">
                  <img
                    src={creative}
                    alt={`Creative ${index + 1}`}
                    className="w-full h-32 object-cover rounded-md"
                  />
                  <button
                    onClick={() => removeCreative(index)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-medium">Copy Variants</h3>
            <button
              onClick={generateCopyVariants}
              className="text-blue-600 text-sm hover:text-blue-700"
            >
              Generate AI Suggestions
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Headlines (up to 3)
              </label>
              {copyVariants.headlines.map((headline, index) => (
                <input
                  key={index}
                  type="text"
                  value={headline}
                  onChange={(e) => updateCopyVariant('headlines', index, e.target.value)}
                  placeholder={`Headline ${index + 1}`}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              ))}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Primary Text (up to 3)
              </label>
              {copyVariants.primaryTexts.map((text, index) => (
                <textarea
                  key={index}
                  value={text}
                  onChange={(e) => updateCopyVariant('primaryTexts', index, e.target.value)}
                  placeholder={`Primary text ${index + 1}`}
                  rows={3}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              ))}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Descriptions (up to 2)
              </label>
              {copyVariants.descriptions.map((desc, index) => (
                <input
                  key={index}
                  type="text"
                  value={desc}
                  onChange={(e) => updateCopyVariant('descriptions', index, e.target.value)}
                  placeholder={`Description ${index + 1}`}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              ))}
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-medium mb-3">Brand Settings</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Primary Color
              </label>
              <input
                type="color"
                value={brandSettings.primaryColor}
                onChange={(e) => setBrandSettings(prev => ({ ...prev, primaryColor: e.target.value }))}
                className="w-full h-10 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Secondary Color
              </label>
              <input
                type="color"
                value={brandSettings.secondaryColor}
                onChange={(e) => setBrandSettings(prev => ({ ...prev, secondaryColor: e.target.value }))}
                className="w-full h-10 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Font Family
              </label>
              <select
                value={brandSettings.font}
                onChange={(e) => setBrandSettings(prev => ({ ...prev, font: e.target.value }))}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {fontOptions.map(font => (
                  <option key={font} value={font}>{font}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Brand Tone
              </label>
              <select
                value={brandSettings.tone}
                onChange={(e) => setBrandSettings(prev => ({ ...prev, tone: e.target.value }))}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {toneOptions.map(tone => (
                  <option key={tone.value} value={tone.value}>{tone.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {!canProceed && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
            <div className="flex items-start">
              <span className="text-yellow-500 mr-2">⚠</span>
              <div className="text-sm text-yellow-700">
                Please upload at least 3 creative assets OR provide at least 2 headline variants to continue.
              </div>
            </div>
          </div>
        )}

        <button
          onClick={onComplete}
          disabled={!canProceed}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Save Creative Assets
        </button>
      </div>
    </div>
  )
}