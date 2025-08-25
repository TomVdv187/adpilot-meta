'use client'

import { useState } from 'react'
import { OnboardingStep } from '@/types'
import AssetsStep from './onboarding/AssetsStep'
import DataStep from './onboarding/DataStep'
import CatalogStep from './onboarding/CatalogStep'
import AudiencesStep from './onboarding/AudiencesStep'
import CreativesStep from './onboarding/CreativesStep'
import BudgetStep from './onboarding/BudgetStep'

const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'assets',
    title: 'Assets',
    description: 'Connect your Meta Business Manager and Ad Account',
    isCompleted: false,
    isActive: true,
    component: 'AssetsStep'
  },
  {
    id: 'data',
    title: 'Data',
    description: 'Verify Pixel and CAPI integration',
    isCompleted: false,
    isActive: false,
    component: 'DataStep'
  },
  {
    id: 'catalog',
    title: 'Catalog',
    description: 'Configure product catalog and rules',
    isCompleted: false,
    isActive: false,
    component: 'CatalogStep'
  },
  {
    id: 'audiences',
    title: 'Audiences',
    description: 'Set up exclusions and targeting',
    isCompleted: false,
    isActive: false,
    component: 'AudiencesStep'
  },
  {
    id: 'creatives',
    title: 'Creatives',
    description: 'Upload and configure ad creatives',
    isCompleted: false,
    isActive: false,
    component: 'CreativesStep'
  },
  {
    id: 'budget',
    title: 'Budget',
    description: 'Set budgets and guardrails',
    isCompleted: false,
    isActive: false,
    component: 'BudgetStep'
  }
]

export default function OnboardingWizard() {
  const [steps, setSteps] = useState<OnboardingStep[]>(ONBOARDING_STEPS)
  const [currentStep, setCurrentStep] = useState(0)

  const completeStep = (stepId: string) => {
    setSteps(prev => prev.map(step => {
      if (step.id === stepId) {
        return { ...step, isCompleted: true, isActive: false }
      }
      return step
    }))

    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1)
      setSteps(prev => prev.map((step, index) => {
        if (index === currentStep + 1) {
          return { ...step, isActive: true }
        }
        return step
      }))
    }
  }

  const goToStep = (stepIndex: number) => {
    if (stepIndex <= currentStep || steps[stepIndex - 1]?.isCompleted) {
      setCurrentStep(stepIndex)
      setSteps(prev => prev.map((step, index) => ({
        ...step,
        isActive: index === stepIndex
      })))
    }
  }

  const renderStepComponent = () => {
    const step = steps[currentStep]
    const commonProps = { onComplete: () => completeStep(step.id) }

    switch (step.component) {
      case 'AssetsStep':
        return <AssetsStep {...commonProps} />
      case 'DataStep':
        return <DataStep {...commonProps} />
      case 'CatalogStep':
        return <CatalogStep {...commonProps} />
      case 'AudiencesStep':
        return <AudiencesStep {...commonProps} />
      case 'CreativesStep':
        return <CreativesStep {...commonProps} />
      case 'BudgetStep':
        return <BudgetStep {...commonProps} />
      default:
        return null
    }
  }

  const isLaunchReady = steps.every(step => step.isCompleted)

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome to AdPilot for Meta
        </h1>
        <p className="text-gray-600">
          Let's get your Facebook and Instagram ads set up in 6 simple steps.
        </p>
      </div>

      <div className="flex mb-8">
        {steps.map((step, index) => (
          <div key={step.id} className="flex flex-1 items-center">
            <div 
              className={`flex items-center cursor-pointer ${
                index <= currentStep || step.isCompleted ? 'cursor-pointer' : 'cursor-not-allowed'
              }`}
              onClick={() => goToStep(index)}
            >
              <div className={`
                w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium
                ${step.isCompleted 
                  ? 'bg-green-500 text-white' 
                  : step.isActive 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-200 text-gray-500'
                }
              `}>
                {step.isCompleted ? '✓' : index + 1}
              </div>
              <div className="ml-3">
                <div className={`text-sm font-medium ${
                  step.isActive ? 'text-blue-600' : 'text-gray-900'
                }`}>
                  {step.title}
                </div>
                <div className="text-xs text-gray-500">{step.description}</div>
              </div>
            </div>
            {index < steps.length - 1 && (
              <div className={`flex-1 h-0.5 mx-4 ${
                steps[index + 1].isCompleted || index < currentStep 
                  ? 'bg-green-500' 
                  : 'bg-gray-200'
              }`} />
            )}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        {renderStepComponent()}
      </div>

      <div className="flex justify-between">
        <button
          onClick={() => goToStep(Math.max(0, currentStep - 1))}
          disabled={currentStep === 0}
          className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>

        {isLaunchReady ? (
          <button className="px-8 py-2 bg-green-600 text-white rounded-md font-medium hover:bg-green-700">
            Launch Campaigns 🚀
          </button>
        ) : (
          <button
            onClick={() => goToStep(Math.min(steps.length - 1, currentStep + 1))}
            disabled={!steps[currentStep].isCompleted && currentStep < steps.length - 1}
            className="px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {currentStep === steps.length - 1 ? 'Complete Setup' : 'Next'}
          </button>
        )}
      </div>
    </div>
  )
}